import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cadre Care AI - Intelligent Patient Monitoring",
  description: "AI-Powered Critical Patient Monitoring & Response Intelligence System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
