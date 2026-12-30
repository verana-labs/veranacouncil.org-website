import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import CookieConsent from "./components/CookieConsent";
import Analytics from "./components/Analytics";
import JsonLd from "./components/JsonLd";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, OG_IMAGE } from "./lib/site";

// We import the Font Awesome CSS ourselves (above); stop it auto-injecting.
config.autoAddCss = false;

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: "Arial",
});

const sourceSerif = localFont({
  src: "./fonts/source-serif.woff2",
  weight: "400",
  variable: "--font-source-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
  preload: false,
});

const HOME_TITLE = "Verana Council: the future governing body of the Verana network";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s · Verana Council",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "./" },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Verana",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/assets/img/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/img/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/assets/img/favicon-16.png", type: "image/png", sizes: "16x16" },
    ],
    shortcut: ["/assets/img/favicon.ico"],
  },
  openGraph: {
    type: "website",
    url: "./",
    siteName: SITE_NAME,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#150829" },
  ],
};

// Set the theme before paint to avoid a flash of the wrong color scheme.
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('vc-theme');
    var theme = stored
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // The inline themeInitScript sets data-theme on <html> before React
      // hydrates, so the attribute intentionally differs from the server HTML.
      // Scope hydration-mismatch suppression to this element only.
      suppressHydrationWarning
      className={`${inter.variable} ${sourceSerif.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd />
      </head>
      <body className="bg-surface text-ink">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Analytics />
        <Nav />
        <main id="main" className="flex-auto">
          {children}
        </main>
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
