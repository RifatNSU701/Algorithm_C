import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { StudyProgressProvider } from '@/components/providers/StudyProgressProvider';
import { AppShell } from '@/components/layout/AppShell';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CSE246 AlgoStudio — Final Exam Study Guide',
  description:
    'Learn every CSE246 algorithm step by step with visual animations, simple C++ code, line-by-line explanations, and exam practice questions.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FBF8F3] text-[#29211B]">
        <StudyProgressProvider>
          <AppShell>{children}</AppShell>
        </StudyProgressProvider>
      </body>
    </html>
  );
}
