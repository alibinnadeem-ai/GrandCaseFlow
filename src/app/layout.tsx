import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Grand Case Flow",
  description: "Next.js workflow portal backed by Neon Postgres.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-[var(--font-sans)] antialiased">{children}</body>
    </html>
  );
}
