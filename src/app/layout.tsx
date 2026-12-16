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
  title: 'CSE246 AlgoStudio — Algorithms Final Exam Workbench',
  description:
    'Interactive deterministic algorithm visualizers, exam-ready C++ STL implementations, dry-run tables, and practice Q&As for CSE246.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF9F6] text-[#18181B]">
        <StudyProgressProvider>
          <AppShell>{children}</AppShell>
        </StudyProgressProvider>
      </body>
    </html>
  );
}
