'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Music, Sparkles, Shuffle, Zap } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-soundcloud-orange/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-soundcloud-orange to-orange-600 mb-8"
          >
            <Music className="w-10 h-10 text-white" />
          </motion.div>

          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-orange-200 to-soundcloud-orange bg-clip-text text-transparent">
            SoundCloud Playlist Manager
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-12 leading-relaxed">
            Transform your liked tracks into perfectly organized playlists.
            <br />
            Smart suggestions. Effortless organization. Seamless sync.
          </p>

          {/* CTA Button */}
          <Link href="/api/auth/soundcloud">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative px-8 py-4 text-lg font-semibold text-white bg-soundcloud-orange rounded-full overflow-hidden shadow-lg shadow-soundcloud-orange/50 hover:shadow-xl hover:shadow-soundcloud-orange/70 transition-all duration-300"
            >
              <span className="relative z-10 flex items-center gap-2">
                Connect with SoundCloud
                <Zap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          </Link>

          <p className="text-sm text-gray-400 mt-4">
            No credit card required • Free to use
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid md:grid-cols-3 gap-8 mt-32 max-w-6xl mx-auto"
        >
          <FeatureCard
            icon={<Sparkles className="w-8 h-8" />}
            title="Smart Categorization"
            description="AI-powered suggestions group your tracks by genre, BPM, artist, and mood."
            delay={0.5}
          />
          <FeatureCard
            icon={<Shuffle className="w-8 h-8" />}
            title="Tinder-Style Sorting"
            description="Swipe through your tracks in a fun, gamified interface. Drag and drop into custom playlists."
            delay={0.6}
          />
          <FeatureCard
            icon={<Music className="w-8 h-8" />}
            title="One-Click Sync"
            description="Create and update playlists directly on SoundCloud with a single click."
            delay={0.7}
          />
        </motion.div>

        {/* How it Works */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-32 text-center"
        >
          <h2 className="text-4xl font-bold mb-16">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            <Step number={1} title="Connect" description="Link your SoundCloud account" />
            <Step number={2} title="Categorize" description="Swipe through your liked tracks" />
            <Step number={3} title="Organize" description="Drag & drop to perfect your playlists" />
            <Step number={4} title="Sync" description="Push to SoundCloud instantly" />
          </div>
        </motion.div>
      </div>
    </main>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  delay,
}: {
  icon: React.ReactNode
  title: string
  description: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass rounded-2xl p-8 hover:bg-white/10 transition-all duration-300 card-hover"
    >
      <div className="w-16 h-16 rounded-xl bg-soundcloud-orange/20 flex items-center justify-center mb-6 text-soundcloud-orange">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </motion.div>
  )
}

function Step({
  number,
  title,
  description,
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="relative">
      <div className="w-12 h-12 rounded-full bg-soundcloud-orange text-white font-bold text-xl flex items-center justify-center mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  )
}

