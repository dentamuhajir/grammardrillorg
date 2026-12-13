import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BottomSheet } from "./BottomSheet";
import {
  ACCENT_COLORS, APPEARANCE_STORAGE_KEY, applyAppearance, loadAppearance,
  saveAppearance, THEME_STORAGE_KEY,
  type AppearanceSettings, type ThemePreference,
} from "./theme";
import { useLocale } from "../i18n/LocaleContext";
import type { LocalizedText } from "../i18n";
import { runViewTransition } from "./viewTransition";

const MODES: Array<{ value: ThemePreference; label: LocalizedText; ariaLabel?: LocalizedText; icon: string }> = [
  { value: "system", label: { en: "System", id: "Perangkat" }, ariaLabel: { en: "Follow system", id: "Ikuti perangkat" }, icon: "◐" },
  { value: "light", label: { en: "Light", id: "Terang" }, icon: "☀" },
  { value: "dark", label: { en: "Dark", id: "Gelap" }, icon: "☾" },
];

export function ThemePicker() {
  const { t } = useLocale();
  const [settings, setSettings] = useState(loadAppearance);
  const [open, setOpen] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyAppearance(settings);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const refresh = () => applyAppearance(settings);
    media.addEventListener("change", refresh);
    return () => media.removeEventListener("change", refresh);
  }, [settings]);

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === APPEARANCE_STORAGE_KEY || event.key === THEME_STORAGE_KEY || event.key === null) {
        setSettings(loadAppearance());
      }
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const page = document.querySelector<HTMLElement>(".page");
    const previousInert = page?.inert ?? false;
    if (page) page.inert = true;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current!;
    panel.querySelector<HTMLButtonElement>(".sheet-close")?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    panel.addEventListener("keydown", trapFocus);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (page) page.inert = previousInert;
      panel.removeEventListener("keydown", trapFocus);
      buttonRef.current?.focus();
    };
  }, [open]);

  function update(change: Partial<AppearanceSettings>) {
    const next = { ...settings, ...change };
    runViewTransition(() => {
      applyAppearance(next);
      setStorageAvailable(saveAppearance(next));
      setSettings(next);
    }, "subtle");
  }

  const appearanceLabel = t({ en: "Appearance", id: "Tampilan" });

  return <div className="theme-picker">
    <button type="button" ref={buttonRef} className="theme-toggle" aria-label={appearanceLabel}
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} title={appearanceLabel}>
      <span aria-hidden="true">{MODES.find(mode => mode.value === settings.mode)!.icon}</span>
    </button>
    {open && createPortal(<div className="appearance-dialog" ref={panelRef}>
      <BottomSheet open swipeToClose={false} onClose={() => setOpen(false)} title={appearanceLabel}>
        <div className="appearance-settings">
          <fieldset className="appearance-group">
            <legend>{t({ en: "Mode", id: "Mode" })}</legend>
            <div className="appearance-modes">
              {MODES.map(mode => <button key={mode.value} type="button" aria-pressed={settings.mode === mode.value}
                aria-label={t(mode.ariaLabel ?? mode.label)}
                onClick={() => update({ mode: mode.value })}>
                <span aria-hidden="true">{mode.icon}</span>{t(mode.label)}
              </button>)}
            </div>
          </fieldset>

          <fieldset className="appearance-group">
            <legend>{t({ en: "Accent color", id: "Warna aksen" })}</legend>
            <div className="appearance-accents">
              {ACCENT_COLORS.map(accent => <button key={accent.value} type="button" data-swatch={accent.value}
                aria-pressed={settings.accent === accent.value} onClick={() => update({ accent: accent.value })}>
                <span className="appearance-swatch" aria-hidden="true">{settings.accent === accent.value ? "✓" : ""}</span>
                {accent.label}
              </button>)}
            </div>
          </fieldset>
          <p className="appearance-save-note" role="status">{storageAvailable
            ? t({ en: "Saved automatically on this device.", id: "Pilihan langsung diterapkan dan disimpan di perangkat ini." })
            : t({ en: "Applied. Browser storage is unavailable for future visits.", id: "Pilihan diterapkan. Browser belum mengizinkan penyimpanan untuk kunjungan berikutnya." })}</p>
        </div>
      </BottomSheet>
    </div>, document.body)}
  </div>;
}
