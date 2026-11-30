import { MessageCircle } from 'lucide-react';
import { ACADEMY } from '../../data/academy';

export function WhatsAppButton() {
  return (
    <a
      href={ACADEMY.whatsapp.getUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Ave Maria Aviation Academy on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#C6A45B]/60 bg-[#071A33] px-4 py-3 text-xs font-semibold tracking-wide text-[#F5F6F8] shadow-xl shadow-black/40 hover:bg-[#0E2747] hover:border-[#E5CD96] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CD96]"
    >
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-[#041021]">
        <MessageCircle className="h-3.5 w-3.5 fill-current" />
      </span>
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Admissions</span>
    </a>
  );
}
