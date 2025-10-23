# 🎮 Demo Mode - Complete User Flow

## Setup

Make sure you have demo mode enabled in `.env.local`:
```env
NEXT_PUBLIC_DEMO_MODE=true
```

Restart your dev server:
```bash
npm run dev
```

---

## 📍 Step-by-Step Demo Journey

### 1. **Landing Page** (`/`)
```
http://localhost:3000
```

**What you see:**
- Beautiful hero section
- "Connect with SoundCloud" button
- Feature showcase
- How it works section

**Action:** Navigate directly to dashboard (since demo mode bypasses auth)

---

### 2. **Dashboard** (`/dashboard`)
```
http://localhost:3000/dashboard
```

**What you see:**
- Welcome message: "Welcome back! 🎵"
- **Stats cards:**
  - Liked Tracks: 25
  - Playlists: 0
  - Categorized: 0
- **Two action cards:**
  - "Start Categorizing" → Takes you to swipe interface
  - "Manage Playlists" → Takes you to playlist editor
- Quick tips section

**Action:** Click "Start Categorizing"

---

### 3. **Categorize Page** (`/categorize`)
```
http://localhost:3000/categorize
```

**What you see:**

#### Header
- Back to Dashboard button
- Keyboard shortcuts: `←` Skip | `→` Add | `1-8` Quick Add
- Progress bar: "Track 1 of 25" with percentage

#### Main Area (Left Side)
- **Swipe card** showing:
  - Track artwork (or gradient background)
  - Track title
  - Artist name
  - Genre badge (e.g., "Electronic")
  - BPM badge (e.g., "120 BPM")
  - Duration badge
  - Tags
  - **Suggested playlist indicator** at bottom:
    - Glass effect with playlist color
    - "👉 Add to [Playlist Name]"
    - Alternative options reminder

#### Sidebar (Right Side)
- **"Quick Add to Playlist"** header
- **Bucket grid** (8 buckets visible):
  - Each has a colored border
  - Number indicator (1-8) in corner
  - ⭐ "Suggested" badge on recommended playlist
  - Glowing effect on suggested bucket
- **Categorization Progress** card:
  - Shows playlists with track counts
  - **"Skipped" counter** (new!) with gray text

#### Smart Playlists Generated
Based on 25 demo tracks, you'll see buckets like:
- **Electronic** (14 tracks) - Orange
- **Hip-Hop** (8 tracks) - Purple
- **DJ Demo** (5+ tracks by same artist) - Blue
- **130-150 BPM** - Green
- **Other** - Gray

---

### 4. **Categorization Actions**

#### Option A: Swipe Right (or press `→`)
- Card flies off screen to the right
- Indicator shows playlist name in color (e.g., "ELECTRONIC")
- Toast notification: "Added to Electronic"
- Progress updates
- Next track appears

#### Option B: Swipe Left (or press `←`)
- Card flies off screen to the left
- Red "SKIP" indicator appears
- **Skipped counter increases** (new!)
- No toast (silent skip)
- Next track appears

#### Option C: Press Number Key (1-8)
- Instantly adds to specific bucket
- Toast shows bucket name
- Next track appears

#### Option D: Click Bucket
- Same as number key
- Good for mouse users

---

### 5. **Progress Tracking**

As you categorize, watch the **"Categorization Progress"** card update:

```
Electronic          12 tracks
Hip-Hop             6 tracks
DJ Demo             3 tracks
130-150 BPM         4 tracks
───────────────────────────────
Skipped             3 tracks    ← NEW!
```

---

### 6. **Completion** (After Track 25)

**What you see:**
- 🎉 Big success screen
- Green checkmark icon
- "All Done! 🎉"
- "You've categorized all 25 tracks"
- **"View Playlists"** button

**Action:** Click "View Playlists"

---

### 7. **Playlists Page** (`/playlists`)
```
http://localhost:3000/playlists
```

**What you see:**

