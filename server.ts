import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { z } from 'zod';
import { generateBrochurePdfBytes } from './src/lib/brochurePdf.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');
const WORKSPACE_CONFIG_FILE = path.resolve(DATA_DIR, 'workspace-config.json');
const CUSTOM_BROCHURE_FILE = path.resolve(
  process.cwd(),
  'public',
  'assets',
  'brochure',
  'ave-maria-brochure.pdf',
);
const OFFICIAL_CIRCLE_LOGO_PNG = path.resolve(
  process.cwd(),
  'public',
  'assets',
  'logo',
  'official-logo-circle.png',
);

const DEFAULT_ADMIN_EMAILS = [
  'avemariaaviationacademy@gmail.com',
  'sheltonbosco369@gmail.com',
];

function getAllowedAdminEmails(): Set<string> {
  const extra = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...extra]);
}

const enquirySchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,18}$/, 'Please enter a valid phone or WhatsApp number.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be under 160 characters.'),
  preferredProgramme: z.enum([
    'Ground Staff Management',
    'Cabin Crew Management',
    'Both Programmes / Career Guidance',
  ]),
  courseSelection: z.enum([
    'Six-Month Comprehensive Programme',
    'Ground Staff Management (6 Months)',
    'Cabin Crew Management (6 Months)',
    'Fee & Admission Details Enquiry',
  ]),
  message: z
    .string()
    .trim()
    .max(1200, 'Message must be under 1,200 characters.')
    .optional()
    .default(''),
});

const workspaceConfigSchema = z.object({
  spreadsheetId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9-_]{10,120}$/, 'Invalid Google Spreadsheet ID.'),
  spreadsheetTitle: z.string().trim().min(1).max(200),
  spreadsheetUrl: z
    .string()
    .trim()
    .url()
    .refine(
      (url) => url.startsWith('https://docs.google.com/spreadsheets/'),
      'Spreadsheet URL must point to Google Sheets.',
    ),
  sheetTabName: z.string().trim().min(1).max(120),
});

const syncStatusSchema = z.object({
  referenceIds: z
    .array(z.string().trim().regex(/^AMAA-[A-F0-9]{6}$/))
    .min(1)
    .max(200),
  syncedToSheet: z.boolean().optional(),
  sheetSpreadsheetId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9-_]{10,120}$/)
    .optional(),
  sheetUpdatedRange: z.string().trim().max(160).optional(),
  syncedToEmail: z.boolean().optional(),
  gmailMessageId: z.string().trim().max(120).optional(),
});

interface StoredEnquiry extends z.infer<typeof enquirySchema> {
  referenceId: string;
  receivedAt: string;
  syncedToSheet?: boolean;
  sheetSyncedAt?: string;
  sheetSpreadsheetId?: string;
  sheetUpdatedRange?: string;
  syncedToEmail?: boolean;
  emailSyncedAt?: string;
  gmailMessageId?: string;
}

interface WorkspaceSheetConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTabName: string;
  linkedByEmail: string;
  updatedAt: string;
}

