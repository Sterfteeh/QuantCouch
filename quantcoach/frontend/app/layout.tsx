import "@xyflow/react/dist/style.css";
import "./globals.css";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QuantCoach",
  description: "A learning-oriented quant training Agent workspace."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
