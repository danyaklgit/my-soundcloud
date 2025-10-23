import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { SoundCloudAPI } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Get user's playlists
 */
export async function GET() {
  try {
    const session = await getSession()

    if (!session.isLoggedIn || !session.access_token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const api = new SoundCloudAPI(session.access_token)
    const playlists = await api.getPlaylists()

    return NextResponse.json({ playlists })
  } catch (error) {
    console.error('Get playlists error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch playlists' },
      { status: 500 }
    )
  }
}

