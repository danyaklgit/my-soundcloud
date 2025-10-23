'use client'

import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { Track } from '@/lib/soundcloud'
import { Music2, Clock, Activity } from 'lucide-react'

interface SwipeCardProps {
  track: Track
  onSwipe: (direction: 'left' | 'right', bucketId?: string) => void
  buckets: Array<{ id: string; name: string; color: string }>
  suggestedBucket?: { id: string; name: string; color: string }
  style?: React.CSSProperties
}

export default function SwipeCard({ track, onSwipe, buckets, suggestedBucket, style }: SwipeCardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-30, 30])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5])

  const handleDragEnd = (event: any, info: PanInfo) => {
    const threshold = 150

    if (Math.abs(info.offset.x) > threshold) {
      const direction = info.offset.x > 0 ? 'right' : 'left'
      onSwipe(direction)
    }
  }

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  return (
    <motion.div
      style={{
        x,
        rotate,
        opacity,
        ...style,
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      className="absolute w-full h-full cursor-grab active:cursor-grabbing"
    >
      <div className="relative w-full h-full glass rounded-3xl overflow-hidden shadow-2xl">
        {/* Artwork Background */}
        <div className="absolute inset-0">
          {track.artwork_url ? (
            <img
              src={track.artwork_url.replace('-large', '-t500x500')}
              alt={track.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-soundcloud-orange/20 to-purple-500/20 flex items-center justify-center">
              <Music2 className="w-32 h-32 text-white/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col justify-end p-8">
          {/* Track Info */}
          <div className="space-y-4">
            <h2 className="text-3xl font-bold line-clamp-2">{track.title}</h2>
            <p className="text-xl text-gray-300">{track.user.username}</p>

            {/* Metadata */}
            <div className="flex flex-wrap gap-4 text-sm">
              {track.genre && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-soundcloud-orange/20 text-soundcloud-orange">
                  <Music2 className="w-4 h-4" />
                  {track.genre}
                </div>
              )}
              {track.bpm && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-400">
                  <Activity className="w-4 h-4" />
                  {track.bpm} BPM
                </div>
              )}
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-400">
                <Clock className="w-4 h-4" />
                {formatDuration(track.duration)}
              </div>
            </div>

            {/* Tags */}
            {track.tag_list && (
              <div className="flex flex-wrap gap-2">
                {track.tag_list
                  .split(' ')
                  .filter(tag => tag.length > 0)
                  .slice(0, 5)
                  .map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-300"
                    >
                      {tag.replace(/"/g, '')}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {/* Suggested Playlist */}
          {suggestedBucket && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: suggestedBucket.color }}
                  />
                  <span className="text-sm font-medium" style={{ color: suggestedBucket.color }}>
                    {suggestedBucket.name}
                  </span>
                </div>
                <span className="text-sm text-gray-400">← Suggested</span>
              </div>
              <p className="text-xs text-gray-500 text-center">
                👈 Skip • 👉 Add to {suggestedBucket.name} • Or press 1-8 for other playlists
              </p>
            </div>
          )}
        </div>

        {/* Swipe Indicators */}
        <motion.div
          style={{ 
            opacity: useTransform(x, [0, 100], [0, 1]),
            ...(suggestedBucket ? { backgroundColor: suggestedBucket.color } : {})
          }}
          className="absolute top-8 right-8 px-6 py-3 rounded-full text-white font-bold text-xl rotate-12 shadow-lg bg-green-500"
        >
          {suggestedBucket ? suggestedBucket.name.toUpperCase() : 'SAVE'}
        </motion.div>
        <motion.div
          style={{ opacity: useTransform(x, [-100, 0], [1, 0]) }}
          className="absolute top-8 left-8 px-6 py-3 rounded-full bg-red-500 text-white font-bold text-xl -rotate-12 shadow-lg"
        >
          SKIP
        </motion.div>
      </div>
    </motion.div>
  )
}

