import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "@/components/dashboard/design-system.css";

const inter = localFont({ src: "../../public/fonts/InterVariable.woff2", variable: "--font-inter", display: "swap", weight: "100 900" });

export const metadata: Metadata = {
  title: "Physics and Circuits Laboratory Management System",
  description: "NU Fairview Physics and Circuits Laboratory Management System",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${inter.variable} bg-lab-canvas font-sans text-lab-ink`}>{children}</body></html>;
}
