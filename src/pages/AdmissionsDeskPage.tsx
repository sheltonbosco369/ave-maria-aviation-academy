import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  PlusCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ACADEMY } from '../data/academy';
import type { StoredEnquiry, WorkspaceSheetConfig } from '../types/enquiry';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/workspaceAuth';
import {
  appendEnquiriesToSheet,
  buildEnquiryWhatsAppUrl,
  buildStudentFollowUpWhatsAppUrl,
  createAdmissionsSpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  sendEnquiryNotificationEmail,
} from '../lib/workspaceApi';
import { GoogleSignInButton } from '../components/workspace/GoogleSignInButton';
import {
  ConfirmWorkspaceActionModal,
  type WorkspaceConfirmRequest,
} from '../components/workspace/ConfirmWorkspaceActionModal';

const APPS_SCRIPT_CODE = `function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Reference ID',
        'Submitted At',
        'Student Full Name',
        'Phone / WhatsApp',
        'Email Address',
        'Preferred Programme',
        'Course Selection',
        'Message'
      ]);
      sheet.getRange(1, 1, 1, 8).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var submittedAt = data.receivedAt
      ? Utilities.formatDate(new Date(data.receivedAt), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a')
      : Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');

    sheet.appendRow([
      data.referenceId || '',
      submittedAt,
      data.studentName || '',
      data.phone || '',
      data.email || '',
      data.preferredProgramme || '',
      data.courseSelection || '',
      data.message || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput('Ave Maria Aviation Academy Google Sheet Webhook is active.');
}`;

interface AdmissionsDeskPageProps {
  onNavigate: (path: string) => void;
}

