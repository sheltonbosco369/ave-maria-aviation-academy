import { ACADEMY } from '../data/academy';
import type { EnquiryFormPayload, StoredEnquiry } from '../types/enquiry';

const SPREADSHEET_ID_REGEX = /^[a-zA-Z0-9-_]{10,120}$/;

export const ADMISSIONS_SHEET_HEADERS = [
  'Reference ID',
  'Submitted At',
  'Student Full Name',
  'Phone / WhatsApp',
  'Email Address',
  'Preferred Programme',
  'Course Selection',
  'Message / Questions',
  'WhatsApp Quick Reply',
] as const;

/**
 * Neutralize potential spreadsheet formula prefixes (=, +, -, @, tab, CR)
 * before writing untrusted form values to Google Sheets.
 */
function sanitizeSheetCell(value: string | undefined | null): string {
  const cleaned = (value ?? '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return '';
  if (/^[=+\-@\t\r]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

/**
 * Strip CR/LF from header fields to prevent RFC 2822 email header injection.
 */
function sanitizeEmailHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * UTF-8 safe base64url encoder for Gmail API raw messages.
 */
function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Build a direct WhatsApp message URL to +91 63740 39328 containing all enquiry details.
 */
export function buildEnquiryWhatsAppUrl(
  enquiry: EnquiryFormPayload & { referenceId: string; receivedAt?: string },
): string {
  const lines = [
    '*New Admission Enquiry — Ave Maria Aviation Academy*',
    `Reference ID: ${enquiry.referenceId}`,
    `Student Name: ${enquiry.studentName}`,
    `Phone / WhatsApp: ${enquiry.phone}`,
    `Email: ${enquiry.email}`,
    `Preferred Programme: ${enquiry.preferredProgramme}`,
    `Course Selection: ${enquiry.courseSelection}`,
  ];

  if (enquiry.message && enquiry.message.trim()) {
    lines.push(`Message: ${enquiry.message.trim()}`);
  }

  return `https://wa.me/${ACADEMY.phone.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Build a WhatsApp follow-up URL to message a student back from the Admissions Desk.
 */
export function buildStudentFollowUpWhatsAppUrl(enquiry: StoredEnquiry): string {
  const digits = enquiry.phone.replace(/\D/g, '');
  const normalizedPhone = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${enquiry.studentName}, thank you for submitting your admission enquiry (${enquiry.referenceId}) for ${enquiry.preferredProgramme} at Ave Maria Aviation Academy, Colachel. Our admissions desk is happy to share the course schedule and fee details with you.`;
  if (normalizedPhone.length >= 10) {
    return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
  }
  return buildEnquiryWhatsAppUrl(enquiry);
}

/**
 * Build a fallback mailto URL targeting avemariaaviationacademy@gmail.com.
 */
export function buildEnquiryMailtoUrl(
  enquiry: EnquiryFormPayload & { referenceId: string },
): string {
  const subject = `Admission Enquiry [${enquiry.referenceId}] - ${enquiry.studentName}`;
  const body = [
    'Ave Maria Aviation Academy — Admission Enquiry',
    '',
    `Reference ID: ${enquiry.referenceId}`,
    `Student Full Name: ${enquiry.studentName}`,
    `Phone / WhatsApp: ${enquiry.phone}`,
    `Email Address: ${enquiry.email}`,
    `Preferred Programme: ${enquiry.preferredProgramme}`,
    `Course Selection: ${enquiry.courseSelection}`,
    `Message: ${enquiry.message?.trim() || 'N/A'}`,
  ].join('\n');

  return `mailto:${ACADEMY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Extract and validate a Google Spreadsheet ID from either a full URL or raw ID.
 */
export function extractSpreadsheetId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{10,120})/);
  const candidate = urlMatch ? urlMatch[1] : trimmed;

  return SPREADSHEET_ID_REGEX.test(candidate) ? candidate : null;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTabs: string[];
}

export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string,
): Promise<SpreadsheetMetadata> {
  if (!SPREADSHEET_ID_REGEX.test(spreadsheetId)) {
    throw new Error('Invalid Google Spreadsheet ID format.');
  }

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,properties.title,spreadsheetUrl,sheets.properties(title)`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  const data = await res.json();
  if (!res.ok) {
    const apiMessage = data?.error?.message || 'Unable to access this Google Sheet.';
    throw new Error(apiMessage);
  }

  const sheetTabs: string[] = Array.isArray(data.sheets)
    ? data.sheets
        .map((s: { properties?: { title?: string } }) => s?.properties?.title)
        .filter((t: unknown): t is string => typeof t === 'string' && t.length > 0)
    : [];

  if (sheetTabs.length === 0) {
    throw new Error('No readable worksheet tabs found in this spreadsheet.');
  }

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    spreadsheetTitle: data.properties?.title || 'Ave Maria Admission Enquiries',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
    sheetTabs,
  };
}

export async function createAdmissionsSpreadsheet(
  accessToken: string,
): Promise<{
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTabName: string;
}> {
  const tabName = 'Admissions Enquiries';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: 'Ave Maria Aviation Academy — Admission Enquiries',
      },
      sheets: [
        {
          properties: {
            title: tabName,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  const created = await createRes.json();
  if (!createRes.ok) {
    throw new Error(
      created?.error?.message || 'Could not create the Google Sheet in your account.',
    );
  }

  const spreadsheetId: string = created.spreadsheetId;
  const sheetId: number = created.sheets?.[0]?.properties?.sheetId ?? 0;
  const spreadsheetTitle: string =
    created.properties?.title || 'Ave Maria Aviation Academy — Admission Enquiries';
  const spreadsheetUrl: string =
    created.spreadsheetUrl ||
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`;

  // Populate header row
  const headerRange = `'${tabName.replace(/'/g, "''")}'!A1:I1`;
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [[...ADMISSIONS_SHEET_HEADERS]],
      }),
    },
  );

  // Apply Midnight Navy & Champagne Gold header styling
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            repeatCell: {
              range: {
                sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: ADMISSIONS_SHEET_HEADERS.length,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.027, green: 0.102, blue: 0.2 },
                  textFormat: {
                    foregroundColor: { red: 0.898, green: 0.804, blue: 0.588 },
                    bold: true,
                    fontSize: 10,
                  },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
          {
            autoResizeDimensions: {
              dimensions: {
                sheetId,
                dimension: 'COLUMNS',
                startIndex: 0,
                endIndex: ADMISSIONS_SHEET_HEADERS.length,
              },
            },
          },
        ],
      }),
    },
  );

  return {
    spreadsheetId,
    spreadsheetTitle,
    spreadsheetUrl,
    sheetTabName: tabName,
  };
}

