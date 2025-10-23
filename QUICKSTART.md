# Quick Start Guide 🚀

Get your SoundCloud Playlist Manager running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- A SoundCloud account
- 5 minutes of your time ⏱️

## Step 1: Install Dependencies (2 min)

```bash
npm install
```

Coffee break ☕ while dependencies install...

## Step 2: Get SoundCloud Credentials (2 min)

### Option A: Use Existing App
If you already have a SoundCloud app:
1. Go to https://developers.soundcloud.com/
2. Find your app
3. Copy Client ID and Client Secret

### Option B: Create New App
1. Go to https://developers.soundcloud.com/
2. Click "Register a new app"
3. Fill in:
   - **App Name**: My Playlist Manager
   - **Redirect URI**: `http://localhost:3000/api/auth/soundcloud/callback`
4. Save and copy credentials

## Step 3: Configure Environment (1 min)

```bash
# Copy the example file
cp env.example .env.local

# Generate a secure session secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Edit `.env.local`:
```env
SOUNDCLOUD_CLIENT_ID=paste_your_client_id
SOUNDCLOUD_CLIENT_SECRET=paste_your_client_secret
SESSION_SECRET=paste_generated_secret
NEXTAUTH_URL=http://localhost:3000
```

## Step 4: Launch! 🚀

```bash
npm run dev
```

Open http://localhost:3000 in your browser!

## Step 5: Test It Out

1. Click **"Connect with SoundCloud"**
2. Authorize the app
3. Start organizing your music! 🎵

## That's It! 🎉

Your SoundCloud Playlist Manager is running!

## Next Steps

- **Categorize tracks** - Swipe through your liked songs
- **Create playlists** - Drag and drop to organize
- **Sync to SoundCloud** - Push playlists with one click

## Troubleshooting

### Port 3000 already in use?

```bash
# Use a different port
npm run dev -- -p 3001
```

Update `NEXTAUTH_URL` to `http://localhost:3001`

### "Cannot find module" errors?

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### OAuth not working?

1. Check redirect URI matches exactly: `http://localhost:3000/api/auth/soundcloud/callback`
2. No trailing slash!
3. Verify Client ID and Secret are correct

## Want More?

- 📖 Read **README.md** for full documentation
- 🔧 Check **SETUP.md** for detailed setup
- 🚀 See **DEPLOYMENT.md** for production deploy
- 🤝 View **CONTRIBUTING.md** to contribute

## Commands Cheat Sheet

```bash
npm run dev          # Start development
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run linter
npm run type-check   # Check TypeScript
```

## Quick Demo Flow

1. **Landing Page** → Click "Connect with SoundCloud"
2. **Authorize** → Allow access
3. **Dashboard** → View your stats
4. **Categorize** → Swipe right to add to playlists
5. **Playlists** → Drag tracks to reorder
6. **Sync** → Click "Sync to SoundCloud"
7. **Done!** → Check your SoundCloud account

## Need Help?

- 💬 Open an issue on GitHub
- 📚 Check the documentation files
- 🔍 Search existing issues

---

**Happy organizing!** 🎵✨

