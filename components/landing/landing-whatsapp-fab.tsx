import { WhatsAppIcon } from "./whatsapp-icon";

export function LandingWhatsAppFab({ waHref }: { waHref: string | null }) {
  if (!waHref) return null;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat WhatsApp"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-steel text-white shadow-lg transition hover:bg-steel-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/40"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
