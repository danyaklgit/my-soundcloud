'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react'
import Navbar from '@/components/Navbar'
import PlaylistCard from '@/components/PlaylistCard'
import { Bucket } from '@/lib/matching'
import { Track } from '@/lib/soundcloud'
import toast from 'react-hot-toast'

interface PlaylistData {
  bucket: Bucket
  tracks: Track[]
}

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Map<string, PlaylistData>>(new Map())
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadPlaylists = async () => {
      try {
        // Demo mode for testing without credentials
        const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
        
        if (!isDemoMode) {
          // Check auth in non-demo mode
          const authRes = await fetch('/api/auth/me')
          const authData = await authRes.json()
          if (!authData.isLoggedIn) {
            router.push('/')
            return
          }
        }

        // Load from localStorage
        const stored = localStorage.getItem('categorizedPlaylists')
        if (stored) {
          const data = JSON.parse(stored)
          const playlistMap = new Map<string, PlaylistData>()
          
          Object.entries(data).forEach(([bucketId, playlistData]: [string, any]) => {
            playlistMap.set(bucketId, playlistData)
          })
          
          setPlaylists(playlistMap)
        } else {
          toast('No playlists found. Start by categorizing your tracks!', {
            icon: '💡',
          })
        }
      } catch (error) {
        console.error('Load error:', error)
        toast.error('Failed to load playlists')
      } finally {
        setLoading(false)
      }
    }

    loadPlaylists()
  }, [router])

  const handleUpdateTracks = (bucketId: string, tracks: Track[]) => {
    setPlaylists(prev => {
      const newMap = new Map(prev)
      const playlist = newMap.get(bucketId)
      if (playlist) {
        newMap.set(bucketId, { ...playlist, tracks })
        // Save to localStorage
        saveToLocalStorage(newMap)
      }
      return newMap
    })
  }

  const handleUpdateMetadata = (bucketId: string, name: string, description: string) => {
    setPlaylists(prev => {
      const newMap = new Map(prev)
      const playlist = newMap.get(bucketId)
      if (playlist) {
        const updatedBucket = { ...playlist.bucket, name, description }
        newMap.set(bucketId, { ...playlist, bucket: updatedBucket })
        // Save to localStorage
        saveToLocalStorage(newMap)
        toast.success('Playlist updated')
      }
      return newMap
    })
  }

  const handleSync = async (bucketId: string) => {
    const playlist = playlists.get(bucketId)
    if (!playlist || playlist.tracks.length === 0) {
      toast.error('No tracks to sync')
      return
    }

    try {
      const response = await fetch('/api/soundcloud/playlists/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: playlist.bucket.name,
          description: playlist.bucket.description,
          tracks: playlist.tracks.map(t => t.id),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create playlist')
      }

      const data = await response.json()
      toast.success(
        <div>
          <p className="font-semibold">Playlist created on SoundCloud!</p>
          <a
            href={data.playlist.permalink_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-soundcloud-orange hover:underline text-sm"
          >
            View on SoundCloud →
          </a>
        </div>,
        { duration: 5000 }
      )
    } catch (error) {
      console.error('Sync error:', error)
      toast.error('Failed to sync playlist')
    }
  }

  const saveToLocalStorage = (playlistMap: Map<string, PlaylistData>) => {
    const data: any = {}
    playlistMap.forEach((playlist, bucketId) => {
      data[bucketId] = playlist
    })
    localStorage.setItem('categorizedPlaylists', JSON.stringify(data))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-soundcloud-orange mx-auto mb-4" />
          <p className="text-gray-400">Loading playlists...</p>
        </div>
      </div>
    )
  }

  const playlistArray = Array.from(playlists.values()).filter(p => p.tracks.length > 0)

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                  <Sparkles className="w-8 h-8 text-soundcloud-orange" />
                  Your New Smart Playlists
                </h1>
                <p className="text-gray-400 pl-12">
                  Drag tracks to reorder, edit details, and sync to SoundCloud
                </p>
              </div>

              <button
                onClick={() => router.push('/categorize')}
                className="px-6 py-3 bg-soundcloud-orange hover:bg-orange-600 rounded-full font-semibold transition-colors"
              >
                Categorize More Tracks
              </button>
            </div>
          </div>

          {/* Playlists Grid */}
          {playlistArray.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <Sparkles className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-4">No playlists yet</h2>
              <p className="text-gray-400 mb-8">
                Start categorizing your tracks to create smart playlists
              </p>
              <button
                onClick={() => router.push('/categorize')}
                className="px-8 py-3 bg-soundcloud-orange hover:bg-orange-600 rounded-full font-semibold transition-colors"
              >
                Start Categorizing
              </button>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {playlistArray.map((playlist, index) => (
                <motion.div
                  key={playlist.bucket.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <PlaylistCard
                    bucket={playlist.bucket}
                    tracks={playlist.tracks}
                    onUpdateTracks={handleUpdateTracks}
                    onUpdateMetadata={handleUpdateMetadata}
                    onSync={handleSync}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

