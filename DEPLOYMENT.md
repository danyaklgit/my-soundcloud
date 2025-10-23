# Deployment Guide - Vercel

This guide will walk you through deploying your SoundCloud Playlist Manager to Vercel.

## Prerequisites

- A GitHub account
- A Vercel account (free tier works great!)
- Your SoundCloud app credentials

## Step 1: Prepare Your Repository

### 1.1 Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: SoundCloud Playlist Manager"
```

### 1.2 Create a GitHub Repository

1. Go to https://github.com/new
2. Create a new repository (e.g., `soundcloud-playlist-manager`)
3. Don't initialize with README (we already have one)

### 1.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy to Vercel

### 2.1 Sign Up / Log In to Vercel

1. Go to https://vercel.com
2. Sign up or log in with your GitHub account

### 2.2 Import Your Project

1. Click **"Add New..."** → **"Project"**
2. Select your GitHub repository
3. Click **"Import"**

### 2.3 Configure Build Settings

Vercel will automatically detect Next.js. The default settings should work:

- **Framework Preset**: Next.js
- **Build Command**: `next build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 2.4 Add Environment Variables

Click **"Environment Variables"** and add the following:

| Key | Value | Description |
|-----|-------|-------------|
| `SOUNDCLOUD_CLIENT_ID` | Your client ID | From SoundCloud Developers |
| `SOUNDCLOUD_CLIENT_SECRET` | Your client secret | Keep this secure! |
| `SESSION_SECRET` | Random 32+ char string | Generate with crypto |
| `NEXTAUTH_URL` | Your Vercel URL | Will be provided after first deploy |

**Generate SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

⚠️ **Important**: Add these variables to all environments (Production, Preview, Development)

### 2.5 Deploy!

1. Click **"Deploy"**
2. Wait for the build to complete (usually 1-2 minutes)
3. You'll get a URL like: `https://your-app-name.vercel.app`

## Step 3: Update SoundCloud App Settings

### 3.1 Add Production Redirect URI

1. Go to https://developers.soundcloud.com/
2. Open your app settings
3. Add the production callback URL:
   ```
   https://your-app-name.vercel.app/api/auth/soundcloud/callback
   ```
4. Keep the localhost URL for local development
5. Save changes

### 3.2 Update NEXTAUTH_URL

1. Go back to your Vercel project
2. Go to **Settings** → **Environment Variables**
3. Update `NEXTAUTH_URL` with your actual Vercel URL:
   ```
   https://your-app-name.vercel.app
   ```
4. Redeploy to apply changes

## Step 4: Test Your Deployment

1. Visit your Vercel URL
2. Click "Connect with SoundCloud"
3. Authorize the app
4. Test all features:
   - ✅ Authentication works
   - ✅ Liked tracks load
   - ✅ Categorization works
   - ✅ Playlist creation works
   - ✅ Sync to SoundCloud works

## Step 5: Custom Domain (Optional)

### 5.1 Add Your Domain

1. In Vercel, go to **Settings** → **Domains**
2. Add your custom domain (e.g., `music.yourdomain.com`)
3. Follow Vercel's DNS configuration instructions

### 5.2 Update Environment Variables

Update `NEXTAUTH_URL` to your custom domain:
```
https://music.yourdomain.com
```

### 5.3 Update SoundCloud Redirect URI

Add your custom domain to SoundCloud app settings:
```
https://music.yourdomain.com/api/auth/soundcloud/callback
```

## Continuous Deployment

Vercel automatically deploys when you push to GitHub:

```bash
# Make changes to your code
git add .
git commit -m "Update feature X"
git push

# Vercel will automatically build and deploy! 🚀
```

## Environment Management

### Production vs Preview

- **Production**: `main` branch → your main URL
- **Preview**: Other branches → temporary preview URLs

### Adding Environment Variables

```bash
# Using Vercel CLI (optional)
vercel env add VARIABLE_NAME
```

## Monitoring & Analytics

### View Logs

1. Go to your Vercel project
2. Click on a deployment
3. View **"Functions"** tab for API logs
4. View **"Build Logs"** for build issues

### Analytics

Vercel provides free analytics:
- Go to **Analytics** tab
- View page views, performance metrics
- Monitor errors

## Troubleshooting

### Build Failed

**Check build logs**:
1. Click on the failed deployment
2. View "Build Logs"
3. Fix the issue and push again

Common issues:
- TypeScript errors → Run `npm run type-check` locally
- Missing dependencies → Ensure `package.json` is up to date
- Environment variables → Verify all variables are set

### "Invalid redirect_uri"

**Solution**:
1. Verify the callback URL in SoundCloud matches exactly
2. No trailing slashes
3. HTTPS for production (not HTTP)

### "Session not found" errors

**Solution**:
1. Check `SESSION_SECRET` is set correctly in Vercel
2. Use a strong, random string (32+ characters)
3. Redeploy after changing environment variables

### API Rate Limiting

If you hit SoundCloud API limits:
1. Implement caching (e.g., with Vercel KV or Redis)
2. Add request throttling
3. Consider upgrading SoundCloud API tier

## Performance Optimization

### Edge Functions

Consider using Edge Runtime for API routes:

```typescript
// app/api/auth/me/route.ts
export const runtime = 'edge'
```

### Image Optimization

Next.js automatically optimizes images. Ensure you're using `next/image`:

```tsx
import Image from 'next/image'

<Image src={track.artwork_url} alt={track.title} width={300} height={300} />
```

### Caching

Add caching headers to API routes:

```typescript
export async function GET() {
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30',
    },
  })
}
```

## Security Best Practices

✅ **Do's:**
- Use HTTPS (automatic with Vercel)
- Keep secrets in environment variables
- Use strong SESSION_SECRET
- Validate all user inputs
- Use PKCE for OAuth

❌ **Don'ts:**
- Don't commit `.env.local`
- Don't expose CLIENT_SECRET in client code
- Don't store tokens in localStorage (use httpOnly cookies)

## Scaling Considerations

As your app grows:

1. **Database**: Consider adding a database (Vercel Postgres, Supabase)
2. **Caching**: Use Vercel KV for session/data caching
3. **CDN**: Vercel's CDN is automatic
4. **Monitoring**: Add Sentry or similar for error tracking

## Rollback

If a deployment breaks:

1. Go to your Vercel project
2. Find a previous working deployment
3. Click **"..."** → **"Promote to Production"**

## Support

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **SoundCloud API**: https://developers.soundcloud.com/docs

## Congratulations! 🎉

Your SoundCloud Playlist Manager is now live and accessible to the world!

Share your deployment URL and start organizing music! 🎵

