'use client'

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  CollisionDetection,
  rectIntersection
} from '@dnd-kit/core'
import { snapCenterToCursor } from '@dnd-kit/modifiers';

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { useState } from 'react'
import { Music2 } from 'lucide-react'
import SortableTrackItem from './SortableTrackItem'
import { Track } from '@/lib/soundcloud'

interface SortableTrackListProps {
  tracks: Track[]
  onReorder: (tracks: Track[]) => void
  onRemove: (trackId: number) => void
  color: string
}

export default function SortableTrackList({
  tracks,
  onReorder,
  onRemove,
  color,
}: SortableTrackListProps) {
  const [activeId, setActiveId] = useState<number | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = tracks.findIndex(t => t.id === active.id)
      const newIndex = tracks.findIndex(t => t.id === over.id)
      const newTracks = arrayMove(tracks, oldIndex, newIndex)
      onReorder(newTracks)
    }

    setActiveId(null)
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const activeTrack = tracks.find(t => t.id === activeId)

  const fixCursorSnapOffset: CollisionDetection = (args) => {
    // Bail out if keyboard activated
    if (!args.pointerCoordinates) {
      return rectIntersection(args);
    }
    const { x, y } = args.pointerCoordinates;
    const { width, height } = args.collisionRect;
    const updated = {
      ...args,
      // The collision rectangle is broken when using snapCenterToCursor. Reset
      // the collision rectangle based on pointer location and overlay size.
      collisionRect: {
        width,
        height,
        bottom: y + height / 2,
        left: x - width / 2,
        right: x + width / 2,
        top: y - height / 2,
      },
    };
    return rectIntersection(updated);
  };

  return (
    <DndContext
      sensors={sensors}
      // collisionDetection={closestCorners}
      collisionDetection={fixCursorSnapOffset}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={tracks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 flex flex-col gap-2">
          {tracks.map((track, index) => (
            // <div key={track.id} className='block w-2/3'>
              <SortableTrackItem
                key={track.id}
                track={track}
                index={index}
                onRemove={onRemove}
                color={color}
              />
            // </div>
          ))}
        </div>
      </SortableContext>

      {/* Drag Overlay - Shows the dragged track with enhanced visuals */}
      <DragOverlay adjustScale={true} modifiers={[snapCenterToCursor]}>
        {activeTrack && (
          <div
            className="flex glass rounded-lg p-3 pr-16 pl-12 shadow-2xl ring-4 ring-white/100 cursor-grabbing opacity-35"
            style={{
              borderLeft: `4px solid ${color}`,
              width: 'auto',
              minWidth: '300px',
            }}
          >
            <div className="flex items-center gap-3">
              {/* Artwork */}
              {activeTrack.artwork_url ? (
                <img
                  src={activeTrack.artwork_url}
                  alt={activeTrack.title}
                  className="w-12 h-12 rounded object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded bg-gray-800 flex items-center justify-center">
                  <Music2 className="w-6 h-6 text-gray-600" />
                </div>
              )}

              {/* Track Info */}
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{activeTrack.title}</div>
                <div className="text-sm text-gray-400 truncate">{activeTrack.user.username}</div>
              </div>

              {/* Metadata */}
              <div className="hidden md:flex items-center gap-2 text-xs">
                {activeTrack.genre && (
                  <span className="px-2 py-1 rounded bg-white/10 text-gray-400">
                    {activeTrack.genre}
                  </span>
                )}
                {activeTrack.bpm && (
                  <span className="px-2 py-1 rounded bg-white/10 text-gray-400">
                    {activeTrack.bpm} BPM
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

