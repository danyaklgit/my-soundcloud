'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Music2, Edit2, Check, X, Upload, Loader2 } from 'lucide-react'
import { Bucket } from '@/lib/matching'
import { Track } from '@/lib/soundcloud'
import SortableTrackList from './SortableTrackList'

interface PlaylistCardProps {
  bucket: Bucket
  tracks: Track[]
  onUpdateTracks: (bucketId: string, tracks: Track[]) => void
  onUpdateMetadata: (bucketId: string, name: string, description: string) => void
  onSync: (bucketId: string) => Promise<void>
}

export default function PlaylistCard({
  bucket,
  tracks,
  onUpdateTracks,
  onUpdateMetadata,
  onSync,
}: PlaylistCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [name, setName] = useState(bucket.name)
  const [description, setDescription] = useState(bucket.description)

  const handleSave = () => {
    onUpdateMetadata(bucket.id, name, description)
    setIsEditing(false)
  }

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      await onSync(bucket.id)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleReorder = (newTracks: Track[]) => {
    onUpdateTracks(bucket.id, newTracks)
  }

  const handleRemove = (trackId: number) => {
    const newTracks = tracks.filter(t => t.id !== trackId)
    onUpdateTracks(bucket.id, newTracks)
  }

  return (
    <motion.div
      layout
      className="glass rounded-2xl overflow-hidden"
      style={{ borderLeft: `4px solid ${bucket.color}` }}
    >
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/30 border border-white/20 rounded-lg px-3 py-2 text-lg font-semibold focus:outline-none focus:border-soundcloud-orange"
                />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description..."
                  className="w-full bg-black/30 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-soundcloud-orange resize-none"
                  rows={2}
                />
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-bold mb-1">{bucket.name}</h3>
                <p className="text-sm text-gray-400">{bucket.description}</p>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="p-2 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors"
                >
                  <Check className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false)
                    setName(bucket.name)
                    setDescription(bucket.description)
                  }}
                  className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          {/* <div className="flex items-center gap-2 text-sm text-gray-400">
            <Music2 className="w-4 h-4" />
            <span>{tracks.length} tracks</span>
          </div> */}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex font-mono items-center gap-1 text-gray-400 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
          >
            <Music2 className="w-4 h-4" />
            {isExpanded ? 'Hide tracks' : `Show tracks`}
            <span className="px-1 font-mono">({tracks.length})</span>
          </button>
          <div className="flex items-center gap-2">

            {tracks.length > 0 && (
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="px-4 py-2 bg-soundcloud-orange hover:bg-orange-600 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSyncing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Sync to SoundCloud
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Track List */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/10"
          >
            <div className="p-6">
              {tracks.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Music2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No tracks in this playlist yet</p>
                </div>
              ) : (
                <SortableTrackList
                  tracks={tracks}
                  onReorder={handleReorder}
                  onRemove={handleRemove}
                  color={bucket.color}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

