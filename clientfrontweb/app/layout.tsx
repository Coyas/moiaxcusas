import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { CartProvider, CompareProvider, ThemeProvider } from './providers'
import Header from './components/Header'
import CompareBar from './components/CompareBar'
import NewsletterForm from './components/NewsletterForm'
import { getMe } from '@/lib/api'
import { getLocale } from '@/lib/locale'
import { getDictionary } from '@/lib/i18n'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'MoiaxCusas — Marketplace', template: '%s' },
  description: 'Descobre os melhores produtos no marketplace MoiaxCusas.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getMe()
  const locale = await getLocale()
  const dict = getDictionary(locale)

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              var t = localStorage.getItem('theme') || 'system';
              var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
              if (dark) document.documentElement.classList.add('dark');
            } catch (e) {}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider>
          <CartProvider>
            <CompareProvider>
              <Header user={user} locale={locale} />
              <main className="flex-1">{children}</main>
              <footer className="border-t border-border py-12 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-4 text-center">
                  <div>
                    <h2 className="font-serif text-xl text-[var(--foreground)]">{dict.newsletter.title}</h2>
                    <p className="text-sm text-[var(--color-muted)] mt-1">{dict.newsletter.subtitle}</p>
                  </div>
                  <NewsletterForm dict={dict.newsletter} />
                  <div className="text-sm text-muted-foreground text-[var(--color-muted)] pt-4 mt-4 border-t border-border w-full">
                    © {new Date().getFullYear()} MoiaxCusas. {dict.footer.rights}
                  </div>
                </div>
              </footer>
              <CompareBar />
            </CompareProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
