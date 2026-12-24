import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import { API_BASE } from "../api/client";
// Bundled locally rather than from a CDN: works offline and avoids CSP issues.
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/**
 * In-memory cache of the parsed document, so reopening the viewer within the
 * same page session is instant. A JS variable, not the browser disk cache — the
 * backend still sends `no-store`, and this is wiped on reload or tab close.
 *
 * Safe only because the PDF is identical for every employee. Key it per
 * employee if the document ever becomes personalised.
 */
let _cachedDoc: pdfjs.PDFDocumentProxy | null = null;

interface Props {
  onClose: () => void;
}

/**
 * In-app PDF viewer. Renders to canvas rather than using <iframe>/<embed>,
 * which delegate to the browser's native plugin and scroll inconsistently (iOS
 * Safari shows a non-scrollable preview).
 *
 * Download/screenshot restriction is enforced by the client's native ESS app —
 * "view only" here is presentation, not technical prevention.
 */
export function StructureViewer({ onClose }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Close on back — the Android system button, a back gesture, or the browser's
  // back control. Dashboard pushes a history entry when it opens the viewer, so
  // back has something to pop and dismisses the viewer instead of navigating away
  // from the dashboard (whose previous entry is /auth/launch with a spent
  // one-time token, and so cannot be revisited).
  //
  // This effect only LISTENS; it never pushes or pops. Both belong in Dashboard,
  // where open and close are a matched pair — doing it here would mean unwinding
  // history on unmount, and React's StrictMode double-mount in development would
  // fire that immediately, closing the viewer the instant it opened.
  useEffect(() => {
    const onPop = () => onClose();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [onClose]);

  // Keeps touch scrolling inside the viewer on mobile.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Load + render the PDF into the scroll container.
  useEffect(() => {
    let cancelled = false;
    const container = scrollRef.current;
    if (!container) return;

    (async () => {
      try {
        let doc = _cachedDoc;
        if (!doc) {
          const task = pdfjs.getDocument({
            // From API_BASE, not hardcoded: a relative "/api/..." would resolve
            // against the frontend's origin and 404 in a cross-origin build.
            url: `${API_BASE}/incentive-structure/file`,
            // Pinned explicitly, not left to library defaults: this renders in
            // the employee's browser, so deny every optional code-execution and
            // outbound-fetch path.
            isEvalSupported: false,
            disableAutoFetch: true,
          });
          doc = await task.promise;
          _cachedDoc = doc;
        }
        if (cancelled) return;

        // Guards against a double render (StrictMode re-invokes effects in dev).
        container.querySelectorAll("canvas.sv__page").forEach((c) => c.remove());

        // Render at a scale that fits the container width, capped for crispness.
        const containerWidth = container.clientWidth - 24; // padding allowance

        for (let n = 1; n <= doc.numPages; n++) {
          if (cancelled) return;
          const page = await doc.getPage(n);
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(containerWidth / baseViewport.width, 2);
          const viewport = page.getViewport({ scale: Math.max(scale, 0.1) });

          const canvas = document.createElement("canvas");
          canvas.className = "sv__page";
          // Device-pixel-ratio aware for crisp text on high-DPI screens.
          const dpr = window.devicePixelRatio || 1;
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;

          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          ctx.scale(dpr, dpr);
          container.appendChild(canvas);
          await page.render({ canvasContext: ctx, viewport }).promise;
        }
        if (!cancelled) setLoading(false);
      } catch {
        if (!cancelled) {
          setError("Document is not available right now.");
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="sv__overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Incentive Structure viewer"
      onClick={onClose}
    >
      <div
        className="sv__panel"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="sv__bar">
          <span className="sv__title">Incentive Structure</span>
          <span className="sv__hint">View only — internal document</span>
          <button className="sv__close" onClick={onClose} aria-label="Close viewer">
            ✕
          </button>
        </div>

        {/* Scrollable page container. PDF.js appends canvas pages here. */}
        <div className="sv__body sv__scroll" ref={scrollRef}>
          {loading && <div className="sv__status">Loading…</div>}
          {error && <div className="sv__status">{error}</div>}
        </div>
      </div>
    </div>
  );
}
