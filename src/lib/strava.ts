// Strava API Configuration & Types

export const STRAVA_CONFIG = {
  clientId: process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID || "",
  clientSecret: process.env.STRAVA_CLIENT_SECRET || "",
  redirectUri: process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/callback",
  authUrl: "https://www.strava.com/oauth/authorize",
  tokenUrl: "https://www.strava.com/oauth/token",
  apiBaseUrl: "https://www.strava.com/api/v3",
  scope: "read,activity:read_all",
};

// Types
export interface StravaAthlete {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  city: string;
  state: string;
  country: string;
  profile: string;
  profile_medium: string;
  created_at: string;
  premium: boolean;
}

export interface StravaActivity {
  id: number;
  name: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number; // seconds
  total_elevation_gain: number; // meters
  type: ActivityType;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  timezone: string;
  achievement_count: number;
  kudos_count: number;
  comment_count: number;
  athlete_count: number;
  photo_count: number;
  map: {
    id: string;
    summary_polyline: string;
    resource_state: number;
  };
  average_speed: number;
  max_speed: number;
  average_heartrate?: number;
  max_heartrate?: number;
  average_cadence?: number;
  average_watts?: number;
  kilojoules?: number;
  suffer_score?: number;
  calories?: number;
}

export type ActivityType =
  | "Run"
  | "Ride"
  | "Swim"
  | "Hike"
  | "Walk"
  | "VirtualRide"
  | "VirtualRun"
  | "WeightTraining"
  | "Workout"
  | "Yoga"
  | "TrailRun"
  | "MountainBikeRide"
  | "GravelRide"
  | "EBikeRide"
  | string;

export interface StravaTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  athlete?: StravaAthlete;
}

export interface WrappedStats {
  // Basic stats
  totalActivities: number;
  totalDistance: number;
  totalElevation: number;
  totalTime: number;
  totalCalories: number;
  totalKudos: number;

  // Activity breakdown
  activityBreakdown: Record<ActivityType, ActivityBreakdown>;

  // Records
  longestActivity: StravaActivity | null;
  fastestActivity: StravaActivity | null;
  mostElevation: StravaActivity | null;
  mostKudos: StravaActivity | null;
  mostIntense: StravaActivity | null;

  // Streaks & patterns
  streaks: StreakStats;
  monthlyStats: MonthlyStats[];
  weekdayStats: WeekdayStats[];

  // Heart rate stats
  heartRateStats: HeartRateStats;

  // Social stats
  socialStats: SocialStats;

  // Time patterns
  timePatterns: TimePatterns;

  // Fun facts
  funFacts: FunFacts;

  // Achievements
  achievements: Achievement[];
}

export interface ActivityBreakdown {
  count: number;
  distance: number;
  time: number;
  elevation: number;
}

export interface StreakStats {
  longestStreak: number;
  currentStreak: number;
  streakDates: string[];
}

export interface MonthlyStats {
  month: string;
  activities: number;
  distance: number;
  time: number;
}

export interface WeekdayStats {
  day: string;
  activities: number;
  averageDistance: number;
}

export interface HeartRateStats {
  averageHR: number;
  maxHR: number;
  activitiesWithHR: number;
  totalSufferScore: number;
}

export interface SocialStats {
  totalKudos: number;
  totalComments: number;
  totalPhotos: number;
  groupActivities: number;
  totalAchievements: number;
}

export interface TimePatterns {
  favoriteHour: number; // 0-23
  favoriteDay: string;
  favoriteMonth: string;
  earlyBirdCount: number; // before 8am
  nightOwlCount: number; // after 8pm
  averageDuration: number;
  totalRestTime: number; // elapsed - moving
}

export interface FunFacts {
  pizzasEarned: number; // calories / 285 (per slice)
  coffeesEarned: number; // calories / 5
  moviesWatched: number; // time / 2 hours
  booksRead: number; // time / 6 hours (avg reading time)
  flightsClimbed: number; // elevation / 3 meters
  everestCount: number;
  earthPercentage: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

// Helper Functions
export function getStravaAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: STRAVA_CONFIG.clientId,
    redirect_uri: STRAVA_CONFIG.redirectUri,
    response_type: "code",
    scope: STRAVA_CONFIG.scope,
    approval_prompt: "auto",
  });

  return `${STRAVA_CONFIG.authUrl}?${params.toString()}`;
}

export async function exchangeCodeForTokens(code: string): Promise<StravaTokens> {
  // Use API route to exchange code for tokens (keeps client_secret on server)
  const response = await fetch("/api/auth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to exchange code for tokens");
  }

  return response.json();
}

