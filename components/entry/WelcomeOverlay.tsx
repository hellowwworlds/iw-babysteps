"use client";

import type { AppCopy } from "@/lib/content/appCopy";
import { PLACE_LANGUAGES, type PlaceLanguageId, type SecondNameMode } from "@/lib/placeNames/languages";

type WelcomeOverlayProps = {
  copy: AppCopy["welcome"];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onEnter: () => void;
  visible: boolean;
  exiting: boolean;
  showLanguageSetup: boolean;
  languageId: PlaceLanguageId;
  secondMode: SecondNameMode;
  onLanguageChange: (languageId: PlaceLanguageId) => void;
  onSecondModeChange: (mode: SecondNameMode) => void;
};

export function WelcomeOverlay({
  copy,
  searchQuery,
  onSearchChange,
  onEnter,
  visible,
  exiting,
  showLanguageSetup,
  languageId,
  secondMode,
  onLanguageChange,
  onSecondModeChange,
}: WelcomeOverlayProps) {
  if (!visible) return null;

  return (
    <div
      className={[
        "fixed inset-0 z-[1000] flex items-center justify-center p-4",
        "bg-stone-100/95 backdrop-blur-md transition-opacity duration-[420ms] ease-out",
        exiting ? "pointer-events-none opacity-0" : "opacity-100",
      ].join(" ")}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div
        className={[
          "max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200/90 bg-white/95 p-6 shadow-2xl",
          "transition-all duration-[420ms] ease-out sm:p-8",
          exiting ? "translate-y-2 scale-[0.98] opacity-0" : "translate-y-0 scale-100 opacity-100",
        ].join(" ")}
      >
        <div
          className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 text-xs font-medium uppercase tracking-wide text-stone-400"
          aria-hidden
        >
          Logo
        </div>

        <h1 id="welcome-title" className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-600 sm:text-lg">{copy.subtitle}</p>

        {showLanguageSetup ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-500">
            <label htmlFor="my-language" className="inline-flex items-center gap-1.5">
              <span>{copy.myLanguageLabel}</span>
              <select
                id="my-language"
                value={languageId}
                onChange={(event) => onLanguageChange(event.target.value as PlaceLanguageId)}
                className="h-7 rounded-full bg-stone-100 px-2 text-xs text-stone-700 outline-none ring-stone-400 focus:ring-2"
              >
                {PLACE_LANGUAGES.map((language) => (
                  <option key={language.id} value={language.id}>
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="second-name" className="inline-flex items-center gap-1.5">
              <span>{copy.secondNameLabel}</span>
              <select
                id="second-name"
                value={secondMode}
                onChange={(event) => onSecondModeChange(event.target.value as SecondNameMode)}
                className="h-7 rounded-full bg-stone-100 px-2 text-xs text-stone-700 outline-none ring-stone-400 focus:ring-2"
              >
                <option value="local">{copy.secondNameLocal}</option>
                <option value="en">{copy.secondNameEnglish}</option>
              </select>
            </label>
          </div>
        ) : null}

        <form
          className="mt-8 space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            onEnter();
          }}
        >
          <label htmlFor="welcome-search" className="block text-sm font-medium text-stone-700">
            {copy.searchLabel}
          </label>
          <input
            id="welcome-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={copy.searchPlaceholder}
            autoComplete="off"
            enterKeyHint="go"
            className="min-h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-base text-stone-900 outline-none ring-stone-400 placeholder:text-stone-400 focus:ring-2"
          />
          <p className="text-xs leading-relaxed text-stone-500">{copy.searchHint}</p>

          <button
            type="submit"
            className="mt-4 min-h-12 w-full rounded-xl bg-stone-900 px-4 text-base font-semibold text-stone-50 active:bg-stone-800"
          >
            {copy.primaryAction}
          </button>
        </form>
      </div>
    </div>
  );
}
