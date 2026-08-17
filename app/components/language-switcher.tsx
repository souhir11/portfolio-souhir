"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "../../i18n/navigation";

const locales = ["fr", "en"] as const;

function stripLanguageIndicator(label: string) {
  return label
    .replace(
      /^[\p{Regional_Indicator}\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/gu,
      "",
    )
    .replace(/^[A-Z]{2}\s+/, "")
    .trim();
}

export function LanguageSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
      {locales.map((item) => {
        const isActive = locale === item;

        return (
          <button
            key={item}
            type="button"
            onClick={() => router.replace(pathname, { locale: item })}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              isActive
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
            aria-label={t("switchLabel")}
            aria-pressed={isActive}
          >
            {stripLanguageIndicator(item === "fr" ? t("fr") : t("en"))}
          </button>
        );
      })}
    </div>
  );
}
