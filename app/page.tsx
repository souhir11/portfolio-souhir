import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
const supportedLocales = new Set(["fr", "en"]);

export default async function RootPage() {
  const cookieStore = await cookies();
  const persistedLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale =
    persistedLocale && supportedLocales.has(persistedLocale)
      ? persistedLocale
      : "fr";

  redirect(`/${locale}`);
}
