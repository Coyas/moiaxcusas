import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import './globals.css'
import { CartProvider } from './providers'
import Header from './components/Header'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MoiaxCusas — Marketplace',
  description: 'Descobre os melhores produtos no marketplace MoiaxCusas.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies()
  const rawUser = store.get('user-info')?.value
  let user: { email: string; role: string; userId: string } | null = null
  if (rawUser) {
    try { user = JSON.parse(rawUser) } catch {}
  }

  return (
    <html lang="pt" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background">
        <CartProvider>
          <Header user={user} />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-border py-8 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground text-[var(--color-muted)]">
              © {new Date().getFullYear()} MoiaxCusas. Todos os direitos reservados.
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  )
}
