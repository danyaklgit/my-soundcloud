import { Track } from './soundcloud'

export interface Bucket {
  id: string
  name: string
  description: string
  tracks: Track[]
  color: string
  criteria: {
    genres?: string[]
    bpmRange?: [number, number]
    tags?: string[]
    artistIds?: number[]
  }
}

/**
 * Parse tag list from SoundCloud (space-separated with quotes)
 */
function parseTags(tagList: string): string[] {
  if (!tagList) return []
  
  const tags: string[] = []
  const regex = /"([^"]+)"|(\S+)/g
  let match
  
  while ((match = regex.exec(tagList)) !== null) {
    tags.push(match[1] || match[2])
  }
  
  return tags
}

/**
 * Get BPM range bucket name
 */
function getBPMRangeName(bpm: number): string {
  if (bpm < 90) return '< 90'
  if (bpm < 110) return '90-110'
  if (bpm < 130) return '110-130'
  if (bpm < 150) return '130-150'
  if (bpm < 170) return '150-170'
  return '170+'
}

/**
 * Get BPM range tuple
 */
function getBPMRange(bpm: number): [number, number] {
  if (bpm < 90) return [0, 90]
  if (bpm < 110) return [90, 110]
  if (bpm < 130) return [110, 130]
  if (bpm < 150) return [130, 150]
  if (bpm < 170) return [150, 170]
  return [170, 999]
}

/**
 * Generate color for bucket based on criteria
 */
function generateBucketColor(index: number): string {
  const colors = [
    '#ff5500', '#ff6b35', '#f7931e', '#fbb034', '#f9c74f',
    '#90be6d', '#43aa8b', '#4d908e', '#577590', '#277da1',
    '#f72585', '#b5179e', '#7209b7', '#560bad', '#480ca8',
  ]
  return colors[index % colors.length]
}

/**
 * Analyze tracks and create suggested buckets
 */
export function generateBuckets(tracks: Track[]): Bucket[] {
  const buckets: Bucket[] = []
  
  // 1. Group by Genre
  const genreMap = new Map<string, Track[]>()
  tracks.forEach(track => {
    const genre = track.genre?.trim() || 'Unknown'
    if (!genreMap.has(genre)) {
      genreMap.set(genre, [])
    }
    genreMap.get(genre)!.push(track)
  })

  // Create genre buckets (only if > 5 tracks)
  let colorIndex = 0
  genreMap.forEach((genreTracks, genre) => {
    if (genreTracks.length >= 5) {
      buckets.push({
        id: `genre-${genre.toLowerCase().replace(/\s+/g, '-')}`,
        name: genre,
        description: `${genreTracks.length} tracks`,
        tracks: [],
        color: generateBucketColor(colorIndex++),
        criteria: { genres: [genre] },
      })
    }
  })

  // 2. Group by BPM (for tracks with BPM data)
  const tracksWithBPM = tracks.filter(t => t.bpm && t.bpm > 0)
  const bpmMap = new Map<string, Track[]>()
  
  tracksWithBPM.forEach(track => {
    const bpmRange = getBPMRangeName(track.bpm!)
    if (!bpmMap.has(bpmRange)) {
      bpmMap.set(bpmRange, [])
    }
    bpmMap.get(bpmRange)!.push(track)
  })

  bpmMap.forEach((bpmTracks, rangeName) => {
    if (bpmTracks.length >= 5) {
      const sampleBpm = bpmTracks[0].bpm!
      const range = getBPMRange(sampleBpm)
      buckets.push({
        id: `bpm-${rangeName.replace(/\s+/g, '-')}`,
        name: `${rangeName} BPM`,
        description: `${bpmTracks.length} tracks`,
        tracks: [],
        color: generateBucketColor(colorIndex++),
        criteria: { bpmRange: range },
      })
    }
  })

  // 3. Group by Artist (artists with 5+ tracks)
  const artistMap = new Map<number, { name: string; tracks: Track[] }>()
  tracks.forEach(track => {
    const artistId = track.user.id
    if (!artistMap.has(artistId)) {
      artistMap.set(artistId, {
        name: track.user.username,
        tracks: [],
      })
    }
    artistMap.get(artistId)!.tracks.push(track)
  })

  artistMap.forEach((artistData, artistId) => {
    if (artistData.tracks.length >= 5) {
      buckets.push({
        id: `artist-${artistId}`,
        name: artistData.name,
        description: `${artistData.tracks.length} tracks by this artist`,
        tracks: [],
        color: generateBucketColor(colorIndex++),
        criteria: { artistIds: [artistId] },
      })
    }
  })

  // 4. Common tags analysis
  const tagCounts = new Map<string, Track[]>()
  tracks.forEach(track => {
    const tags = parseTags(track.tag_list)
    tags.forEach(tag => {
      const normalizedTag = tag.toLowerCase().trim()
      if (normalizedTag.length > 2) {
        if (!tagCounts.has(normalizedTag)) {
          tagCounts.set(normalizedTag, [])
        }
        tagCounts.get(normalizedTag)!.push(track)
      }
    })
  })

  // Create tag-based buckets (only popular tags with 10+ tracks)
  const popularTags = Array.from(tagCounts.entries())
    .filter(([_, tracks]) => tracks.length >= 10)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 5) // Top 5 tags

  popularTags.forEach(([tag, tagTracks]) => {
    buckets.push({
      id: `tag-${tag.replace(/\s+/g, '-')}`,
      name: `#${tag}`,
      description: `${tagTracks.length} tracks`,
      tracks: [],
      color: generateBucketColor(colorIndex++),
      criteria: { tags: [tag] },
    })
  })

  // Always add an "Other" bucket
  buckets.push({
    id: 'other',
    name: 'Other',
    description: 'Uncategorized tracks',
    tracks: [],
    color: '#666666',
    criteria: {},
  })

  return buckets
}

/**
 * Check if a track matches bucket criteria
 */
export function trackMatchesBucket(track: Track, bucket: Bucket): boolean {
  const { criteria } = bucket
  
  // "Other" bucket matches everything
  if (bucket.id === 'other') return true

  // Check genre
  if (criteria.genres && criteria.genres.length > 0) {
    const trackGenre = track.genre?.trim() || 'Unknown'
    if (criteria.genres.includes(trackGenre)) return true
  }

  // Check BPM range
  if (criteria.bpmRange && track.bpm) {
    const [min, max] = criteria.bpmRange
    if (track.bpm >= min && track.bpm < max) return true
  }

  // Check artist
  if (criteria.artistIds && criteria.artistIds.includes(track.user.id)) {
    return true
  }

  // Check tags
  if (criteria.tags && criteria.tags.length > 0) {
    const trackTags = parseTags(track.tag_list).map(t => t.toLowerCase())
    if (criteria.tags.some(tag => trackTags.includes(tag.toLowerCase()))) {
      return true
    }
  }

  return false
}

/**
 * Find the best matching bucket for a track
 */
export function findBestBucket(track: Track, buckets: Bucket[]): Bucket {
  for (const bucket of buckets) {
    if (bucket.id !== 'other' && trackMatchesBucket(track, bucket)) {
      return bucket
    }
  }
  
  // Return "Other" bucket as fallback
  return buckets.find(b => b.id === 'other') || buckets[0]
}

