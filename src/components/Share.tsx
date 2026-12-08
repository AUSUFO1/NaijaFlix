"use client";

import { useState } from "react";

// WhatsApp first (most sharing happens there), then the phone's own share sheet, then copy link.
export default function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => window.location.href;
  const text = () => `Remember this? Watch ${title} on Naijaflix: ${url()}`;

  return (
    <div className="share">
      <a
        className="btn share-wa"
        href="#"
        onClick={(e) => { e.preventDefault(); window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, "_blank", "noopener"); }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2c0 1.2.9 2.3 1 2.5.1.2 1.7 2.6 4.1 3.6 1.5.7 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z" /></svg>
        WhatsApp
      </a>
      <button
        type="button"
        className="btn share-plain"
        onClick={async () => {
          if (navigator.share) { try { await navigator.share({ title, text: text(), url: url() }); return; } catch {} }
          try { await navigator.clipboard.writeText(url()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
        }}
      >
        {copied ? "Link copied" : "Share"}
      </button>
    </div>
  );
}
