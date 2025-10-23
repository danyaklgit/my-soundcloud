# 🚀 Getting Started - You're Almost There!

## ✅ What's Done

Your project is installed! Now you just need to configure it.

## 📝 Next Steps

### 1. Configure Environment Variables (2 minutes)

I've created `.env.local` for you. Edit it with your SoundCloud credentials:

```bash
# Open in your editor
code .env.local
# or
nano .env.local
# or
open -e .env.local
```

**Fill in these values:**

```env
# Get these from https://developers.soundcloud.com/
SOUNDCLOUD_CLIENT_ID=paste_your_client_id_here
SOUNDCLOUD_CLIENT_SECRET=paste_your_client_secret_here

# Use this generated secret (or generate a new one)
SESSION_SECRET=24e524abedd78c97feee387037d8a5599c0dec3b9f52e31166a526f994deff48

# Keep this as-is for local development
NEXTAUTH_URL=http://localhost:3000
```

### 2. Get SoundCloud Credentials

#### If you don't have a SoundCloud app yet:

1. Go to https://developers.soundcloud.com/
2. Click "Register a new app"
3. Fill in:
   - **App Name**: My Playlist Manager (or your choice)
   - **Redirect URI**: `http://localhost:3000/api/auth/soundcloud/callback`
4. Save and copy your **Client ID** and **Client Secret**

#### If you already have an app:

1. Go to https://developers.soundcloud.com/
2. Find your app
3. Make sure redirect URI includes: `http://localhost:3000/api/auth/soundcloud/callback`
4. Copy your credentials

### 3. Start the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser! 🎉

### 4. Test It Out

1. Click "Connect with SoundCloud"
2. Authorize the app
3. Start organizing your music!

## 🔧 Troubleshooting

### "Invalid client_id" error?
- Double-check your `SOUNDCLOUD_CLIENT_ID` in `.env.local`
- Make sure there are no extra spaces or quotes

### "Redirect URI mismatch" error?
- Verify redirect URI is: `http://localhost:3000/api/auth/soundcloud/callback`
- No trailing slash!
- Match exactly in SoundCloud app settings

### Port 3000 already in use?
```bash
npm run dev -- -p 3001
# Then update NEXTAUTH_URL to http://localhost:3001
```

## ⚠️ Security Note

There's a critical vulnerability in the dependencies. To fix it:

```bash
npm audit fix --force
```

This will update packages to secure versions.

## 📚 More Help?

- **QUICKSTART.md** - Quick 5-minute guide
- **SETUP.md** - Detailed setup instructions
- **README.md** - Full documentation

## 🎵 Ready to Go!

Once your `.env.local` is configured, you're all set!

```bash
npm run dev
```

Happy organizing! ✨

