import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { site } from '@/content/site';
import './globals.css';

// SF Pro / SF Mono come from the system on Apple devices. These two are fallbacks for everyone else,
// and are not preloaded, so Apple devices never download them.
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap', preload: false });

const title = `${site.name} | Finance student, NUCB Japan`;

export const metadata: Metadata = {
  title,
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

// Runs before paint: picks the saved theme or the system one, so there is no flash.
const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=null;try{t=localStorage.getItem('nmsh:theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${mono.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{'.loader-root{display:none!important}'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
