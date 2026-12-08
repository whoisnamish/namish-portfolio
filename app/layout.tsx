import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { site } from '@/content/site';
import AppShell from '@/components/AppShell';
import { getPosts } from '@/lib/posts';
import './globals.css';

// SF Pro comes from the system on Apple devices. Inter is the fallback for everyone else,
// and is not preloaded, so Apple devices never download it.
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap', preload: false });

const title = `${site.name} | Finance student, NUCB Japan`;

export const metadata: Metadata = {
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title, description: site.description, type: 'website' },
};

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07080a' },
    { media: '(prefers-color-scheme: light)', color: '#f3f2ee' },
  ],
};

// Runs before paint: picks the saved theme, otherwise dark (the night race is the default), so there is no flash.
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=null;try{t=localStorage.getItem('nmsh:theme')}catch(e){}if(t!=='light'&&t!=='dark'){t='dark'}d.dataset.theme=t}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={body.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{'.loader-root{display:none!important}'}</style>
        </noscript>
      </head>
      <body>
        <AppShell hasWriting={getPosts().length > 0}>{children}</AppShell>
      </body>
    </html>
  );
}
