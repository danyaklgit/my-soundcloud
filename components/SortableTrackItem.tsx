'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X, Music2 } from 'lucide-react'
import { Track } from '@/lib/soundcloud'

interface SortableTrackItemProps {
  track: Track
  index: number
  onRemove: (trackId: number) => void
  color: string
}

export default function SortableTrackItem({
  track,
  index,
  onRemove,
  color,
}: SortableTrackItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: track.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    borderLeft: `4px solid ${color}`,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`glass flex items-center rounded-lg p-3 pr-16 hover:bg-white/10 transition-all group relative ${
        isDragging ? 'cursor-grabbing shadow-2xl ring-4 ring-white/20 z-50 opacity-30 scale-105' : 'cursor-grab'
      }`}
    >
      <div className="flex items-center gap-3 pointer-events-none">
        {/* Index */}
        <div className="w-6 text-sm text-gray-500 font-mono">
          {index + 1}
        </div>

        {/* Artwork */}
        {track.artwork_url ? (
          <img
            src={track.artwork_url}
            alt={track.title}
            className="w-12 h-12 rounded object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded bg-gray-800 flex items-center justify-center">
            <Music2 className="w-6 h-6 text-gray-600" />
          </div>
        )}

        {/* Track Info */}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{track.title}</div>
          <div className="text-sm text-gray-400 truncate">{track.user.username}</div>
        </div>

        {/* Metadata */}
        <div className="hidden md:flex items-center gap-2 text-xs">
          {track.genre && (
            <span className="px-2 py-1 rounded bg-white/10 text-gray-400">
              {track.genre}
            </span>
          )}
          {track.bpm && (
            <span className="px-2 py-1 rounded bg-white/10 text-gray-400">
              {track.bpm} BPM
            </span>
          )}
        </div>
      </div>

      {/* Remove Button - pointer-events-auto to allow clicking */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onRemove(track.id)
        }}
        className="absolute top-1/2 right-3 -translate-y-1/2 pointer-events-auto opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all p-2 hover:bg-red-500/20 rounded"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  )
}

