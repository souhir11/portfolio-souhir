import "./globals.css";
import Script from "next/script";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{const t=localStorage.getItem('theme');const s=window.matchMedia('(prefers-color-scheme: dark)').matches;const d=t?t==='dark':s;document.documentElement.classList.toggle('dark',d);}catch(e){}`}
        </Script>
        {children}
      </body>
    </html>
  );
}
