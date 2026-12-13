import { useEffect, useRef, type ReactNode } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { runViewTransition } from "./viewTransition";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  closeButtonOnly?: boolean;
  swipeToClose?: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  panelClassName?: string;
}

export function BottomSheet({
  open,
  onClose,
  closeButtonOnly = false,
  swipeToClose = true,
  title,
  children,
  footer,
  panelClassName,
}: BottomSheetProps) {
  const { t } = useLocale();
  const startY = useRef<number | null>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  function requestClose() {
    const element = backdrop.current;
    if (element) element.dataset.sheetClosing = "true";
    runViewTransition(() => close.current(), "sheet-close");
  }

  useEffect(() => {
    const element = backdrop.current;
    if (!open || !element) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const visible = (node: HTMLElement) => node.getClientRects().length > 0 && !node.closest("[inert]");
    const topDialog = () => {
      const dialogs = Array.from(document.querySelectorAll<HTMLElement>('dialog[open], [role="dialog"][aria-modal="true"]')).filter(visible);
      return dialogs[dialogs.length - 1];
    };
    const focusable = () => Array.from(element.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])'))
      .filter(node => node.tabIndex >= 0 && visible(node));
    const focusFirst = () => (focusable()[0] ?? element).focus();
    focusFirst();
    const onKeyDown = (event: KeyboardEvent) => {
      if (topDialog() !== element) return;
      if (event.key === "Escape") {
        event.preventDefault(); event.stopPropagation(); requestClose();
      } else if (event.key === "Tab") {
        const items = focusable();
        const first = items[0], last = items[items.length - 1];
        if (!first) { event.preventDefault(); element.focus(); }
        else if (event.shiftKey && (document.activeElement === first || !element.contains(document.activeElement))) {
          event.preventDefault(); last!.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !element.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    const onFocusIn = () => { if (topDialog() === element && !element.contains(document.activeElement)) focusFirst(); };
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
      const remaining = topDialog();
      if (opener?.isConnected && visible(opener) && (!remaining || remaining === element || remaining.contains(opener))) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={backdrop}
      tabIndex={-1}
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (!closeButtonOnly && e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        className={`sheet-panel${panelClassName ? ` ${panelClassName}` : ""}`}
        onTouchStart={closeButtonOnly || !swipeToClose ? undefined : (e) => {
          startY.current = e.touches[0].clientY;
        }}
        onTouchEnd={closeButtonOnly || !swipeToClose ? undefined : (e) => {
          if (startY.current === null) return;
          const deltaY = e.changedTouches[0].clientY - startY.current;
          startY.current = null;
          if (deltaY > 70) requestClose();
        }}
      >
        {!closeButtonOnly && (
          <div className="sheet-handle-wrap" aria-hidden="true">
            <span className="sheet-handle" />
          </div>
        )}
        <div className="sheet-header">
          <h2 className="sheet-title">{title}</h2>
          <button
            type="button"
            className="sheet-close"
            onClick={requestClose}
            aria-label={t({ en: "Close", id: "Tutup" })}
          >
            ✕
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-footer">{footer}</div>}
      </div>
    </div>
  );
}
