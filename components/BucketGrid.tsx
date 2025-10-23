'use client'

import { motion } from 'framer-motion'
import { Bucket } from '@/lib/matching'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'

interface BucketGridProps {
  buckets: Bucket[]
  onBucketSelect: (bucketId: string) => void
  onReorder?: (buckets: Bucket[]) => void
  suggestedBucketId?: string
  animatingBucketId?: string | null
}

function SortableBucketCard({ 
  bucket, 
  index, 
  isSuggested,
  isAnimating,
  onSelect 
}: { 
  bucket: Bucket
  index: number
  isSuggested: boolean
  isAnimating: boolean
  onSelect: (bucketId: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bucket.id })

  const cardStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    borderLeft: `4px solid ${bucket.color}`,
    ...(isSuggested ? {
      ringColor: bucket.color,
      boxShadow: `0 0 20px ${bucket.color}40`,
    } : {})
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={cardStyle}
      {...attributes}
      {...listeners}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: isDragging ? 0.3 : 1, 
        scale: isAnimating ? 1.15 : (isDragging ? 1.05 : (isSuggested ? 1.02 : 1)),
        rotate: isAnimating ? [0, -5, 5, -5, 5, 0] : 0,
      }}
      transition={{ 
        delay: index * 0.05,
        duration: isAnimating ? 0.4 : 0.2,
        type: 'spring',
        stiffness: isAnimating ? 300 : 200,
      }}
      whileHover={{ scale: isDragging ? 1.05 : 1.03 }}
      className={`glass rounded-xl p-4 text-left hover:bg-white/10 transition-all relative ${
        isDragging ? 'cursor-grabbing shadow-2xl ring-4 z-50' : 'cursor-grab'
      } ${isSuggested ? 'ring-2 shadow-lg' : ''} ${isAnimating ? 'ring-4 shadow-2xl z-40' : ''}`}
      onClick={(e) => {
        if (!isDragging) {
          onSelect(bucket.id)
        }
      }}
    >
      {/* Suggested badge */}
      {isSuggested && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 pointer-events-none">
          <div 
            className="text-xs px-2 py-0.5 rounded-full text-white font-normal whitespace-nowrap"
            style={{ backgroundColor: bucket.color }}
          >
            ⭐ Suggested
          </div>
        </div>
      )}
      
      {/* Keyboard shortcut indicator */}
      <div className="absolute top-2 right-2 pointer-events-none">
        <kbd className={`text-xs px-1.5 py-0.5 rounded border ${
          isSuggested 
            ? 'bg-gray-700 border-gray-600 text-white font-semibold' 
            : 'bg-gray-800 border-gray-700 text-gray-400'
        }`}>
          {index + 1}
        </kbd>
      </div>
      
      <div
        className="w-3 h-3 rounded-full mb-2 mt-1 pointer-events-none"
        style={{ backgroundColor: bucket.color }}
      />
      <h3 className="font-semibold text-sm mb-1 line-clamp-1 pr-6 pointer-events-none">{bucket.name}</h3>
      <p className="text-xs text-gray-400 pointer-events-none">{bucket.description}</p>
    </motion.div>
  )
}

export default function BucketGrid({ buckets, onBucketSelect, onReorder, suggestedBucketId, animatingBucketId }: BucketGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id && onReorder) {
      const oldIndex = buckets.findIndex(b => b.id === active.id)
      const newIndex = buckets.findIndex(b => b.id === over.id)
      
      const newBuckets = [...buckets]
      const [removed] = newBuckets.splice(oldIndex, 1)
      newBuckets.splice(newIndex, 0, removed)
      
      onReorder(newBuckets)
    }

    setActiveId(null)
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  const visibleBuckets = buckets.slice(0, 8)
  const activeBucket = activeId ? buckets.find(b => b.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={visibleBuckets.map(b => b.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 group">
          {visibleBuckets.map((bucket, index) => {
            const isSuggested = bucket.id === suggestedBucketId
            const isAnimating = bucket.id === animatingBucketId
            return (
              <SortableBucketCard
                key={bucket.id}
                bucket={bucket}
                index={index}
                isSuggested={isSuggested}
                isAnimating={isAnimating}
                onSelect={onBucketSelect}
              />
            )
          })}
        </div>
      </SortableContext>

      {/* Drag Overlay - Shows the dragged item */}
      <DragOverlay adjustScale={true}>
        {activeBucket ? (
          <div
            className="glass rounded-xl p-4 text-left shadow-2xl ring-4 ring-white/20 cursor-grabbing transform rotate-3 scale-105"
            style={{
              borderLeft: `4px solid ${activeBucket.color}`,
            }}
          >
            <div
              className="w-3 h-3 rounded-full mb-2 mt-1"
              style={{ backgroundColor: activeBucket.color }}
            />
            <h3 className="font-semibold text-sm mb-1 line-clamp-1 pr-6">{activeBucket.name}</h3>
            <p className="text-xs text-gray-400">{activeBucket.description}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

