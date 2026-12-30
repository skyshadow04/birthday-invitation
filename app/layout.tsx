import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Golden Years | A Birthday Celebration",
  description: "Join us to celebrate Mom's 60th and Dad's 70th birthdays.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
