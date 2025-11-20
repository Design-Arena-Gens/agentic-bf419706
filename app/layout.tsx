import "./globals.css";

export const metadata = {
  title: "Viral Script & Video Agent",
  description: "Generate viral scripts and auto-captioned videos for Shorts, Reels, TikTok"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

