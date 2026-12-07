import { useEffect, useState } from "react";
import { BottomSheet } from "./BottomSheet";
import { useLocale } from "../i18n/LocaleContext";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt({ showInstall = true }: { showInstall?: boolean }) {
  const { locale, t } = useLocale();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [offline, setOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => { if (!showInstall) setShowGuide(false); }, [showInstall]);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) setInstalled(true);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  async function handleInstallClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  }

  if ((installed || !showInstall) && !offline) return null;

  return (
    <div className="pwa-bar">
      <div className="pwa-bar-row">
        {offline && (
          <span className="tag tag-tense" role="status">
            {t({ en: "Offline mode active", id: "Mode offline aktif" })}
          </span>
        )}
        {showInstall && !installed && (
          <button
            type="button"
            className="pwa-install-btn"
            onClick={handleInstallClick}
          >
            <svg
              className="pwa-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>{t({ en: "Install App", id: "Install Aplikasi" })}</span>
          </button>
        )}
      </div>

      <BottomSheet
        open={showInstall && showGuide && !installed}
        onClose={() => setShowGuide(false)}
        title={t({ en: "Install App", id: "Install Aplikasi" })}
      >
        <div className="pwa-guide">
          {locale === "en" ? (
            <>
              <p>
                Add <strong>Grammar Drill</strong> to your home screen for quick,
                app-like access. Core grammar exercises, 12 Tenses, and built-in
                Playbooks work offline, while AI features require an internet
                connection.
              </p>
              <ul>
                <li>
                  <strong>Android / Desktop (Chrome &amp; Edge):</strong> Tap
                  the <strong>Install (⊕)</strong> icon in the address bar or
                  open <strong>⋮ → Install app / Add to Home Screen</strong>.
                </li>
                <li>
                  <strong>iPhone / iPad (Safari):</strong> Tap{" "}
                  <strong>Share</strong> at the bottom and choose{" "}
                  <strong>Add to Home Screen</strong>.
                </li>
              </ul>
            </>
          ) : (
            <>
              <p>
                Pasang <strong>Grammar Drill</strong> di layar utama untuk akses
                cepat seperti aplikasi. Latihan grammar inti, 12 Tenses, dan
                materi Playbook bawaan tetap bisa diakses secara offline,
                sedangkan fitur AI memerlukan koneksi internet.
              </p>
              <ul>
                <li>
                  <strong>Android / Laptop (Chrome &amp; Edge):</strong> Ketuk ikon{" "}
                  <strong>Install (⊕)</strong> di kolom alamat atas atau buka menu{" "}
                  <strong>⋮ → Install app / Tambahkan ke Layar Utama</strong>.
                </li>
                <li>
                  <strong>iPhone / iPad (Safari):</strong> Ketuk tombol{" "}
                  <strong>Share</strong> di bawah lalu pilih{" "}
                  <strong>Add to Home Screen</strong>.
                </li>
              </ul>
            </>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
