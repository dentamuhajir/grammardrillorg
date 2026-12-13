import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  applyLocale,
  loadLocale,
  LOCALE_STORAGE_KEY,
  nextLocale,
  pick,
  saveLocale,
  t,
  type Locale,
  type LocalizedText,
} from "./index";
import { navigateAppRoute, readCurrentRoute } from "../routing";
import { runViewTransition } from "../ui/viewTransition";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (text: LocalizedText) => string;
  pick: <T>(value: Record<Locale, T>) => T;
}

const FALLBACK_CONTEXT: LocaleContextValue = {
  locale: "id",
  setLocale: () => {},
  toggleLocale: () => {},
  t: (text: LocalizedText) => t("id", text),
  pick: <T,>(record: Record<Locale, T>) => pick(record, "id"),
};

const LocaleContext = createContext<LocaleContextValue>(FALLBACK_CONTEXT);

function resolveInitialLocale(initialLocale?: Locale): Locale {
  if (initialLocale) return initialLocale;
  if (typeof window !== "undefined") {
    return readCurrentRoute().locale;
  }
  return loadLocale();
}

export function LocaleProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(() => resolveInitialLocale(initialLocale));

  useEffect(() => {
    applyLocale(locale);
    saveLocale(locale);
  }, [locale]);

  useEffect(() => {
    const syncFromPopState = () => {
      const route = readCurrentRoute();
      setLocaleState(route.locale);
    };
    const syncFromStorage = (event: StorageEvent) => {
      if (event.key === LOCALE_STORAGE_KEY || event.key === null) {
        const stored = loadLocale();
        setLocaleState(stored);
      }
    };
    window.addEventListener("popstate", syncFromPopState);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener("popstate", syncFromPopState);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    runViewTransition(() => {
      applyLocale(next);
      saveLocale(next);
      if (typeof window !== "undefined") {
        const current = readCurrentRoute();
        navigateAppRoute(next, current.mode, { detail: current.detail, practice: current.options, historyState: window.history.state });
      }
      setLocaleState(next);
    }, "subtle");
  }, []);

  const toggleLocale = useCallback(() => {
    runViewTransition(() => {
      setLocaleState((current) => {
        const next = nextLocale(current);
        applyLocale(next);
        saveLocale(next);
        if (typeof window !== "undefined") {
          const route = readCurrentRoute();
          navigateAppRoute(next, route.mode, { detail: route.detail, practice: route.options, historyState: window.history.state });
        }
        return next;
      });
    }, "subtle");
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: (text: LocalizedText) => t(locale, text),
      pick: <T,>(record: Record<Locale, T>) => pick(record, locale),
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
