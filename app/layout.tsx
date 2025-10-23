import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SoundCloud Playlist Manager',
  description: 'Organize your SoundCloud likes into smart playlists with AI-powered suggestions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#333',
              color: '#fff',
              border: '1px solid #ff5500',
            },
            success: {
              iconTheme: {
                primary: '#ff5500',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  )
}

