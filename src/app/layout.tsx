import type { Metadata, Viewport } from "next";
import Link from "next/link";
import NavLinks from "@/components/layout/Nav";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Agenda",
  description: "Un agenda qui rassemble les dates de vos autres applications.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg` },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="top">
          <Link href="/" className="brand">
            <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo.svg`} alt="" width={28} height={28} />
            Agenda
          </Link>
          <NavLinks />
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
