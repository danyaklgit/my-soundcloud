import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { SoundCloudAPI } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Update an existing playlist on SoundCloud
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session.isLoggedIn || !session.access_token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { playlistId, title, description, tracks } = body

    if (!playlistId) {
      return NextResponse.json(
        { error: 'Playlist ID is required' },
        { status: 400 }
      )
    }

    const api = new SoundCloudAPI(session.access_token)
    const playlist = await api.updatePlaylist(playlistId, {
      title,
      description,
      tracks,
    })

    return NextResponse.json({ playlist })
  } catch (error) {
    console.error('Update playlist error:', error)
    return NextResponse.json(
      { error: 'Failed to update playlist' },
      { status: 500 }
    )
  }
}

