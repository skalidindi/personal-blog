import { Share2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({
  title,
  text,
  path,
}: {
  title: string;
  text: string;
  path: string;
}) {
  const [status, setStatus] = useState("Share");
  async function share() {
    const url = new URL("/blog/" + path, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Copy the URL from your address bar");
    }
  }
  return (
    <button
      aria-label={status === "Share" ? "Share " + title : status}
      type="button"
      onClick={share}
      className="inline-flex w-fit cursor-pointer items-center gap-2 hover:text-blue-500 active:scale-95"
    >
      <Share2 size={18} aria-hidden="true" />
      <span aria-live="polite">{status}</span>
    </button>
  );
}
