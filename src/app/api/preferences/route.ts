import { NextRequest, NextResponse } from "next/server";
import { THEME_COOKIE } from "@/lib/theme";
import { LOCALE_COOKIE } from "@/lib/i18n/config";

export async function POST(req: NextRequest) {
  const { theme, locale } = await req.json();
  const res = NextResponse.json({ ok: true });

  if (theme === "light" || theme === "dark") {
    res.cookies.set(THEME_COOKIE, theme, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  if (locale === "en" || locale === "ar") {
    res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }

  return res;
}
