import "./globals.css";

export const metadata = {
  title: "QueryGenie",
  description: "AI-powered database query assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen overflow-hidden">{children}</body>
    </html>
  );
}