// Simple in-memory rate limit per IP for form submissions (max 15 requests per 15 min)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 15;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function readEnquiries(): StoredEnquiry[] {
  if (!fs.existsSync(ENQUIRIES_FILE)) return [];
  try {
    const raw = fs.readFileSync(ENQUIRIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEnquiries(list: StoredEnquiry[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${ENQUIRIES_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf-8');
  fs.renameSync(tmpFile, ENQUIRIES_FILE);
}

function persistEnquiry(record: StoredEnquiry): void {
  const list = readEnquiries();
  list.push(record);
  writeEnquiries(list);
}

function readWorkspaceConfig(): WorkspaceSheetConfig | null {
  if (!fs.existsSync(WORKSPACE_CONFIG_FILE)) return null;
  try {
    const raw = fs.readFileSync(WORKSPACE_CONFIG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.spreadsheetId === 'string') {
      return parsed as WorkspaceSheetConfig;
    }
    return null;
  } catch {
    return null;
  }
}

function writeWorkspaceConfig(config: WorkspaceSheetConfig): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${WORKSPACE_CONFIG_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(config, null, 2), 'utf-8');
  fs.renameSync(tmpFile, WORKSPACE_CONFIG_FILE);
}

interface VerifiedAdminUser {
  email: string;
  name?: string;
}

async function verifyAdminBearerToken(
  authHeader: string | undefined,
): Promise<{ ok: true; user: VerifiedAdminUser } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Google sign-in is required to access the Admissions Desk.' };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length < 20 || token.length > 4096) {
    return { ok: false, status: 401, error: 'Invalid authentication token.' };
  }

  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 401,
        error: 'Your Google session has expired. Please sign in again.',
      };
    }

    const profile = (await response.json()) as {
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const email = profile.email?.toLowerCase().trim();
    if (!email || !profile.email_verified) {
      return {
        ok: false,
        status: 403,
        error: 'A verified Google account is required.',
      };
    }

    const allowed = getAllowedAdminEmails();
    if (!allowed.has(email)) {
      return {
        ok: false,
        status: 403,
        error: `Access denied for ${email}. Please sign in with avemariaaviationacademy@gmail.com or an authorized admissions account.`,
      };
    }

    return {
      ok: true,
      user: {
        email,
        name: profile.name,
      },
    };
  } catch (err) {
    console.error('Failed to verify Google bearer token:', err);
    return {
      ok: false,
      status: 502,
      error: 'Unable to verify Google authentication right now. Please try again.',
    };
  }
}

function sanitizeFormulaCell(value: string | undefined | null): string {
  const cleaned = (value ?? '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return '';
  return /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

function validateAppsScriptWebhookUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname !== 'script.google.com') return null;
    if (!parsed.pathname.startsWith('/macros/s/')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

async function dispatchToAppsScriptWebhook(
  record: StoredEnquiry,
): Promise<boolean> {
  const webhookUrl = validateAppsScriptWebhookUrl(
    process.env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL,
  );
  if (!webhookUrl) {
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        referenceId: sanitizeFormulaCell(record.referenceId),
        receivedAt: record.receivedAt,
        studentName: sanitizeFormulaCell(record.studentName),
        phone: sanitizeFormulaCell(record.phone),
        email: sanitizeFormulaCell(record.email),
        preferredProgramme: sanitizeFormulaCell(record.preferredProgramme),
        courseSelection: sanitizeFormulaCell(record.courseSelection),
        message: sanitizeFormulaCell(record.message || ''),
      }),
    });

    return response.ok;
  } catch (err) {
    console.error('Automatic Google Sheet webhook update failed:', err);
    return false;
  }
}

