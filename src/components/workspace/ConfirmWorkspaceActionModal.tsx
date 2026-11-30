import { AlertTriangle, Loader2, X } from 'lucide-react';

export interface WorkspaceConfirmRequest {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

interface ConfirmWorkspaceActionModalProps {
  request: WorkspaceConfirmRequest | null;
  busy: boolean;
  onCancel: () => void;
  onProceed: () => void;
}

export function ConfirmWorkspaceActionModal({
  request,
  busy,
  onCancel,
  onProceed,
}: ConfirmWorkspaceActionModalProps) {
  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-confirm-title"
    >
      <div className="w-full max-w-lg rounded-sm border border-[#C6A45B]/55 bg-[#071A33] p-6 sm:p-7 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#C6A45B]/45 bg-[#C6A45B]/15 text-[#E5CD96]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                Confirm Google Workspace Action
              </p>
              <h3
                id="workspace-confirm-title"
                className="mt-1 font-serif text-2xl font-semibold text-white"
              >
                {request.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cancel action"
            className="rounded-sm p-1.5 text-[#F5F6F8]/60 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#F5F6F8]/82">
          {request.description}
        </p>

        {request.details.length > 0 && (
          <ul className="mt-4 space-y-2 rounded-sm border border-[#C6A45B]/25 bg-[#041021]/90 p-4 text-xs text-[#F5F6F8]/85">
            {request.details.map((line, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6A45B]" />
                <span className="leading-relaxed">{line}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#C6A45B]/40 px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F6F8]/85 hover:border-[#E5CD96] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onProceed}
            disabled={busy}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#C6A45B] px-6 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors disabled:opacity-65 cursor-pointer"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{busy ? 'Processing...' : request.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