#### Header
- Back to Dashboard button
- Title: "Your Playlists 🎵"
- Subtitle: "Drag tracks to reorder..."
- "Categorize More Tracks" button

#### Playlist Cards
Each playlist shows:
- **Colored left border** matching playlist theme
- **Track count** (e.g., "12 tracks")
- **Edit button** (pencil icon)
- **Expand/Collapse button**
- **"Sync to SoundCloud"** button (orange)

When expanded, you see:
- **Draggable track list** with:
  - Drag handle (⋮⋮)
  - Track number
  - Artwork thumbnail
  - Track title & artist
  - Genre & BPM badges
  - Remove button (×) on hover

---

### 8. **Playlist Management Actions**

#### Edit Metadata
1. Click pencil icon
2. Edit playlist name
3. Edit description
4. Click checkmark to save

#### Reorder Tracks
1. Click expand button
2. Grab drag handle (⋮⋮)
3. Drag track up or down
4. Release to drop
5. Order saves automatically to localStorage

#### Remove Track
1. Hover over a track
2. Click the red × button
3. Track removed instantly

#### Sync to SoundCloud
1. Click "Sync to SoundCloud" button
2. **In demo mode:** Shows toast saying sync isn't available
3. **In real mode:** Creates playlist on SoundCloud with link

---

### 9. **Empty State** (If No Playlists)

If you visit `/playlists` without categorizing:

**What you see:**
- Empty state with sparkle icon
- "No playlists yet"
- "Start categorizing your tracks to create smart playlists"
- "Start Categorizing" button

---

## 🎯 Demo Flow Summary

```
Landing (/)
    ↓
Dashboard (/dashboard)
    ↓ Click "Start Categorizing"
Categorize (/categorize)
    ↓ Swipe through 25 tracks
    ↓ • Right = Add to suggested
    ↓ • Left = Skip (tracked!)
    ↓ • 1-8 = Quick add
    ↓ • Click = Manual add
Completion Screen
    ↓ Click "View Playlists"
Playlists (/playlists)
    ↓ View, edit, reorder
    ↓ • Drag & drop tracks
    ↓ • Edit names/descriptions
    ↓ • Remove unwanted tracks
    ↓ Click "Sync" (demo shows message)
Done! 🎉
```

---

## 📊 Data Flow

### LocalStorage Keys Used:
- `categorizedPlaylists` - Stores all playlist data

### Data Structure:
```json
{
  "genre-electronic": {
    "bucket": {
      "id": "genre-electronic",
      "name": "Electronic",
      "color": "#ff5500",
      "tracks": [],
      "criteria": { "genres": ["Electronic"] }
    },
    "tracks": [
      { "id": 1, "title": "Summer Vibes", ... },
      { "id": 2, "title": "Night Drive", ... }
    ]
  }
}
```

---

## 🎨 Visual Features to Notice

1. **Color Coding**: Each playlist has a unique color throughout
2. **Animations**: Smooth Framer Motion transitions everywhere
3. **Glassmorphism**: Modern glass effects on cards
4. **Suggested Highlighting**: ⭐ badge + glow on recommended playlists
5. **Keyboard Shortcuts**: Visual kbd indicators
6. **Progress Feedback**: Real-time stats updates
7. **Toast Notifications**: Success messages for actions
8. **Skipped Tracking**: New counter in stats (gray text)

---

## 🔄 Reset Demo

To start over:
```javascript
// In browser console
localStorage.clear()
```

Then refresh the page!

---

## ✨ Key UX Improvements Demonstrated

1. ✅ Smart playlist suggestions BEFORE you swipe
2. ✅ Highlighted suggested bucket with star badge
3. ✅ Keyboard shortcuts (arrows + numbers)
4. ✅ Skipped tracks counter
5. ✅ Real-time progress stats
6. ✅ Smooth drag & drop
7. ✅ Colored swipe indicators showing destination
8. ✅ Professional toast notifications

Enjoy the demo! 🎵✨

