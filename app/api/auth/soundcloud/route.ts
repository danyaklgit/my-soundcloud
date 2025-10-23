import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { generateCodeChallenge, generateCodeVerifier, generateState } from '@/lib/pkce'

export const dynamic = 'force-dynamic'

/**
 * Initiate SoundCloud OAuth flow
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    
    // Generate PKCE parameters
    const codeVerifier = generateCodeVerifier()
    const codeChallenge = await generateCodeChallenge(codeVerifier)
    const state = generateState()

    // Store PKCE parameters in session
    session.code_verifier = codeVerifier
    session.state = state
    await session.save()

    // Build authorization URL
    const redirectUri = `${process.env.NEXTAUTH_URL}/api/auth/soundcloud/callback`
    const authUrl = new URL('https://secure.soundcloud.com/authorize')
    authUrl.searchParams.set('client_id', process.env.SOUNDCLOUD_CLIENT_ID!)
    authUrl.searchParams.set('redirect_uri', redirectUri)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('code_challenge', codeChallenge)
    authUrl.searchParams.set('code_challenge_method', 'S256')
    authUrl.searchParams.set('state', state)

    return NextResponse.redirect(authUrl.toString())
  } catch (error) {
    console.error('OAuth init error:', error)
    return NextResponse.json(
      { error: 'Failed to initiate authentication' },
      { status: 500 }
    )
  }
}

