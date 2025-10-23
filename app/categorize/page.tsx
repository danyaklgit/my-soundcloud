'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, CheckCircle, ArrowLeft } from 'lucide-react'
import Navbar from '@/components/Navbar'
import SwipeCard from '@/components/SwipeCard'
import BucketGrid from '@/components/BucketGrid'
import { Track } from '@/lib/soundcloud'
import { Bucket, generateBuckets, findBestBucket } from '@/lib/matching'
import toast from 'react-hot-toast'

export default function CategorizePage() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [buckets, setBuckets] = useState<Bucket[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [categorizedTracks, setCategorizedTracks] = useState<Map<string, Track[]>>(new Map())
  const [skippedCount, setSkippedCount] = useState(0)
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const [animatingBucketId, setAnimatingBucketId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      try {
        // Demo mode for testing without credentials
        const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
        
        if (isDemoMode) {
          // Import demo data
          const { demoTracks } = await import('@/lib/demo-data')
          setTracks(demoTracks)
          
          const generatedBuckets = generateBuckets(demoTracks)
          setBuckets(generatedBuckets)
          
          const trackMap = new Map<string, Track[]>()
          generatedBuckets.forEach(bucket => {
            trackMap.set(bucket.id, [])
          })
          setCategorizedTracks(trackMap)
          setLoading(false)
          return
        }

        // Check auth
        const authRes = await fetch('/api/auth/me')
        const authData = await authRes.json()
        if (!authData.isLoggedIn) {
          router.push('/')
          return
        }

        // Fetch liked tracks
        const likesRes = await fetch('/api/soundcloud/likes')
        if (!likesRes.ok) {
          throw new Error('Failed to fetch tracks')
        }

        const likesData = await likesRes.json()
        const fetchedTracks = likesData.tracks || []
        
        if (fetchedTracks.length === 0) {
          toast.error('No liked tracks found')
          router.push('/dashboard')
          return
        }

        setTracks(fetchedTracks)
        
        // Generate buckets
        const generatedBuckets = generateBuckets(fetchedTracks)
        setBuckets(generatedBuckets)
        
        // Initialize categorized tracks map
        const trackMap = new Map<string, Track[]>()
        generatedBuckets.forEach(bucket => {
          trackMap.set(bucket.id, [])
        })
        setCategorizedTracks(trackMap)
        
      } catch (error) {
        console.error('Load error:', error)
        toast.error('Failed to load tracks')
        router.push('/dashboard')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router])

  const handleSwipe = (direction: 'left' | 'right', bucketId?: string) => {
    const track = tracks[currentIndex]
    
    if (direction === 'right' && track) {
      // Find best matching bucket
      const targetBucket = bucketId 
        ? buckets.find(b => b.id === bucketId) || findBestBucket(track, buckets)
        : findBestBucket(track, buckets)
      
      // Animate the selected bucket
      setAnimatingBucketId(targetBucket.id)
      
      // Add track to bucket
      setCategorizedTracks(prev => {
        const newMap = new Map(prev)
        const bucketTracks = newMap.get(targetBucket.id) || []
        newMap.set(targetBucket.id, [...bucketTracks, track])
        return newMap
      })
      
      toast.success(`Added to ${targetBucket.name}`)
      
      // Wait for animation before moving to next track
      setTimeout(() => {
        setAnimatingBucketId(null)
        if (currentIndex < tracks.length - 1) {
          setCurrentIndex(prev => prev + 1)
        } else {
          // All done!
          handleComplete()
        }
      }, 400)
    } else if (direction === 'left') {
      // Track was skipped
      setSkippedCount(prev => prev + 1)
      // Move to next track immediately for skips
      if (currentIndex < tracks.length - 1) {
        setCurrentIndex(prev => prev + 1)
      } else {
        // All done!
        handleComplete()
      }
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handleSwipe('left')
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleSwipe('right')
      } else if (e.key >= '1' && e.key <= '9') {
        // Quick bucket selection with number keys (1-8)
        e.preventDefault()
        const bucketIndex = parseInt(e.key) - 1
        if (bucketIndex < buckets.length && bucketIndex < 8) {
          const selectedBucket = buckets[bucketIndex]
          handleSwipe('right', selectedBucket.id)
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [currentIndex, tracks, buckets, categorizedTracks])

  const handleBucketSelect = (bucketId: string) => {
    handleSwipe('right', bucketId)
  }

  const handleBucketReorder = (newBuckets: Bucket[]) => {
    setBuckets(newBuckets)
    toast.success('Playlists reordered')
  }

  const handleCreatePlaylist = () => {
    if (!newPlaylistName.trim()) {
      toast.error('Please enter a playlist name')
      return
    }

    const track = tracks[currentIndex]
    if (!track) return

    // Generate a random color for the new playlist
    const colors = [
      '#ff5500', '#ff6b35', '#f7931e', '#fbb034', '#f9c74f',
      '#90be6d', '#43aa8b', '#4d908e', '#577590', '#277da1',
      '#f72585', '#b5179e', '#7209b7', '#560bad', '#480ca8',
    ]
    const randomColor = colors[Math.floor(Math.random() * colors.length)]

    // Create new bucket
    const newBucket: Bucket = {
      id: `custom-${Date.now()}`,
      name: newPlaylistName.trim(),
      description: '1 track',
      tracks: [],
      color: randomColor,
      criteria: {},
    }

    // Add bucket to list
    setBuckets(prev => [newBucket, ...prev])

    // Initialize tracks map for new bucket
    setCategorizedTracks(prev => {
      const newMap = new Map(prev)
      newMap.set(newBucket.id, [track])
      return newMap
    })

    // Show success message
    toast.success(`Created "${newPlaylistName}" and added track!`)

    // Reset form
    setNewPlaylistName('')
    setIsCreatingPlaylist(false)

    // Move to next track
    if (currentIndex < tracks.length - 1) {
      setCurrentIndex(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = () => {
    // Store categorized tracks in localStorage for the playlists page
    const playlistsData: any = {}
    categorizedTracks.forEach((tracks, bucketId) => {
      if (tracks.length > 0) {
        const bucket = buckets.find(b => b.id === bucketId)
        if (bucket) {
          playlistsData[bucketId] = {
            bucket,
            tracks,
          }
        }
      }
    })
    
    localStorage.setItem('categorizedPlaylists', JSON.stringify(playlistsData))
    toast.success('Categorization complete! 🎉')
    router.push('/playlists')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-soundcloud-orange mx-auto mb-4" />
          <p className="text-gray-400">Loading your tracks...</p>
        </div>
      </div>
    )
  }

  const currentTrack = tracks[currentIndex]
  const progress = ((currentIndex + 1) / tracks.length) * 100
  const suggestedBucket = currentTrack ? findBestBucket(currentTrack, buckets) : null

  if (currentIndex >= tracks.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navbar />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">All Done! 🎉</h2>
          <p className="text-xl text-gray-400 mb-8">
            You've categorized all {tracks.length} tracks
          </p>
          <button
            onClick={handleComplete}
            className="px-8 py-3 bg-soundcloud-orange rounded-full font-semibold hover:bg-orange-600 transition-colors"
          >
            View Playlists
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24">
        {/* Header */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
            
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700">←</kbd>
                <span>Skip</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700">→</kbd>
                <span>Add</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700">1-8</kbd>
                <span>Quick Add</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Track {currentIndex + 1} of {tracks.length}</span>
              <span className="text-soundcloud-orange font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-soundcloud-orange to-orange-600"
              />
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
          {/* Swipe Card Area */}
          <div className="relative h-[600px]">
            <AnimatePresence>
              {currentTrack && suggestedBucket && (
                <SwipeCard
                  key={currentTrack.id}
                  track={currentTrack}
                  onSwipe={handleSwipe}
                  buckets={buckets}
                  suggestedBucket={suggestedBucket}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Buckets Selection */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Quick Add to Playlist</h2>
              <button
                onClick={() => setIsCreatingPlaylist(true)}
                className="text-sm px-3 py-1.5 bg-soundcloud-orange/20 hover:bg-soundcloud-orange/30 text-soundcloud-orange rounded-lg transition-colors flex items-center gap-1"
              >
                <span className="text-lg leading-none">+</span>
                <span>New</span>
              </button>
            </div>

            {/* Create New Playlist Form */}
            {isCreatingPlaylist && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 glass rounded-xl p-4"
              >
                <p className="text-sm text-gray-400 mb-3">Create a new playlist for this track</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreatePlaylist()
                      if (e.key === 'Escape') {
                        setIsCreatingPlaylist(false)
                        setNewPlaylistName('')
                      }
                    }}
                    placeholder="Playlist name..."
                    className="flex-1 bg-black/30 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-soundcloud-orange"
                    autoFocus
                  />
                  <button
                    onClick={handleCreatePlaylist}
                    className="px-4 py-2 bg-soundcloud-orange hover:bg-orange-600 rounded-lg text-sm font-semibold transition-colors"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setIsCreatingPlaylist(false)
                      setNewPlaylistName('')
                    }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}

              <BucketGrid
                buckets={buckets}
                onBucketSelect={handleBucketSelect}
                onReorder={handleBucketReorder}
                suggestedBucketId={suggestedBucket?.id}
                animatingBucketId={animatingBucketId}
              />
            
            <p className="text-xs text-gray-500 mt-4 text-center">
              💡 Tip: Drag playlists to reorder them. Shortcuts (1-8) update automatically!
            </p>

            {/* Stats - Only show if user has categorized at least one track */}
            {(Array.from(categorizedTracks.values()).some(tracks => tracks.length > 0) || skippedCount > 0) && (
              <div className="mt-8 glass rounded-xl p-6">
                <h3 className="font-semibold mb-4">Categorization Progress</h3>
                <div className="space-y-2">
                  {buckets.map(bucket => {
                    const count = categorizedTracks.get(bucket.id)?.length || 0
                    if (count === 0) return null
                    return (
                      <div key={bucket.id} className="flex justify-between text-sm">
                        <span className="text-gray-400">{bucket.name}</span>
                        <span className="font-semibold" style={{ color: bucket.color }}>
                          {count} tracks
                        </span>
                      </div>
                    )
                  })}
                  {skippedCount > 0 && (
                    <div className="flex justify-between text-sm pt-2 border-t border-white/10">
                      <span className="text-gray-400">Skipped</span>
                      <span className="font-semibold text-gray-500">
                        {skippedCount} tracks
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

