import "../styles/globals.css";

export const metadata = {
  title: "FitFind",
  description: "Image to outfit matches",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
