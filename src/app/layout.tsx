import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Personality Pages',
  description:
    'Your private AI-powered personality portfolio. Upload assessments, get insights, grow intentionally.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-stone-50 font-sans">
        {children}
      </body>
    </html>
  );
}
