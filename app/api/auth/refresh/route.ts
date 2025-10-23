import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { refreshAccessToken } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Refresh expired access token
 */
export async function POST() {
  try {
    const session = await getSession()

    if (!session.refresh_token) {
      return NextResponse.json(
        { error: 'No refresh token available' },
        { status: 401 }
      )
    }

    // Refresh the token
    const tokenResponse = await refreshAccessToken(session.refresh_token)

    // Update session
    session.access_token = tokenResponse.access_token
    session.refresh_token = tokenResponse.refresh_token
    session.expires_at = Date.now() + (tokenResponse.expires_in * 1000)
    await session.save()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Token refresh error:', error)
    return NextResponse.json(
      { error: 'Failed to refresh token' },
      { status: 500 }
    )
  }
}

