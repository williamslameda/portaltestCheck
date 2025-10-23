import '@/public/theme/theme.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.scss';
import './globals.css'
import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { NextAuthProvider } from './_providers/NextAuthProvider';
import { PrimeProvider } from './_providers/PrimeProvider';
import Footer from './_components/Footer';
import HamburgerMenu from './apps/components/HamburgerMenu';
import ReduxProvider from './redux/ReduxProvider';


const inter = Poppins({ weight: '500', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Portal Alfa Chilena',
  description: 'Alfa Chilena',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {


  return (
    <html lang="es" className={inter.className}>
      <body className='flex flex-column min-h-screen'>
        <PrimeProvider >
          <NextAuthProvider>
          <ReduxProvider>
            
            <HamburgerMenu></HamburgerMenu>
            <div className="w-full flex-grow-1" style={{ maxWidth: "95%", margin: "0 auto" }}>
              {children}
            </div>
            <Footer></Footer>
            </ReduxProvider>
          </NextAuthProvider>
        </PrimeProvider>
      </body>
    </html>
  )
}
