import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { SoundCloudAPI } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Create a new playlist on SoundCloud
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session.isLoggedIn || !session.access_token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { title, description, tracks } = body

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    const api = new SoundCloudAPI(session.access_token)
    const playlist = await api.createPlaylist(title, description, tracks)

    return NextResponse.json({ playlist })
  } catch (error) {
    console.error('Create playlist error:', error)
    return NextResponse.json(
      { error: 'Failed to create playlist' },
      { status: 500 }
    )
  }
}

