"use client";

import { useEffect, useState } from "react";

// Share row: WhatsApp first (most sharing happens there), then Facebook, X, Telegram and copy link.
// On phones a "More" button opens the phone's own share sheet. Plain links: no tracking scripts.
export default function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  // "More" opens the phone's own share menu. Computers without one don't get the button.
  const [canNative, setCanNative] = useState(false);
  useEffect(() => { setCanNative(typeof navigator.share === "function"); }, []);
  const url = () => window.location.href;
  const msg = () => `Remember this? Watch ${title} free on Naijaflix`;
  const open = (href: string) => window.open(href, "_blank", "noopener,width=640,height=560");

  const targets = [
    { name: "WhatsApp", cls: "s-wa", go: () => open(`https://wa.me/?text=${encodeURIComponent(`${msg()}: ${url()}`)}`),
      icon: <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2c0 1.2.9 2.3 1 2.5.1.2 1.7 2.6 4.1 3.6 1.5.7 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z" /> },
    { name: "Facebook", cls: "s-fb", go: () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`),
      icon: <path d="M13.5 21.5v-8h2.7l.4-3.2h-3.1V8.3c0-.9.3-1.5 1.6-1.5h1.7V4a22 22 0 0 0-2.5-.1c-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5v3.2h2.7v8h3.3Z" /> },
    { name: "X", cls: "s-x", go: () => open(`https://x.com/intent/post?text=${encodeURIComponent(msg())}&url=${encodeURIComponent(url())}`),
      icon: <path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.9 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" /> },
    { name: "Telegram", cls: "s-tg", go: () => open(`https://t.me/share/url?url=${encodeURIComponent(url())}&text=${encodeURIComponent(msg())}`),
      icon: <path d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 13 2 11.6c-1-.3-1-1 .2-1.5l17.7-6.8c.8-.3 1.6.2 1.5 1Z" /> },
  ];

  const copy = async () => {
    try { await navigator.clipboard.writeText(url()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  const native = async () => {
    try { await navigator.share({ title, text: msg(), url: url() }); } catch {}
  };

  return (
    <div className="share" role="group" aria-label="Share this film">
      <span className="label share-label">Share</span>
      <div className="share-row">
        {targets.map((t) => (
          <button key={t.name} type="button" className={`s-btn ${t.cls}`} onClick={t.go} aria-label={`Share on ${t.name}`} title={t.name}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{t.icon}</svg>
          </button>
        ))}
        <button type="button" className={`s-btn s-copy${copied ? " done" : ""}`} onClick={copy} aria-label="Copy link" title="Copy link">
          {copied ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>
          )}
        </button>
        {canNative && (
          <button type="button" className="s-btn s-more" onClick={native} aria-label="More ways to share" title="More">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
          </button>
        )}
      </div>
      <span className="share-note" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}
