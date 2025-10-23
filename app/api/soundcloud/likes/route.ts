import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { SoundCloudAPI } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Get user's liked tracks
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
    const tracks = await api.getLikedTracks()

    return NextResponse.json({ tracks })
  } catch (error) {
    console.error('Get likes error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch liked tracks' },
      { status: 500 }
    )
  }
}

