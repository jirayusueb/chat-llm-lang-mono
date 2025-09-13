import type { Metadata } from "next";
import { Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
import "../index.css";
import Providers from "@/components/providers";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-sans",
  subsets: ["thai", "latin"],
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-serif",
  subsets: ["thai", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "chat-llm-lang-mono",
  description: "chat-llm-lang-mono",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${notoSansThai.variable} ${notoSerifThai.variable} antialiased`}
      >
        <Providers>
          <div className="h-screen w-full">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
