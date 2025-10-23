import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { exchangeCodeForToken, SoundCloudAPI } from '@/lib/soundcloud'

export const dynamic = 'force-dynamic'

/**
 * Handle OAuth callback from SoundCloud
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle authorization errors
    if (error) {
      console.error('OAuth error:', error)
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/?error=access_denied`)
    }

    if (!code) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/?error=no_code`)
    }

    const session = await getSession()

    // Verify state to prevent CSRF
    if (!session.state || session.state !== state) {
      console.error('State mismatch')
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/?error=invalid_state`)
    }

    const codeVerifier = session.code_verifier
    if (!codeVerifier) {
      console.error('No code verifier in session')
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/?error=invalid_session`)
    }

    // Exchange code for tokens
    const redirectUri = `${process.env.NEXTAUTH_URL}/api/auth/soundcloud/callback`
    const tokenResponse = await exchangeCodeForToken(code, codeVerifier, redirectUri)

    // Get user info
    const api = new SoundCloudAPI(tokenResponse.access_token)
    const user = await api.getMe()

    // Store tokens and user in session
    session.access_token = tokenResponse.access_token
    session.refresh_token = tokenResponse.refresh_token
    session.expires_at = Date.now() + (tokenResponse.expires_in * 1000)
    session.user = {
      id: user.id,
      username: user.username,
      permalink_url: user.permalink_url,
      avatar_url: user.avatar_url,
    }
    session.isLoggedIn = true

    // Clear PKCE parameters
    delete session.code_verifier
    delete session.state

    await session.save()

    // Redirect to dashboard
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/dashboard`)
  } catch (error) {
    console.error('OAuth callback error:', error)
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/?error=auth_failed`)
  }
}