export function AdmissionsDeskPage({ onNavigate }: AdmissionsDeskPageProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>([]);
  const [sheetConfig, setSheetConfig] = useState<WorkspaceSheetConfig | null>(null);
  const [automationStatus, setAutomationStatus] = useState<{
    appsScriptConfigured: boolean;
    whatsappCloudConfigured: boolean;
  }>({ appsScriptConfigured: false, whatsappCloudConfigured: false });
  const [copiedScript, setCopiedScript] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [sheetInput, setSheetInput] = useState('');
  const [linkingSheet, setLinkingSheet] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [confirmRequest, setConfirmRequest] = useState<WorkspaceConfirmRequest | null>(
    null,
  );
  const [confirmBusy, setConfirmBusy] = useState(false);

  const loadDeskData = useCallback(async (accessToken: string) => {
    setLoadingData(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          clearCachedAccessToken();
          setToken(null);
          setNeedsAuth(true);
        }
        setFeedback({
          type: 'error',
          message:
            data.error ||
            'Could not load admissions enquiries. Please sign in with an authorized Google account.',
        });
        return;
      }

      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      setSheetConfig(data.workspaceConfig ?? null);
      if (data.automationStatus) {
        setAutomationStatus({
          appsScriptConfigured: Boolean(data.automationStatus.appsScriptConfigured),
          whatsappCloudConfigured: Boolean(data.automationStatus.whatsappCloudConfigured),
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Network error while loading admissions desk data.',
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        void loadDeskData(accessToken);
      },
      () => {
        setToken(null);
        setNeedsAuth(true);
      },
    );
    return () => unsubscribe();
  }, [loadDeskData]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setFeedback(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      await loadDeskData(result.accessToken);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or could not complete.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setEnquiries([]);
    setSheetConfig(null);
    setFeedback(null);
  };

  const ensureActiveToken = (): string | null => {
    const current = token ?? getAccessToken();
    if (!current) {
      setNeedsAuth(true);
      setFeedback({
        type: 'error',
        message: 'Please sign in with Google to continue.',
      });
      return null;
    }
    return current;
  };

  const saveWorkspaceConfigOnServer = async (
    config: Omit<WorkspaceSheetConfig, 'linkedByEmail' | 'updatedAt'>,
    accessToken: string,
  ) => {
    const res = await fetch('/api/admin/workspace-config', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not save Google Sheet link.');
    }
    setSheetConfig(data.workspaceConfig);
  };

  const updateSyncStatusOnServer = async (
    payload: {
      referenceIds: string[];
      syncedToSheet?: boolean;
      sheetSpreadsheetId?: string;
      sheetUpdatedRange?: string;
      syncedToEmail?: boolean;
      gmailMessageId?: string;
    },
    accessToken: string,
  ) => {
    const res = await fetch('/api/admin/enquiries/sync-status', {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Failed to update enquiry sync status.');
    }
  };

  const requestCreateNewSheet = () => {
    const activeToken = ensureActiveToken();
    if (!activeToken) return;

    setConfirmRequest({
      title: 'Create Official Admissions Google Sheet',
      description:
        'This will create a new Google Sheets spreadsheet inside your signed-in Google account and configure it as the destination for admission enquiries.',
      details: [
        `Google Account: ${user?.email || ACADEMY.email}`,
        'Spreadsheet Title: "Ave Maria Aviation Academy — Admission Enquiries"',
        'Worksheet Tab: "Admissions Enquiries" with styled headers (Reference ID, Date, Student Name, Phone, Email, Programme, Course, Message, WhatsApp Link)',
      ],
      confirmLabel: 'Create Google Sheet',
      onConfirm: async () => {
        const created = await createAdmissionsSpreadsheet(activeToken);
        await saveWorkspaceConfigOnServer(created, activeToken);
        setFeedback({
          type: 'success',
          message: `Created and linked "${created.spreadsheetTitle}" in your Google Sheets account.`,
        });
      },
    });
  };

  const handleLinkExistingSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeToken = ensureActiveToken();
    if (!activeToken) return;

    const extractedId = extractSpreadsheetId(sheetInput);
    if (!extractedId) {
      setFeedback({
        type: 'error',
        message: 'Please paste a valid Google Sheets URL or Spreadsheet ID.',
      });
      return;
    }

    setLinkingSheet(true);
    setFeedback(null);
    try {
      const metadata = await fetchSpreadsheetMetadata(extractedId, activeToken);
      const firstTab = metadata.sheetTabs[0];

      setConfirmRequest({
        title: 'Link Existing Google Sheet',
        description:
          'Confirm linking this existing spreadsheet as the academy admissions register. New enquiry rows will be appended to its active worksheet tab.',
        details: [
          `Spreadsheet: "${metadata.spreadsheetTitle}"`,
          `Target Worksheet Tab: "${firstTab}"`,
          `Signed-in Account: ${user?.email || ACADEMY.email}`,
        ],
        confirmLabel: 'Confirm & Link Sheet',
        onConfirm: async () => {
          await saveWorkspaceConfigOnServer(
            {
              spreadsheetId: metadata.spreadsheetId,
              spreadsheetTitle: metadata.spreadsheetTitle,
              spreadsheetUrl: metadata.spreadsheetUrl,
              sheetTabName: firstTab,
            },
            activeToken,
          );
          setSheetInput('');
          setFeedback({
            type: 'success',
            message: `Linked Google Sheet "${metadata.spreadsheetTitle}" (Tab: ${firstTab}).`,
          });
        },
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to read this spreadsheet. Make sure it belongs to or is shared with your signed-in Google account.',
      });
    } finally {
      setLinkingSheet(false);
    }
  };

  const pendingSheetEnquiries = useMemo(
    () => enquiries.filter((item) => !item.syncedToSheet),
    [enquiries],
  );
  const pendingEmailEnquiries = useMemo(
    () => enquiries.filter((item) => !item.syncedToEmail),
    [enquiries],
  );

  const requestSyncSingleToSheet = (item: StoredEnquiry) => {
    const activeToken = ensureActiveToken();
    if (!activeToken) return;
    if (!sheetConfig) {
      setFeedback({
        type: 'error',
        message: 'Please create or link your academy Google Sheet first.',
      });
      return;
    }

    setConfirmRequest({
      title: `Append ${item.studentName} to Google Sheet`,
      description:
        'Confirm appending this student admission enquiry as a new row in your connected Google Sheet.',
      details: [
        `Spreadsheet: "${sheetConfig.spreadsheetTitle}" (Tab: ${sheetConfig.sheetTabName})`,
        `Student: ${item.studentName} (${item.referenceId})`,
        `Programme: ${item.preferredProgramme} · ${item.phone}`,
      ],
      confirmLabel: 'Append Row to Sheet',
      onConfirm: async () => {
        const result = await appendEnquiriesToSheet(
          sheetConfig.spreadsheetId,
          sheetConfig.sheetTabName,
          [item],
          activeToken,
        );
        await updateSyncStatusOnServer(
          {
            referenceIds: [item.referenceId],
            syncedToSheet: true,
            sheetSpreadsheetId: sheetConfig.spreadsheetId,
            sheetUpdatedRange: result.updatedRange,
          },
          activeToken,
        );
        await loadDeskData(activeToken);
        setFeedback({
          type: 'success',
          message: `Added ${item.studentName} (${item.referenceId}) to "${sheetConfig.spreadsheetTitle}".`,
        });
      },
    });
  };

  const requestSendSingleEmail = (item: StoredEnquiry) => {
    const activeToken = ensureActiveToken();
    if (!activeToken) return;

    setConfirmRequest({
      title: `Send Gmail Alert for ${item.studentName}`,
      description:
        'Confirm sending a formatted admission enquiry email via Gmail to your official academy inbox.',
      details: [
        `Recipient (To): ${ACADEMY.email}`,
        `Reply-To Student: ${item.email}`,
        `Subject: New Admission Enquiry [${item.referenceId}] - ${item.studentName}`,
      ],
      confirmLabel: 'Send Email via Gmail',
      onConfirm: async () => {
        const sent = await sendEnquiryNotificationEmail(item, activeToken);
        await updateSyncStatusOnServer(
          {
            referenceIds: [item.referenceId],
            syncedToEmail: true,
            gmailMessageId: sent.messageId,
          },
          activeToken,
        );
        await loadDeskData(activeToken);
        setFeedback({
          type: 'success',
          message: `Sent Gmail notification for ${item.studentName} (${item.referenceId}) to ${ACADEMY.email}.`,
        });
      },
    });
  };

  const requestSyncAllPending = () => {
    const activeToken = ensureActiveToken();
    if (!activeToken) return;

    const sheetQueue = sheetConfig ? pendingSheetEnquiries : [];
    const emailQueue = pendingEmailEnquiries;

    if (sheetQueue.length === 0 && emailQueue.length === 0) {
      setFeedback({
        type: 'success',
        message: sheetConfig
          ? 'All submitted enquiries are already synced to Google Sheets and Gmail.'
          : 'All enquiry emails are sent. Create or link a Google Sheet above to sync rows.',
      });
      return;
    }

    const details: string[] = [];
    if (sheetConfig && sheetQueue.length > 0) {
      details.push(
        `Google Sheets: Append ${sheetQueue.length} pending row(s) to "${sheetConfig.spreadsheetTitle}" (Tab: ${sheetConfig.sheetTabName}).`,
      );
    } else if (!sheetConfig && pendingSheetEnquiries.length > 0) {
      details.push(
        'Google Sheets: Skipped (create or link a spreadsheet first to enable row sync).',
      );
    }
    if (emailQueue.length > 0) {
      details.push(
        `Gmail: Send ${emailQueue.length} enquiry notification email(s) to ${ACADEMY.email}.`,
      );
    }

    setConfirmRequest({
      title: 'Sync Pending Enquiries to Google Workspace',
      description:
        'Review and confirm the Google Sheets updates and Gmail notifications that will be executed using your signed-in Google account.',
      details,
      confirmLabel: 'Confirm & Sync Now',
      onConfirm: async () => {
        let sheetSynced = 0;
        let emailSynced = 0;

        if (sheetConfig && sheetQueue.length > 0) {
          const ordered = [...sheetQueue].reverse();
          const result = await appendEnquiriesToSheet(
            sheetConfig.spreadsheetId,
            sheetConfig.sheetTabName,
            ordered,
            activeToken,
          );
          await updateSyncStatusOnServer(
            {
              referenceIds: ordered.map((e) => e.referenceId),
              syncedToSheet: true,
              sheetSpreadsheetId: sheetConfig.spreadsheetId,
              sheetUpdatedRange: result.updatedRange,
            },
            activeToken,
          );
          sheetSynced = ordered.length;
        }

        for (const item of [...emailQueue].reverse()) {
          const sent = await sendEnquiryNotificationEmail(item, activeToken);
          await updateSyncStatusOnServer(
            {
              referenceIds: [item.referenceId],
              syncedToEmail: true,
              gmailMessageId: sent.messageId,
            },
            activeToken,
          );
          emailSynced += 1;
        }

        await loadDeskData(activeToken);
        const parts: string[] = [];
        if (sheetSynced > 0) parts.push(`${sheetSynced} row(s) added to Google Sheets`);
        if (emailSynced > 0) parts.push(`${emailSynced} email(s) sent to ${ACADEMY.email}`);
        setFeedback({
          type: 'success',
          message: `Sync complete: ${parts.join(' and ')}.`,
        });
      },
    });
  };

  const handleConfirmProceed = async () => {
    if (!confirmRequest) return;
    setConfirmBusy(true);
    setFeedback(null);
    try {
      await confirmRequest.onConfirm();
      setConfirmRequest(null);
    } catch (err) {
      setConfirmRequest(null);
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'The Google Workspace operation could not be completed.',
      });
    } finally {
      setConfirmBusy(false);
    }
  };

  const isPrimaryAcademyAccount =
    user?.email?.toLowerCase() === ACADEMY.email.toLowerCase();

  return (
    <div className="bg-[#071A33] min-h-[75vh]">
      {/* Header */}
      <section className="border-b border-[#C6A45B]/20 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                Admissions Desk · Google Sheets, Gmail &amp; WhatsApp Sync
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
                Enquiry Delivery &amp; Workspace Hub
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#F5F6F8]/78">
                Manage student enquiries submitted on the website, sync rows directly
                into your Google Sheet, send formatted Gmail alerts to{' '}
                <span className="text-[#E5CD96] font-medium">{ACADEMY.email}</span>, and
                follow up via WhatsApp ({ACADEMY.phone.display}).
              </p>
            </div>

            {!needsAuth && user && (
              <div className="flex flex-wrap items-center gap-3 rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] px-4 py-3">
                <div className="text-xs">
                  <p className="text-[#E5CD96] font-semibold uppercase tracking-wider">
                    Connected Account
                  </p>
                  <p className="text-white font-medium mt-0.5">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#C6A45B]/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5F6F8]/85 hover:border-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`rounded-sm border p-4 text-sm flex items-start gap-3 ${
                feedback.type === 'success'
                  ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-100'
                  : 'border-rose-400/40 bg-rose-950/60 text-rose-100'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-rose-300 shrink-0 mt-0.5" />
              )}
              <p className="leading-relaxed">{feedback.message}</p>
            </div>
          )}

          {needsAuth ? (
            <div className="mx-auto max-w-2xl rounded-sm border border-[#C6A45B]/40 bg-[#0B203D] p-8 sm:p-10 text-center space-y-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-sm border border-[#C6A45B]/45 bg-[#C6A45B]/15 text-[#E5CD96]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif text-3xl font-semibold text-white">
                  Sign in to Connect Gmail &amp; Google Sheets
                </h2>
                <p className="text-sm leading-relaxed text-[#F5F6F8]/78">
                  Sign in with <strong className="text-[#E5CD96]">{ACADEMY.email}</strong>{' '}
                  (or your authorized admin Google account) to view submitted admission
                  enquiries, append them to your Google Sheet, and deliver Gmail alerts.
                </p>
              </div>

              <div className="flex justify-center pt-1">
                <GoogleSignInButton
                  onClick={handleLogin}
                  loading={isLoggingIn}
                  label="Sign in with Google"
                />
              </div>

              <div className="pt-4 border-t border-[#C6A45B]/20 text-xs text-[#F5F6F8]/65 flex flex-wrap items-center justify-center gap-4">
                <span>WhatsApp Hotline: {ACADEMY.phone.display}</span>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-[#E5CD96] hover:text-white underline cursor-pointer"
                >
                  Back to Admission Enquiry Form
                </button>
              </div>
            </div>
          ) : (
            <>
              {!isPrimaryAcademyAccount && user?.email && (
                <div className="rounded-sm border border-[#C6A45B]/45 bg-[#C6A45B]/10 p-4 text-xs sm:text-sm text-[#F5F6F8]/90">
                  Signed in as <strong className="text-white">{user.email}</strong>. Gmail
                  alerts will still be delivered directly to{' '}
                  <strong className="text-[#E5CD96]">{ACADEMY.email}</strong>. To create
                  or write to a Google Sheet owned directly by{' '}
                  <strong className="text-[#E5CD96]">{ACADEMY.email}</strong>, sign out
                  and sign in with that account (or link a sheet shared with you).
                </div>
              )}

              {/* 3 Destination Cards: Google Sheets, Gmail, WhatsApp */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Google Sheets Destination */}
                <div className="rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <FileSpreadsheet className="h-5 w-5 text-[#C6A45B]" />
                      <h2 className="font-serif text-xl font-semibold text-white">
                        Google Sheets
                      </h2>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E5CD96]">
                      {pendingSheetEnquiries.length} Pending
                    </span>
                  </div>

                  {sheetConfig ? (
                    <div className="space-y-3 text-xs text-[#F5F6F8]/80">
                      <div className="rounded-sm border border-emerald-400/30 bg-emerald-950/35 p-3 space-y-1">
                        <p className="font-semibold text-emerald-200">
                          Connected Spreadsheet
                        </p>
                        <p className="text-white font-medium break-words">
                          {sheetConfig.spreadsheetTitle}
                        </p>
                        <p className="text-[#F5F6F8]/70">
                          Worksheet Tab: {sheetConfig.sheetTabName}
                        </p>
                      </div>
                      <a
                        href={sheetConfig.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#E5CD96] hover:text-white transition-colors"
                      >
                        <span>Open Connected Google Sheet</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#F5F6F8]/72">
                      Create a ready-to-use admissions register in Google Sheets or paste
                      your existing spreadsheet URL below.
                    </p>
                  )}

                  <div className="pt-1 space-y-3">
                    <button
                      type="button"
                      onClick={requestCreateNewSheet}
                      className="w-full inline-flex min-h-[40px] items-center justify-center gap-2 rounded-sm bg-[#C6A45B] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#071A33] hover:bg-[#D8BA74] transition-colors cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>
                        {sheetConfig ? 'Create New Sheet' : 'Create Admissions Google Sheet'}
                      </span>
                    </button>

                    <form onSubmit={handleLinkExistingSheet} className="flex gap-2">
                      <input
                        type="text"
                        value={sheetInput}
                        onChange={(e) => setSheetInput(e.target.value)}
                        placeholder="Paste Google Sheet URL or ID"
                        className="flex-1 min-w-0 rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-3 py-2 text-xs text-white placeholder:text-[#F5F6F8]/40 focus:border-[#E5CD96] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={linkingSheet || !sheetInput.trim()}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#C6A45B]/50 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#E5CD96] hover:border-[#E5CD96] hover:text-white disabled:opacity-50 cursor-pointer"
                      >
                        {linkingSheet ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                        <span>Link</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* Gmail Destination */}
                <div className="rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-5 w-5 text-[#C6A45B]" />
                      <h2 className="font-serif text-xl font-semibold text-white">
                        Gmail Alerts
                      </h2>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E5CD96]">
                      {pendingEmailEnquiries.length} Pending
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#F5F6F8]/78">
                    Formatted admission enquiry emails are sent directly to your official
                    academy inbox with the student set as Reply-To.
                  </p>
                  <div className="rounded-sm border border-[#C6A45B]/25 bg-[#071A33] p-3 text-xs">
                    <p className="text-[#E5CD96] font-semibold uppercase tracking-wider">
                      Target Academy Email
                    </p>
                    <p className="mt-1 text-white font-medium break-all">
                      {ACADEMY.email}
                    </p>
                  </div>
                </div>

                {/* WhatsApp Destination */}
                <div className="rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <MessageCircle className="h-5 w-5 text-[#C6A45B]" />
                      <h2 className="font-serif text-xl font-semibold text-white">
                        WhatsApp Desk
                      </h2>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F5F6F8]/70">
                      Optional
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#F5F6F8]/78">
                    Automatic WhatsApp dispatch on form submit is disabled—submissions
                    update your Google Sheet directly. You can still message students from
                    each enquiry row below whenever needed.
                  </p>
                  <div className="rounded-sm border border-[#C6A45B]/25 bg-[#071A33] p-3 text-xs">
                    <p className="text-[#E5CD96] font-semibold uppercase tracking-wider">
                      Official WhatsApp Number
                    </p>
                    <p className="mt-1 text-white font-semibold tabular-nums">
                      {ACADEMY.phone.display}
                    </p>
                  </div>
                </div>
              </div>

              {/* Automatic 1-Click Background Delivery Guide */}
              <div className="rounded-sm border border-[#C6A45B]/40 bg-[#0B203D] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#C6A45B]/45 bg-[#C6A45B]/15 text-[#E5CD96]">
                      <Zap className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-white">
                        Automatic Google Sheet Update on Student Submit
                      </h2>
                      <p className="text-xs leading-relaxed text-[#F5F6F8]/75 mt-1">
                        {automationStatus.appsScriptConfigured
                          ? 'Active — every admission enquiry submission is automatically appended to your Google Sheet with zero confirmation popups and no WhatsApp redirect.'
                          : 'To automatically append every student submission directly into your Google Sheet with zero prompts, deploy this one-time Google Apps Script inside your Google Sheet.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(APPS_SCRIPT_CODE);
                        setCopiedScript(true);
                        window.setTimeout(() => setCopiedScript(false), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-[#C6A45B] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#071A33] hover:bg-[#D8BA74] transition-colors cursor-pointer"
                    >
                      {copiedScript ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Script Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Apps Script</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowScriptCode((prev) => !prev)}
                      className="inline-flex items-center rounded-sm border border-[#C6A45B]/40 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                    >
                      {showScriptCode ? 'Hide Steps' : 'View 3-Step Setup'}
                    </button>
                  </div>
                </div>

                {showScriptCode && (
                  <div className="space-y-3 border-t border-[#C6A45B]/20 pt-4 text-xs text-[#F5F6F8]/82">
                    <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
                      <li>
                        Open your Google Sheet under{' '}
                        <strong className="text-[#E5CD96]">{ACADEMY.email}</strong> and
                        click <strong>Extensions → Apps Script</strong>.
                      </li>
                      <li>
                        Paste the copied script below, click{' '}
                        <strong>Deploy → New deployment → Web app</strong>, set{' '}
                        <em>Execute as: Me ({ACADEMY.email})</em> and{' '}
                        <em>Who has access: Anyone</em>, then copy the Web App URL.
                      </li>
                      <li>
                        Add that Web App URL in your app environment secrets as{' '}
                        <code className="rounded bg-[#071A33] px-1.5 py-0.5 text-[#E5CD96]">
                          GOOGLE_APPS_SCRIPT_WEBHOOK_URL
                        </code>
                        . Every student enquiry will then automatically save to the Sheet
                        and email <strong className="text-[#E5CD96]">{ACADEMY.email}</strong>{' '}
                        the moment they click Submit.
                      </li>
                    </ol>
                    <pre className="overflow-x-auto rounded-sm border border-[#C6A45B]/25 bg-[#041021] p-4 text-[11px] leading-relaxed text-[#E5CD96]/90">
                      <code>{APPS_SCRIPT_CODE}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-5">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-white">
                    Submitted Admission Enquiries ({enquiries.length})
                  </h2>
                  <p className="text-xs text-[#F5F6F8]/70 mt-0.5">
                    Review incoming enquiries and sync pending items to Google Sheets and
                    Gmail with one confirmation.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => token && void loadDeskData(token)}
                    disabled={loadingData}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#C6A45B]/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#F5F6F8]/85 hover:border-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>

                  <button
                    type="button"
                    onClick={requestSyncAllPending}
                    disabled={
                      loadingData ||
                      (pendingEmailEnquiries.length === 0 &&
                        (!sheetConfig || pendingSheetEnquiries.length === 0))
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#C6A45B] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#071A33] hover:bg-[#D8BA74] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Sync Pending to Sheet &amp; Gmail</span>
                  </button>
                </div>
              </div>

              {/* Enquiries List */}
              {loadingData && enquiries.length === 0 ? (
                <div className="rounded-sm border border-[#C6A45B]/25 bg-[#0B203D] p-12 text-center text-sm text-[#F5F6F8]/70">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#C6A45B] mb-3" />
                  Loading admission enquiries...
                </div>
              ) : enquiries.length === 0 ? (
                <div className="rounded-sm border border-[#C6A45B]/25 bg-[#0B203D] p-12 text-center space-y-3">
                  <p className="font-serif text-2xl text-white">
                    No Admission Enquiries Recorded Yet
                  </p>
                  <p className="text-sm text-[#F5F6F8]/72 max-w-md mx-auto">
                    Once a student submits the Admission Enquiry Form on the Contact page,
                    their details will appear here ready for Google Sheets, Gmail, and
                    WhatsApp follow-up.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="mt-2 inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#C6A45B] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#071A33] hover:bg-[#D8BA74] transition-colors cursor-pointer"
                  >
                    <span>Open Admission Enquiry Form</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((item) => (
                    <article
                      key={item.referenceId}
                      className="rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#E5CD96] bg-[#071A33] border border-[#C6A45B]/35 px-2.5 py-0.5 rounded-sm">
                              {item.referenceId}
                            </span>
                            <h3 className="font-serif text-xl font-semibold text-white">
                              {item.studentName}
                            </h3>
                            <span className="text-xs text-[#F5F6F8]/60">
                              {new Date(item.receivedAt).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-[#F5F6F8]/82">
                            {item.preferredProgramme} · {item.courseSelection}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`rounded-sm border px-2.5 py-1 font-medium ${
                              item.syncedToSheet
                                ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-200'
                                : 'border-[#C6A45B]/35 bg-[#071A33] text-[#E5CD96]'
                            }`}
                          >
                            {item.syncedToSheet ? 'Sheet Synced' : 'Sheet Pending'}
                          </span>
                          <span
                            className={`rounded-sm border px-2.5 py-1 font-medium ${
                              item.syncedToEmail
                                ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-200'
                                : 'border-[#C6A45B]/35 bg-[#071A33] text-[#E5CD96]'
                            }`}
                          >
                            {item.syncedToEmail ? 'Gmail Sent' : 'Gmail Pending'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs border-t border-[#C6A45B]/15 pt-3 text-[#F5F6F8]/82">
                        <div>
                          <span className="uppercase tracking-wider text-[#E5CD96]/80 block">
                            Phone / WhatsApp
                          </span>
                          <span className="font-semibold text-white tabular-nums">
                            {item.phone}
                          </span>
                        </div>
                        <div>
                          <span className="uppercase tracking-wider text-[#E5CD96]/80 block">
                            Email Address
                          </span>
                          <span className="text-white break-all">{item.email}</span>
                        </div>
                        <div>
                          <span className="uppercase tracking-wider text-[#E5CD96]/80 block">
                            Message / Notes
                          </span>
                          <span className="text-[#F5F6F8]/85">
                            {item.message || 'No additional message'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => requestSyncSingleToSheet(item)}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#C6A45B]/45 bg-[#071A33] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          <span>
                            {item.syncedToSheet ? 'Append Again to Sheet' : 'Save to Google Sheet'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => requestSendSingleEmail(item)}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#C6A45B]/45 bg-[#071A33] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>
                            {item.syncedToEmail ? 'Resend Gmail Alert' : 'Send to Gmail'}
                          </span>
                        </button>

                        <a
                          href={buildEnquiryWhatsAppUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-400/45 bg-emerald-950/45 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-200 hover:border-emerald-300 hover:text-white transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Forward to Academy WhatsApp</span>
                        </a>

                        <a
                          href={buildStudentFollowUpWhatsAppUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F5F6F8]/80 hover:border-white/50 hover:text-white transition-colors"
                        >
                          <span>Reply to Student on WhatsApp</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <ConfirmWorkspaceActionModal
        request={confirmRequest}
        busy={confirmBusy}
        onCancel={() => !confirmBusy && setConfirmRequest(null)}
        onProceed={() => void handleConfirmProceed()}
      />
    </div>
  );
}
