# 🏃 Strava Wrapped

A beautiful year-in-review app for your Strava activities, inspired by Spotify Wrapped.

![Strava Wrapped](https://via.placeholder.com/800x400?text=Strava+Wrapped)

## ✨ Features

- **📊 Total Stats** - See your total distance, elevation, time, and more
- **🏆 Achievements** - Unlock badges for your biggest accomplishments
- **📈 Trends** - Visualize monthly activity patterns and favorite days
- **🔥 Streaks** - Discover your longest activity streak
- **🎨 Beautiful Design** - Dark theme with Strava-inspired orange accents
- **📱 Responsive** - Works great on desktop and mobile

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- A Strava account
- Strava API credentials

### 1. Get Strava API Credentials

1. Go to [Strava API Settings](https://www.strava.com/settings/api)
2. Create a new application
3. Note down your **Client ID** and **Client Secret**
4. Set the **Authorization Callback Domain** to `localhost`

### 2. Setup Environment Variables

Copy the example env file and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_STRAVA_CLIENT_ID=your_client_id_here
STRAVA_CLIENT_SECRET=your_client_secret_here
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/callback
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 How It Works

1. **Connect** - Authorize with your Strava account
2. **Fetch** - The app fetches all your activities from the current year
3. **Calculate** - Stats are calculated locally in your browser
4. **Display** - View your personalized wrapped experience

## 🔒 Privacy

- Your data is processed entirely in your browser
- Nothing is stored on external servers
- You can logout anytime to clear all cached data

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx          # Landing page
│   ├── callback/         # OAuth callback handler
│   └── wrapped/          # Main wrapped experience
├── components/           # Reusable UI components
│   ├── Button.tsx
│   ├── StatCard.tsx
│   ├── ActivityChart.tsx
│   ├── AchievementBadge.tsx
│   └── Loading.tsx
└── lib/
    └── strava.ts         # Strava API integration
```

## 🛠️ Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **CSS Modules** - Scoped styling
- **Strava API** - Data source

## 📄 License

MIT License - feel free to use this for your own projects!

## 🙏 Credits

- Inspired by [Spotify Wrapped](https://www.spotify.com/wrapped/)
- Built for the Strava community

---

**Note:** This app is not affiliated with or endorsed by Strava, Inc.
