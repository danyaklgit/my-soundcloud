'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Music, LogOut, User } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

interface UserData {
  user?: {
    username: string
    avatar_url: string
  }
  isLoggedIn: boolean
}

export default function Navbar() {
  const [userData, setUserData] = useState<UserData | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.isLoggedIn) {
          setUserData(data)
        }
      })
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      toast.success('Logged out successfully')
      router.push('/')
      setUserData(null)
    } catch (error) {
      toast.error('Failed to logout')
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href={userData?.isLoggedIn ? '/dashboard' : '/'}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 text-xl font-bold cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-soundcloud-orange flex items-center justify-center">
              <Music className="w-6 h-6" />
            </div>
            <span className="hidden md:inline">Playlist Manager</span>
          </motion.div>
        </Link>

        {userData?.isLoggedIn && userData.user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 glass px-4 py-2 rounded-full">
              {userData.user.avatar_url ? (
                <img
                  src={userData.user.avatar_url}
                  alt={userData.user.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <User className="w-6 h-6" />
              )}
              <span className="hidden md:inline text-sm font-medium">
                {userData.user.username}
              </span>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-full transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline text-sm">Logout</span>
            </motion.button>
          </div>
        )}
      </div>
    </nav>
  )
}

