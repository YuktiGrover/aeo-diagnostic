import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AEO Diagnostic — How does your brand rank inside AI?",
  description:
    "See how ChatGPT, Claude, and Gemini answer real shopper questions about your brand. Get a report card vs your competitors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
