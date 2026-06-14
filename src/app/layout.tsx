import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WLB Journal",
  description:
    "A planning and reflection workspace for PhD students to manage research, projects, goals, schedules, and emotions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
