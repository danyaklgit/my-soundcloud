# Setup Guide - SoundCloud Playlist Manager

Follow these steps to get your SoundCloud Playlist Manager up and running!

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- Next.js 14
- TypeScript
- Tailwind CSS
- Framer Motion
- @dnd-kit
- iron-session
- react-hot-toast

## Step 2: Register Your SoundCloud App

1. **Go to SoundCloud Developers**
   - Visit: https://developers.soundcloud.com/
   - Sign in with your SoundCloud account

2. **Create a New App**
   - Click "Register a new app"
   - Fill in the app details:
     - **App Name**: SoundCloud Playlist Manager (or your preferred name)
     - **Description**: Organize SoundCloud liked tracks into smart playlists
     - **Website**: http://localhost:3000 (for development)

3. **Configure Redirect URIs**
   - Add this redirect URI for local development:
     ```
     http://localhost:3000/api/auth/soundcloud/callback
     ```
   - After deploying to production, add your production URL:
     ```
     https://your-domain.vercel.app/api/auth/soundcloud/callback
     ```

4. **Save Your Credentials**
   - Copy your **Client ID**
   - Copy your **Client Secret** (keep this private!)

## Step 3: Set Up Environment Variables

1. **Create `.env.local` file** in the project root:

```bash
# Copy the example file
cp env.example .env.local
```

2. **Edit `.env.local`** with your credentials:

```env
SOUNDCLOUD_CLIENT_ID=paste_your_client_id_here
SOUNDCLOUD_CLIENT_SECRET=paste_your_client_secret_here
SESSION_SECRET=generate_a_random_32_character_string
NEXTAUTH_URL=http://localhost:3000
```

3. **Generate a SESSION_SECRET**:

Run this command to generate a secure random string:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and paste it as your `SESSION_SECRET`.

## Step 4: Run the Development Server

```bash
npm run dev
```

The app will be available at: http://localhost:3000

## Step 5: Test the App

1. **Open your browser** to http://localhost:3000
2. **Click "Connect with SoundCloud"**
3. **Authorize the app** on SoundCloud
4. **Start organizing your tracks!**

## Troubleshooting

### Error: "Cannot find module 'iron-session'"

**Solution**: Run `npm install` to install all dependencies.

### Error: "Invalid client_id"

**Solution**: 
- Double-check your `SOUNDCLOUD_CLIENT_ID` in `.env.local`
- Make sure there are no extra spaces or quotes
- Verify the Client ID matches your SoundCloud app

### Error: "Redirect URI mismatch"

**Solution**:
- Make sure the redirect URI in your SoundCloud app settings matches exactly:
  - Local: `http://localhost:3000/api/auth/soundcloud/callback`
  - Production: `https://your-domain.vercel.app/api/auth/soundcloud/callback`

### Error: "Invalid state parameter"

**Solution**:
- Clear your browser cookies
- Try again in an incognito/private window
- Make sure `SESSION_SECRET` is set correctly

### No liked tracks appearing

**Solution**:
- Make sure you have liked tracks on your SoundCloud account
- Check browser console for API errors
- Verify your access token has the correct permissions

## Next Steps

Once everything is working locally:

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-github-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to https://vercel.com
   - Import your GitHub repository
   - Add environment variables
   - Deploy!

3. **Update SoundCloud App Settings**:
   - Add your production redirect URI
   - Test the production deployment

## Development Tips

### Hot Reload
The app uses Next.js hot reload - changes are reflected automatically!

### View Logs
Check the terminal for server logs and browser console for client logs.

### Clear Session
If you need to reset your session:
1. Open browser DevTools (F12)
2. Go to Application > Cookies
3. Delete the `soundcloud_session` cookie

### Local Storage
Categorized playlists are stored in localStorage. To reset:
```javascript
// In browser console
localStorage.removeItem('categorizedPlaylists')
```

## Need Help?

- **Check the README.md** for more detailed documentation
- **Open an issue** on GitHub if you encounter problems
- **Check browser console** for error messages

## Security Notes

⚠️ **IMPORTANT**:
- Never commit `.env.local` to version control
- Keep your `CLIENT_SECRET` private
- Use a strong, random `SESSION_SECRET`
- Always use HTTPS in production

## What's Next?

Now that your app is set up, you can:
- Connect your SoundCloud account
- Start categorizing your liked tracks
- Create smart playlists
- Sync them back to SoundCloud

Enjoy organizing your music! 🎵

