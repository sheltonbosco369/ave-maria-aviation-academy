export interface EnquiryFormPayload {
  studentName: string;
  phone: string;
  email: string;
  preferredProgramme:
    | 'Ground Staff Management'
    | 'Cabin Crew Management'
    | 'Both Programmes / Career Guidance';
  courseSelection:
    | 'Six-Month Comprehensive Programme'
    | 'Ground Staff Management (6 Months)'
    | 'Cabin Crew Management (6 Months)'
    | 'Fee & Admission Details Enquiry';
  message?: string;
}

export interface StoredEnquiry extends EnquiryFormPayload {
  message: string;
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

export interface WorkspaceSheetConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTabName: string;
  linkedByEmail: string;
  updatedAt: string;
}