async function generateBrochurePdf(): Promise<Uint8Array> {
  let logoBytes: Uint8Array | null = null;
  if (fs.existsSync(OFFICIAL_CIRCLE_LOGO_PNG)) {
    try {
      logoBytes = new Uint8Array(fs.readFileSync(OFFICIAL_CIRCLE_LOGO_PNG));
    } catch {
      logoBytes = null;
    }
  }
  return generateBrochurePdfBytes(logoBytes);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Health route
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'ave-maria-aviation-academy' });
  });

  // Admission Enquiry API (validated + persisted + automatic background delivery)
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const clientIp =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';

    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many enquiry requests from this connection. Please try again in a few minutes or contact us on WhatsApp.',
      });
      return;
    }

    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const referenceId = `AMAA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: StoredEnquiry = {
      ...parsed.data,
      referenceId,
      receivedAt: new Date().toISOString(),
      syncedToSheet: false,
      syncedToEmail: false,
    };

    try {
      const sheetUpdated = await dispatchToAppsScriptWebhook(record);

      if (sheetUpdated) {
        record.syncedToSheet = true;
        record.sheetSyncedAt = new Date().toISOString();
      }

      persistEnquiry(record);

      res.status(201).json({
        ok: true,
        referenceId: record.referenceId,
        receivedAt: record.receivedAt,
        record,
        autoDelivery: {
          sheet: sheetUpdated,
        },
        message:
          'Thank you for your enquiry. Your admission details have been successfully submitted and recorded by Ave Maria Aviation Academy.',
      });
    } catch (err) {
      console.error('Failed to persist admission enquiry:', err);
      res.status(500).json({
        ok: false,
        error:
          'We could not save your enquiry right now. Please try again or reach us directly on WhatsApp at 63740 39328.',
      });
    }
  });

  // Protected Admissions Desk: fetch all enquiries + linked Google Sheet configuration
  app.get('/api/admin/enquiries', async (req: Request, res: Response) => {
    const authResult = await verifyAdminBearerToken(req.headers.authorization);
    if (!authResult.ok) {
      res.status(authResult.status).json({ ok: false, error: authResult.error });
      return;
    }

    const enquiries = readEnquiries().sort(
      (a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime(),
    );
    const workspaceConfig = readWorkspaceConfig();

    res.json({
      ok: true,
      adminEmail: authResult.user.email,
      enquiries,
      workspaceConfig,
      automationStatus: {
        appsScriptConfigured: Boolean(
          validateAppsScriptWebhookUrl(process.env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL),
        ),
      },
    });
  });

  // Protected Admissions Desk: link or update target Google Sheet metadata
  app.put('/api/admin/workspace-config', async (req: Request, res: Response) => {
    const authResult = await verifyAdminBearerToken(req.headers.authorization);
    if (!authResult.ok) {
      res.status(authResult.status).json({ ok: false, error: authResult.error });
      return;
    }

    const parsed = workspaceConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid Google Sheet details provided.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const config: WorkspaceSheetConfig = {
      ...parsed.data,
      linkedByEmail: authResult.user.email,
      updatedAt: new Date().toISOString(),
    };

    try {
      writeWorkspaceConfig(config);
      res.json({ ok: true, workspaceConfig: config });
    } catch (err) {
      console.error('Failed to save workspace config:', err);
      res.status(500).json({ ok: false, error: 'Unable to save Google Sheet configuration.' });
    }
  });

  // Protected Admissions Desk: record Sheet / Gmail sync completion status
  app.patch('/api/admin/enquiries/sync-status', async (req: Request, res: Response) => {
    const authResult = await verifyAdminBearerToken(req.headers.authorization);
    if (!authResult.ok) {
      res.status(authResult.status).json({ ok: false, error: authResult.error });
      return;
    }

    const parsed = syncStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid sync status update payload.',
      });
      return;
    }

    const {
      referenceIds,
      syncedToSheet,
      sheetSpreadsheetId,
      sheetUpdatedRange,
      syncedToEmail,
      gmailMessageId,
    } = parsed.data;
    const idSet = new Set(referenceIds);
    const now = new Date().toISOString();

    const list = readEnquiries();
    let updatedCount = 0;

    for (const item of list) {
      if (!idSet.has(item.referenceId)) continue;
      updatedCount += 1;
      if (syncedToSheet) {
        item.syncedToSheet = true;
        item.sheetSyncedAt = now;
        if (sheetSpreadsheetId) item.sheetSpreadsheetId = sheetSpreadsheetId;
        if (sheetUpdatedRange) item.sheetUpdatedRange = sheetUpdatedRange;
      }
      if (syncedToEmail) {
        item.syncedToEmail = true;
        item.emailSyncedAt = now;
        if (gmailMessageId) item.gmailMessageId = gmailMessageId;
      }
    }

    try {
      writeEnquiries(list);
      res.json({ ok: true, updatedCount });
    } catch (err) {
      console.error('Failed to update enquiry sync status:', err);
      res.status(500).json({ ok: false, error: 'Failed to update enquiry sync status.' });
    }
  });

  // Official Course Brochure PDF Download
  app.get('/api/brochure.pdf', async (_req: Request, res: Response) => {
    try {
      if (fs.existsSync(CUSTOM_BROCHURE_FILE)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          'attachment; filename="Ave-Maria-Aviation-Academy-Brochure.pdf"',
        );
        fs.createReadStream(CUSTOM_BROCHURE_FILE).pipe(res);
        return;
      }

      const pdfBytes = await generateBrochurePdf();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="Ave-Maria-Aviation-Academy-Brochure.pdf"',
      );
      res.setHeader('Cache-Control', 'no-store');
      res.send(Buffer.from(pdfBytes));
    } catch (err) {
      console.error('Failed to generate brochure PDF:', err);
      res.status(500).json({ error: 'Unable to generate brochure PDF at this moment.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ave Maria Aviation Academy server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