export async function refreshAccessToken(refreshToken: string): Promise<StravaTokens> {
  const response = await fetch(STRAVA_CONFIG.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: STRAVA_CONFIG.clientId,
      client_secret: STRAVA_CONFIG.clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to refresh access token");
  }

  return response.json();
}

export async function fetchAthleteActivities(
  accessToken: string,
  after?: number,
  before?: number,
  page = 1,
  perPage = 100
): Promise<StravaActivity[]> {
  const params = new URLSearchParams({
    page: page.toString(),
    per_page: perPage.toString(),
  });

  if (after) params.append("after", after.toString());
  if (before) params.append("before", before.toString());

  const response = await fetch(
    `${STRAVA_CONFIG.apiBaseUrl}/athlete/activities?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch activities");
  }

  return response.json();
}

export async function fetchAllYearActivities(
  accessToken: string,
  year: number
): Promise<StravaActivity[]> {
  const startOfYear = new Date(year, 0, 1).getTime() / 1000;
  const endOfYear = new Date(year, 11, 31, 23, 59, 59).getTime() / 1000;

  const allActivities: StravaActivity[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const activities = await fetchAthleteActivities(
      accessToken,
      startOfYear,
      endOfYear,
      page
    );

    allActivities.push(...activities);
    hasMore = activities.length === 100;
    page++;
  }

  return allActivities;
}

// Formatting Helpers
export function formatDistance(meters: number): string {
  const km = meters / 1000;
  if (km >= 1000) {
    return `${(km / 1000).toFixed(1)}k km`;
  }
  return `${km.toFixed(1)} km`;
}

export function formatPace(metersPerSecond: number, activityType: ActivityType): string {
  if (activityType === "Ride" || activityType.includes("Ride")) {
    // For cycling, show km/h
    const kmh = metersPerSecond * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  }
  // For running/walking, show min/km
  const secondsPerKm = 1000 / metersPerSecond;
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = Math.round(secondsPerKm % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")} /km`;
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours >= 100) {
    return `${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function formatElevation(meters: number): string {
  if (meters >= 10000) {
    return `${(meters / 1000).toFixed(1)}k m`;
  }
  return `${Math.round(meters)} m`;
}

export function getActivityColor(type: ActivityType): string {
  const colors: Record<string, string> = {
    Run: "var(--color-run)",
    TrailRun: "var(--color-run)",
    VirtualRun: "var(--color-run)",
    Ride: "var(--color-ride)",
    VirtualRide: "var(--color-ride)",
    MountainBikeRide: "var(--color-ride)",
    GravelRide: "var(--color-ride)",
    EBikeRide: "var(--color-ride)",
    Swim: "var(--color-swim)",
    Hike: "var(--color-hike)",
    Walk: "var(--color-walk)",
  };
  return colors[type] || "var(--color-other)";
}

export function getActivityIcon(type: ActivityType): string {
  const icons: Record<string, string> = {
    Run: "🏃",
    TrailRun: "🏃‍♂️",
    VirtualRun: "🏃",
    Ride: "🚴",
    VirtualRide: "🚴",
    MountainBikeRide: "🚵",
    GravelRide: "🚴",
    EBikeRide: "🚴",
    Swim: "🏊",
    Hike: "🥾",
    Walk: "🚶",
    WeightTraining: "🏋️",
    Workout: "💪",
    Yoga: "🧘",
  };
  return icons[type] || "🏅";
}

// Calculate wrapped stats from activities
export function calculateWrappedStats(activities: StravaActivity[]): WrappedStats {
  const breakdown: Record<ActivityType, ActivityBreakdown> = {};
  let totalDistance = 0;
  let totalElevation = 0;
  let totalTime = 0;
  let totalElapsedTime = 0;
  let totalCalories = 0;
  let totalKudos = 0;
  let totalComments = 0;
  let totalPhotos = 0;
  let totalAchievements = 0;
  let groupActivities = 0;

  // Heart rate tracking
  let totalHR = 0;
  let hrCount = 0;
  let maxHR = 0;
  let totalSufferScore = 0;

  // Records
  let longestActivity: StravaActivity | null = null;
  let fastestActivity: StravaActivity | null = null;
  let mostElevation: StravaActivity | null = null;
  let mostKudos: StravaActivity | null = null;
  let mostIntense: StravaActivity | null = null;

  const monthlyMap = new Map<string, MonthlyStats>();
  const weekdayMap = new Map<string, { activities: number; totalDistance: number }>();
  const hourMap = new Map<number, number>();
  const activeDates = new Set<string>();

  // Time pattern counters
  let earlyBirdCount = 0;
  let nightOwlCount = 0;

  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Initialize maps
  weekdays.forEach(day => weekdayMap.set(day, { activities: 0, totalDistance: 0 }));
  for (let i = 0; i < 24; i++) hourMap.set(i, 0);

  activities.forEach(activity => {
    // Totals
    totalDistance += activity.distance;
    totalElevation += activity.total_elevation_gain;
    totalTime += activity.moving_time;
    totalElapsedTime += activity.elapsed_time;
    totalCalories += activity.calories || 0;
    totalKudos += activity.kudos_count;
    totalComments += activity.comment_count;
    totalPhotos += activity.photo_count;
    totalAchievements += activity.achievement_count;

    // Group activities
    if (activity.athlete_count > 1) {
      groupActivities++;
    }

    // Heart rate stats
    if (activity.average_heartrate) {
      totalHR += activity.average_heartrate;
      hrCount++;
    }
    if (activity.max_heartrate && activity.max_heartrate > maxHR) {
      maxHR = activity.max_heartrate;
    }
    if (activity.suffer_score) {
      totalSufferScore += activity.suffer_score;
    }

    // Breakdown by type
    if (!breakdown[activity.type]) {
      breakdown[activity.type] = { count: 0, distance: 0, time: 0, elevation: 0 };
    }
    breakdown[activity.type].count++;
    breakdown[activity.type].distance += activity.distance;
    breakdown[activity.type].time += activity.moving_time;
    breakdown[activity.type].elevation += activity.total_elevation_gain;

    // Find records
    if (!longestActivity || activity.distance > longestActivity.distance) {
      longestActivity = activity;
    }
    if (!fastestActivity || activity.average_speed > (fastestActivity.average_speed || 0)) {
      fastestActivity = activity;
    }
    if (!mostElevation || activity.total_elevation_gain > mostElevation.total_elevation_gain) {
      mostElevation = activity;
    }
    if (!mostKudos || activity.kudos_count > (mostKudos.kudos_count || 0)) {
      mostKudos = activity;
    }
    if (!mostIntense || (activity.suffer_score || 0) > (mostIntense.suffer_score || 0)) {
      mostIntense = activity;
    }

    // Time-based stats
    const date = new Date(activity.start_date_local);
    const hour = date.getHours();
    const monthKey = months[date.getMonth()];
    const weekday = weekdays[date.getDay()];

    // Hour tracking
    hourMap.set(hour, (hourMap.get(hour) || 0) + 1);

    // Early bird (before 8am) / Night owl (after 8pm)
    if (hour < 8) earlyBirdCount++;
    if (hour >= 20) nightOwlCount++;

    // Monthly stats
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { month: monthKey, activities: 0, distance: 0, time: 0 });
    }
    const monthStats = monthlyMap.get(monthKey)!;
    monthStats.activities++;
    monthStats.distance += activity.distance;
    monthStats.time += activity.moving_time;

    // Weekday stats
    const dayStats = weekdayMap.get(weekday)!;
    dayStats.activities++;
    dayStats.totalDistance += activity.distance;

    // Track active dates for streaks
    activeDates.add(date.toISOString().split("T")[0]);
  });

  // Find favorite hour
  let favoriteHour = 0;
  let maxHourCount = 0;
  hourMap.forEach((count, hour) => {
    if (count > maxHourCount) {
      maxHourCount = count;
      favoriteHour = hour;
    }
  });

  // Find favorite day
  let favoriteDay = "Monday";
  let maxDayCount = 0;
  weekdayMap.forEach((stats, day) => {
    if (stats.activities > maxDayCount) {
      maxDayCount = stats.activities;
      favoriteDay = day;
    }
  });

  // Find favorite month
  let favoriteMonth = "Jan";
  let maxMonthCount = 0;
  monthlyMap.forEach((stats, month) => {
    if (stats.activities > maxMonthCount) {
      maxMonthCount = stats.activities;
      favoriteMonth = month;
    }
  });

  // Calculate streaks
  const sortedDates = Array.from(activeDates).sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let tempStreak = 1;
  const streakDates: string[] = [];

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = new Date(sortedDates[i - 1]);
    const currDate = new Date(sortedDates[i]);
    const diffDays = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      tempStreak++;
    } else {
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
      tempStreak = 1;
    }
  }
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
  }

  // Calculate current streak
  const today = new Date().toISOString().split("T")[0];
  if (activeDates.has(today)) {
    currentStreak = 1;
    let checkDate = new Date();
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (activeDates.has(dateStr)) {
        currentStreak++;
        streakDates.push(dateStr);
      } else {
        break;
      }
    }
  }

  // Convert maps to arrays
  const monthlyStats = months.map(month =>
    monthlyMap.get(month) || { month, activities: 0, distance: 0, time: 0 }
  );

  const weekdayStats: WeekdayStats[] = weekdays.map(day => {
    const stats = weekdayMap.get(day)!;
    return {
      day,
      activities: stats.activities,
      averageDistance: stats.activities > 0 ? stats.totalDistance / stats.activities : 0,
    };
  });

  // Calculate fun facts
  const funFacts: FunFacts = {
    pizzasEarned: Math.round(totalCalories / 285), // calories per pizza slice
    coffeesEarned: Math.round(totalCalories / 5), // calories per coffee
    moviesWatched: Math.round(totalTime / 7200), // 2 hours per movie
    booksRead: Math.round(totalTime / 21600), // 6 hours per book
    flightsClimbed: Math.round(totalElevation / 3), // 3 meters per flight
    everestCount: totalElevation / 8848,
    earthPercentage: (totalDistance / 40075000) * 100,
  };

  // Generate achievements
  const achievements = generateAchievements({
    totalActivities: activities.length,
    totalDistance,
    totalElevation,
    totalTime,
    longestStreak,
    activities,
    totalCalories,
    totalKudos,
    hrCount,
  });

  return {
    totalActivities: activities.length,
    totalDistance,
    totalElevation,
    totalTime,
    totalCalories,
    totalKudos,
    activityBreakdown: breakdown,
    longestActivity,
    fastestActivity,
    mostElevation,
    mostKudos,
    mostIntense,
    streaks: {
      longestStreak,
      currentStreak,
      streakDates,
    },
    monthlyStats,
    weekdayStats,
    heartRateStats: {
      averageHR: hrCount > 0 ? Math.round(totalHR / hrCount) : 0,
      maxHR,
      activitiesWithHR: hrCount,
      totalSufferScore,
    },
    socialStats: {
      totalKudos,
      totalComments,
      totalPhotos,
      groupActivities,
      totalAchievements,
    },
    timePatterns: {
      favoriteHour,
      favoriteDay,
      favoriteMonth,
      earlyBirdCount,
      nightOwlCount,
      averageDuration: activities.length > 0 ? totalTime / activities.length : 0,
      totalRestTime: totalElapsedTime - totalTime,
    },
    funFacts,
    achievements,
  };
}

interface AchievementInput {
  totalActivities: number;
  totalDistance: number;
  totalElevation: number;
  totalTime: number;
  longestStreak: number;
  activities: StravaActivity[];
  totalCalories: number;
  totalKudos: number;
  hrCount: number;
}

function generateAchievements(data: AchievementInput): Achievement[] {
  const achievements: Achievement[] = [
    {
      id: "marathon",
      title: "Marathon Master",
      description: "Ran a marathon distance in a single activity",
      icon: "🏅",
      unlocked: data.activities.some(a => a.type === "Run" && a.distance >= 42195),
    },
    {
      id: "century",
      title: "Century Rider",
      description: "Completed a 100km bike ride",
      icon: "🚴",
      unlocked: data.activities.some(a => a.type.includes("Ride") && a.distance >= 100000),
    },
    {
      id: "everest",
      title: "Everest Climber",
      description: "Climbed the equivalent of Mount Everest",
      icon: "🏔️",
      unlocked: data.totalElevation >= 8848,
    },
    {
      id: "streak7",
      title: "Week Warrior",
      description: "7-day activity streak",
      icon: "🔥",
      unlocked: data.longestStreak >= 7,
    },
    {
      id: "streak30",
      title: "Monthly Monster",
      description: "30-day activity streak",
      icon: "⚡",
      unlocked: data.longestStreak >= 30,
    },
    {
      id: "activities100",
      title: "Centurion",
      description: "Completed 100+ activities in a year",
      icon: "💯",
      unlocked: data.totalActivities >= 100,
    },
    {
      id: "distance1000",
      title: "1000km Club",
      description: "Covered 1000+ km total distance",
      icon: "🌍",
      unlocked: data.totalDistance >= 1000000,
    },
    {
      id: "earlybird",
      title: "Early Bird",
      description: "Completed an activity before 6 AM",
      icon: "🌅",
      unlocked: data.activities.some(a => {
        const hour = new Date(a.start_date_local).getHours();
        return hour < 6;
      }),
    },
  ];

  return achievements;
}

// Storage helpers
const STORAGE_KEYS = {
  tokens: "strava_tokens",
  athlete: "strava_athlete",
  activities: "strava_activities",
  stats: "strava_stats",
};

export function saveToStorage<T>(key: string, data: T): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(data));
  }
}

export function getFromStorage<T>(key: string): T | null {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
  return null;
}

export function clearStorage(): void {
  if (typeof window !== "undefined") {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
}

export { STORAGE_KEYS };