export async function appendEnquiriesToSheet(
  spreadsheetId: string,
  sheetTabName: string,
  enquiries: StoredEnquiry[],
  accessToken: string,
): Promise<{ updatedRange: string; updatedRows: number }> {
  if (!SPREADSHEET_ID_REGEX.test(spreadsheetId)) {
    throw new Error('Invalid Google Spreadsheet ID.');
  }
  if (enquiries.length === 0) {
    throw new Error('No enquiries selected to append.');
  }

  const escapedTab = `'${sheetTabName.replace(/'/g, "''")}'`;

  // Check if row 1 is empty; if so, prepend header row automatically.
  const checkRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${escapedTab}!A1:I1`)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );

  let needsHeaders = false;
  if (checkRes.ok) {
    const checkData = await checkRes.json();
    if (!Array.isArray(checkData.values) || checkData.values.length === 0) {
      needsHeaders = true;
    }
  }

  const rows: string[][] = [];
  if (needsHeaders) {
    rows.push([...ADMISSIONS_SHEET_HEADERS]);
  }

  for (const item of enquiries) {
    const formattedDate = new Date(item.receivedAt).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    rows.push([
      sanitizeSheetCell(item.referenceId),
      sanitizeSheetCell(formattedDate),
      sanitizeSheetCell(item.studentName),
      sanitizeSheetCell(item.phone),
      sanitizeSheetCell(item.email),
      sanitizeSheetCell(item.preferredProgramme),
      sanitizeSheetCell(item.courseSelection),
      sanitizeSheetCell(item.message || '—'),
      buildStudentFollowUpWhatsAppUrl(item),
    ]);
  }

  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`${escapedTab}!A:I`)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    },
  );

  const appendData = await appendRes.json();
  if (!appendRes.ok) {
    throw new Error(
      appendData?.error?.message || 'Failed to append enquiry rows to Google Sheets.',
    );
  }

  return {
    updatedRange: appendData?.updates?.updatedRange || `${sheetTabName}!A:I`,
    updatedRows: appendData?.updates?.updatedRows ?? enquiries.length,
  };
}

export async function sendEnquiryNotificationEmail(
  enquiry: StoredEnquiry,
  accessToken: string,
): Promise<{ messageId: string }> {
  const safeName = sanitizeEmailHeader(enquiry.studentName);
  const safeRef = sanitizeEmailHeader(enquiry.referenceId);
  const safeStudentEmail = sanitizeEmailHeader(enquiry.email);
  const subject = `New Admission Enquiry [${safeRef}] - ${safeName}`;
  const formattedDate = new Date(enquiry.receivedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const whatsAppReplyUrl = buildStudentFollowUpWhatsAppUrl(enquiry);

  const plainBody = [
    'AVE MARIA AVIATION ACADEMY — NEW ADMISSION ENQUIRY',
    '==================================================',
    `Reference ID:        ${enquiry.referenceId}`,
    `Submitted At:        ${formattedDate}`,
    `Student Full Name:   ${enquiry.studentName}`,
    `Phone / WhatsApp:    ${enquiry.phone}`,
    `Email Address:       ${enquiry.email}`,
    `Preferred Programme: ${enquiry.preferredProgramme}`,
    `Course Selection:    ${enquiry.courseSelection}`,
    `Message / Questions: ${enquiry.message || 'None provided'}`,
    '',
    `Reply on WhatsApp:   ${whatsAppReplyUrl}`,
    '',
    'Palli Junction, Colachel, Kanyakumari District, Tamil Nadu - 629251',
    `Admissions Hotline: ${ACADEMY.phone.display}`,
  ].join('\r\n');

  const rawMime = [
    `To: ${ACADEMY.email}`,
    `Reply-To: ${safeStudentEmail}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    plainBody,
  ].join('\r\n');

  const res = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: toBase64Url(rawMime),
      }),
    },
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data?.error?.message || 'Failed to send Gmail notification to avemariaaviationacademy@gmail.com.',
    );
  }

  return {
    messageId: data.id || 'sent',
  };
}
