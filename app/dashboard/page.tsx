'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Music, Heart, ListMusic, Sparkles, ArrowRight, Loader2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import toast from 'react-hot-toast'

interface Stats {
  totalLikes: number
  totalPlaylists: number
  categorized: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Demo mode for testing without credentials
        const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
        
        if (isDemoMode) {
          // Use demo data
          setStats({
            totalLikes: 25,
            totalPlaylists: 0,
            categorized: 0,
          })
          setLoading(false)
          return
        }

        const res = await fetch('/api/auth/me')
        const data = await res.json()
        
        if (!data.isLoggedIn) {
          router.push('/')
          return
        }

        // Fetch likes for stats
        const likesRes = await fetch('/api/soundcloud/likes')
        if (likesRes.ok) {
          const likesData = await likesRes.json()
          setStats({
            totalLikes: likesData.tracks?.length || 0,
            totalPlaylists: 0,
            categorized: 0,
          })
        }
      } catch (error) {
        toast.error('Failed to load dashboard')
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <Loader2 className="w-12 h-12 animate-spin text-soundcloud-orange" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Welcome Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4">
              Welcome back! 🎵
            </h1>
            <p className="text-xl text-gray-400">
              Let's organize your music collection
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <StatCard
              icon={<Heart className="w-8 h-8" />}
              title="Liked Tracks"
              value={stats?.totalLikes || 0}
              color="text-red-400"
              bgColor="bg-red-500/20"
            />
            <StatCard
              icon={<ListMusic className="w-8 h-8" />}
              title="Playlists"
              value={stats?.totalPlaylists || 0}
              color="text-blue-400"
              bgColor="bg-blue-500/20"
            />
            <StatCard
              icon={<Sparkles className="w-8 h-8" />}
              title="Categorized"
              value={stats?.categorized || 0}
              color="text-soundcloud-orange"
              bgColor="bg-soundcloud-orange/20"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6">
            <ActionCard
              title="Start Categorizing"
              description="Swipe through your liked tracks and organize them into smart playlists"
              icon={<Sparkles className="w-12 h-12" />}
              gradient="from-soundcloud-orange to-orange-600"
              onClick={() => router.push('/categorize')}
            />
            <ActionCard
              title="Manage Playlists"
              description="Edit, reorder, and sync your playlists with SoundCloud"
              icon={<ListMusic className="w-12 h-12" />}
              gradient="from-purple-500 to-pink-500"
              onClick={() => router.push('/playlists')}
            />
          </div>

          {/* Tips Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 glass rounded-2xl p-8"
          >
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Music className="w-6 h-6 text-soundcloud-orange" />
              Quick Tips
            </h2>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-soundcloud-orange mt-1">•</span>
                <span>Swipe right to add a track to a suggested playlist</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-soundcloud-orange mt-1">•</span>
                <span>Drag and drop tracks to reorder or move between playlists</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-soundcloud-orange mt-1">•</span>
                <span>Click the sync button to create playlists directly on SoundCloud</span>
              </li>
            </ul>
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}

function StatCard({
  icon,
  title,
  value,
  color,
  bgColor,
}: {
  icon: React.ReactNode
  title: string
  value: number
  color: string
  bgColor: string
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass rounded-2xl p-6"
    >
      <div className={`w-14 h-14 rounded-xl ${bgColor} flex items-center justify-center mb-4 ${color}`}>
        {icon}
      </div>
      <div className="text-4xl font-bold mb-1">{value.toLocaleString()}</div>
      <div className="text-gray-400">{title}</div>
    </motion.div>
  )
}

function ActionCard({
  title,
  description,
  icon,
  gradient,
  onClick,
}: {
  title: string
  description: string
  icon: React.ReactNode
  gradient: string
  onClick: () => void
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="glass rounded-2xl p-8 cursor-pointer group relative overflow-hidden"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
      
      <div className="relative z-10">
        <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6 text-white`}>
          {icon}
        </div>
        <h3 className="text-2xl font-bold mb-3">{title}</h3>
        <p className="text-gray-400 mb-6">{description}</p>
        <div className="flex items-center gap-2 text-soundcloud-orange font-semibold group-hover:gap-4 transition-all">
          Get Started
          <ArrowRight className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  )
}

