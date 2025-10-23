/**
 * SoundCloud API client utilities
 */

const SOUNDCLOUD_API_BASE = 'https://api.soundcloud.com'

export interface Track {
  id: number
  title: string
  duration: number
  permalink_url: string
  artwork_url: string | null
  genre: string
  tag_list: string
  bpm: number | null
  user: {
    id: number
    username: string
    permalink_url: string
  }
  created_at: string
}

export interface Playlist {
  id: number
  title: string
  description: string | null
  permalink_url: string
  artwork_url: string | null
  track_count: number
  tracks: Track[]
  created_at: string
}

export interface PaginatedResponse<T> {
  collection: T[]
  next_href: string | null
}

export class SoundCloudAPI {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  private async fetch(endpoint: string, options: RequestInit = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${SOUNDCLOUD_API_BASE}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `OAuth ${this.accessToken}`,
        'Accept': 'application/json; charset=utf-8',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }))
      throw new Error(error.message || `SoundCloud API error: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Get current user info
   */
  async getMe() {
    return this.fetch('/me')
  }

  /**
   * Get all liked tracks with pagination
   */
  async getLikedTracks(limit = 200): Promise<Track[]> {
    const tracks: Track[] = []
    let nextHref: string | null = `/me/likes/tracks?limit=${limit}&linked_partitioning=true`

    while (nextHref) {
      const response: PaginatedResponse<Track> = await this.fetch(nextHref)
      tracks.push(...response.collection)
      nextHref = response.next_href
    }

    return tracks
  }

  /**
   * Get user's playlists
   */
  async getPlaylists(): Promise<Playlist[]> {
    const response: PaginatedResponse<Playlist> = await this.fetch(
      '/me/playlists?limit=200&linked_partitioning=true'
    )
    return response.collection
  }

  /**
   * Create a new playlist
   */
  async createPlaylist(title: string, description?: string, tracks?: number[]) {
    const playlist = {
      playlist: {
        title,
        description: description || '',
        sharing: 'public',
        tracks: tracks?.map(id => ({ id })) || [],
      },
    }

    return this.fetch('/playlists', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(playlist),
    })
  }

  /**
   * Update an existing playlist
   */
  async updatePlaylist(playlistId: number, data: {
    title?: string
    description?: string
    tracks?: number[]
  }) {
    const playlist: any = {
      playlist: {},
    }

    if (data.title) playlist.playlist.title = data.title
    if (data.description !== undefined) playlist.playlist.description = data.description
    if (data.tracks) {
      playlist.playlist.tracks = data.tracks.map(id => ({ id }))
    }

    return this.fetch(`/playlists/${playlistId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(playlist),
    })
  }

  /**
   * Like a track
   */
  async likeTrack(trackId: number) {
    return this.fetch(`/likes/tracks/${trackId}`, {
      method: 'POST',
    })
  }

  /**
   * Unlike a track
   */
  async unlikeTrack(trackId: number) {
    return this.fetch(`/likes/tracks/${trackId}`, {
      method: 'DELETE',
    })
  }
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(
  code: string,
  codeVerifier: string,
  redirectUri: string
) {
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: process.env.SOUNDCLOUD_CLIENT_ID!,
    client_secret: process.env.SOUNDCLOUD_CLIENT_SECRET!,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
    code,
  })

  const response = await fetch('https://secure.soundcloud.com/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json; charset=utf-8',
    },
    body: params.toString(),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error_description || error.error || 'Token exchange failed')
  }

  return response.json()
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(refreshToken: string) {
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: process.env.SOUNDCLOUD_CLIENT_ID!,
    client_secret: process.env.SOUNDCLOUD_CLIENT_SECRET!,
    refresh_token: refreshToken,
  })

  const response = await fetch('https://secure.soundcloud.com/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json; charset=utf-8',
    },
    body: params.toString(),
  })

  if (!response.ok) {
    throw new Error('Token refresh failed')
  }

  return response.json()
}

