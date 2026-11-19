import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@/app/globals.css";
import { GuestSessionProvider } from "@/components/guest-session-provider";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: { default: "Indic dub studio — AI video dubbing for India", template: "%s · Indic dub studio" },
  description: "Create natural, speaker-aware video dubbing across Indian languages with one streamlined localization workspace.",
  applicationName: "Indic dub studio",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  keywords: ["AI video dubbing", "Indian language dubbing", "Tamil to Telugu dubbing", "video localization", "Sarvam AI"],
  authors: [{ name: "Keerthi Kumar" }],
  creator: "Keerthi Kumar",
  publisher: "Keerthi Kumar",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Indic dub studio",
    description: "One story. Every language.",
    type: "website",
    siteName: "Indic dub studio",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "Indic dub studio", description: "AI video dubbing built for Indian audiences." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider><GuestSessionProvider>{children}</GuestSessionProvider></AuthProvider>
      </body>
    </html>
  );
}
