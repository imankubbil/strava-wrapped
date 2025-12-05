"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loading } from "@/components";
import {
  fetchAllYearActivities,
  calculateWrappedStats,
  formatDistance,
  formatElevation,
  getFromStorage,
  saveToStorage,
  clearStorage,
  STORAGE_KEYS,
  StravaAthlete,
  StravaTokens,
  WrappedStats,
  getActivityIcon,
} from "@/lib/strava";
import styles from "./page.module.css";

export default function WrappedPage() {
  const router = useRouter();
  const [athlete, setAthlete] = useState<StravaAthlete | null>(null);
  const [stats, setStats] = useState<WrappedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Loading...");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [daysActive, setDaysActive] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const year = new Date().getFullYear();

  useEffect(() => {
    const tokens = getFromStorage<StravaTokens>(STORAGE_KEYS.tokens);
    const storedAthlete = getFromStorage<StravaAthlete>(STORAGE_KEYS.athlete);
    const cachedStats = getFromStorage<WrappedStats>(STORAGE_KEYS.stats);

    if (!tokens?.access_token) {
      router.push("/");
      return;
    }

    if (storedAthlete) setAthlete(storedAthlete);

    if (cachedStats && cachedStats.funFacts) {
      setStats(cachedStats);
      setDaysActive(cachedStats.totalActivities);
      setLoading(false);
      return;
    }
    
    if (cachedStats && !cachedStats.funFacts) {
      localStorage.removeItem(STORAGE_KEYS.stats);
    }

    const fetchData = async () => {
      try {
        setLoadingText("Fetching your activities...");
        setProgress(20);

        const activities = await fetchAllYearActivities(tokens.access_token, year);
        setProgress(60);
        setLoadingText("Crunching the numbers...");

        const calculatedStats = calculateWrappedStats(activities);
        const uniqueDays = new Set(
          activities.map(a => new Date(a.start_date_local).toISOString().split('T')[0])
        );
        setDaysActive(uniqueDays.size);

        setProgress(90);
        setLoadingText("Preparing your story...");

        saveToStorage(STORAGE_KEYS.stats, calculatedStats);
        setProgress(100);

        setTimeout(() => {
          setStats(calculatedStats);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error("Error:", error);
        setLoadingText("Something went wrong...");
        setTimeout(() => {
          clearStorage();
          router.push("/");
        }, 2000);
      }
    };

    fetchData();
  }, [router, year]);

  const totalSlides = 7; // Added 1 more slide for activity breakdown

  const nextSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide(prev => Math.min(prev + 1, totalSlides - 1));
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating]);

  const prevSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide(prev => Math.max(prev - 1, 0));
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Generate sparkles
  const sparkles = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      size: 2 + Math.random() * 4,
    })), []);

  // Confetti for last slide
  const confetti = useMemo(() => 
    Array.from({ length: 100 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 4,
      duration: 2 + Math.random() * 3,
      color: ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#1dd1a1'][Math.floor(Math.random() * 8)],
      size: 6 + Math.random() * 10,
      rotation: Math.random() * 360,
    })), []);

  const handleLogout = () => {
    clearStorage();
    router.push("/");
  };

  if (loading) {
    return <Loading text={loadingText} progress={progress} />;
  }

  if (!stats) return null;

  // Fallbacks
  const funFacts = stats.funFacts || {
    pizzasEarned: Math.round((stats.totalCalories || 0) / 285),
    moviesWatched: Math.round((stats.totalTime || 0) / 7200),
    everestCount: (stats.totalElevation || 0) / 8848,
    earthPercentage: ((stats.totalDistance || 0) / 40075000) * 100,
  };
  
  const heartRateStats = stats.heartRateStats || { averageHR: 0, maxHR: 0, activitiesWithHR: 0, totalSufferScore: 0 };
  const socialStats = stats.socialStats || { totalKudos: stats.totalKudos || 0, totalAchievements: 0 };
  const timePatterns = stats.timePatterns || { favoriteDay: "Monday", earlyBirdCount: 0, nightOwlCount: 0 };

  // Activity breakdown sorted by distance
  const activityBreakdown = Object.entries(stats.activityBreakdown)
    .map(([type, data]) => ({ type, ...data }))
    .sort((a, b) => b.distance - a.distance);

  const bgGradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    'linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%)',
    'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)', // New for Activity Breakdown
    'linear-gradient(135deg, #ee0979 0%, #ff6a00 100%)',
    'linear-gradient(135deg, #7f00ff 0%, #e100ff 100%)',
    'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
  ];

  return (
    <main className={styles.main}>
      {/* Animated Background */}
      <div 
        className={styles.background} 
        style={{ background: bgGradients[currentSlide] }}
      >
        <div className={styles.bgNoise} />
        <div className={styles.bgPattern} />
      </div>

      {/* Sparkles */}
      <div className={styles.sparkles}>
        {sparkles.map((s) => (
          <div
            key={s.id}
            className={styles.sparkle}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              animationDelay: `${s.delay}s`,
              width: s.size,
              height: s.size,
            }}
          />
        ))}
      </div>

      {/* Confetti on last slide */}
      {currentSlide === totalSlides - 1 && (
        <div className={styles.confetti}>
          {confetti.map((c) => (
            <div
              key={c.id}
              className={styles.confettiPiece}
              style={{
                left: `${c.left}%`,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.duration}s`,
                backgroundColor: c.color,
                width: c.size,
                height: c.size * 0.6,
                transform: `rotate(${c.rotation}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Close Button */}
      <button className={styles.closeBtn} onClick={handleLogout}>✕</button>

      {/* Progress Indicator */}
      <div className={styles.progressWrap}>
        {Array.from({ length: totalSlides }).map((_, i) => (
          <div 
            key={i} 
            className={`${styles.progressSegment} ${i <= currentSlide ? styles.progressActive : ''}`}
            onClick={() => setCurrentSlide(i)}
          />
        ))}
      </div>

      {/* Slides */}
      <div className={styles.slidesWrap}>
        
        {/* Slide 0: INTRO */}
        <div className={`${styles.slide} ${currentSlide === 0 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <div className={styles.introYear}>{year}</div>
            <h1 className={styles.introTitle}>WRAPPED</h1>
            
            <div className={styles.profileBig}>
              {athlete?.profile ? (
                <Image src={athlete.profile} alt="" width={180} height={180} className={styles.profileImg} />
              ) : (
                <span className={styles.profileEmoji}>🏃</span>
              )}
            </div>
            
            <h2 className={styles.introName}>{athlete?.firstname || "Athlete"}</h2>
            
            <div className={styles.introStats}>
              <div className={styles.introStatItem}>
                <span className={styles.introStatNum}>{stats.totalActivities}</span>
                <span className={styles.introStatLabel}>activities</span>
              </div>
              <div className={styles.introStatItem}>
                <span className={styles.introStatNum}>{Math.round(stats.totalDistance / 1000)}</span>
                <span className={styles.introStatLabel}>kilometers</span>
              </div>
              <div className={styles.introStatItem}>
                <span className={styles.introStatNum}>{Math.round(stats.totalTime / 3600)}</span>
                <span className={styles.introStatLabel}>hours</span>
              </div>
            </div>

            <div className={styles.tapCta}>
              <span className={styles.tapArrow}>→</span>
              TAP TO EXPLORE
            </div>
          </div>
        </div>

        {/* Slide 1: DISTANCE */}
        <div className={`${styles.slide} ${currentSlide === 1 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <span className={styles.slideEmoji}>🌍</span>
            <div className={styles.statLabel}>YOU COVERED</div>
            <div className={styles.megaStat}>
              <span className={styles.megaNum}>{Math.round(stats.totalDistance / 1000)}</span>
              <span className={styles.megaUnit}>KM</span>
            </div>
            <div className={styles.funFact}>
              That's <strong>{Math.round(stats.totalDistance / 1000 / 42.195)} marathons</strong>
              <br />or <strong>{funFacts.earthPercentage.toFixed(3)}%</strong> around Earth! 🚀
            </div>
            <div className={styles.extraStats}>
              <div className={styles.extraStat}>
                <span className={styles.extraIcon}>⛰️</span>
                <span className={styles.extraNum}>{formatElevation(stats.totalElevation)}</span>
                <span className={styles.extraLabel}>climbed</span>
              </div>
              <div className={styles.extraStat}>
                <span className={styles.extraIcon}>🏔️</span>
                <span className={styles.extraNum}>{funFacts.everestCount.toFixed(1)}x</span>
                <span className={styles.extraLabel}>Everest</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slide 2: TIME & HR */}
        <div className={`${styles.slide} ${currentSlide === 2 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <span className={styles.slideEmoji}>⏱️</span>
            <div className={styles.statLabel}>YOU SPENT</div>
            <div className={styles.megaStat}>
              <span className={styles.megaNum}>{Math.round(stats.totalTime / 3600)}</span>
              <span className={styles.megaUnit}>HOURS</span>
            </div>
            <div className={styles.funFact}>
              While others watched <strong>{funFacts.moviesWatched} movies</strong>,
              <br />you were out there <strong>crushing it!</strong> 💪
            </div>
            <div className={styles.extraStats}>
              {heartRateStats.activitiesWithHR > 0 ? (
                <>
                  <div className={styles.extraStat}>
                    <span className={styles.extraIcon}>❤️</span>
                    <span className={styles.extraNum}>{heartRateStats.averageHR}</span>
                    <span className={styles.extraLabel}>avg bpm</span>
                  </div>
                  <div className={styles.extraStat}>
                    <span className={styles.extraIcon}>💓</span>
                    <span className={styles.extraNum}>{heartRateStats.maxHR}</span>
                    <span className={styles.extraLabel}>max bpm</span>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.extraStat}>
                    <span className={styles.extraIcon}>🎬</span>
                    <span className={styles.extraNum}>{funFacts.moviesWatched}</span>
                    <span className={styles.extraLabel}>movies</span>
                  </div>
                  <div className={styles.extraStat}>
                    <span className={styles.extraIcon}>📅</span>
                    <span className={styles.extraNum}>{daysActive}</span>
                    <span className={styles.extraLabel}>days</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Slide 3: ACTIVITY BREAKDOWN */}
        <div className={`${styles.slide} ${currentSlide === 3 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <span className={styles.slideEmoji}>📊</span>
            <div className={styles.statLabel}>YOUR ACTIVITIES</div>
            <h2 className={styles.breakdownTitle}>By Type</h2>
            
            <div className={styles.breakdownList}>
              {activityBreakdown.slice(0, 5).map((activity, index) => (
                <div 
                  key={activity.type} 
                  className={styles.breakdownItem}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <span className={styles.breakdownIcon}>{getActivityIcon(activity.type)}</span>
                  <div className={styles.breakdownInfo}>
                    <span className={styles.breakdownType}>{activity.type}</span>
                    <div className={styles.breakdownBar}>
                      <div 
                        className={styles.breakdownFill}
                        style={{ 
                          width: `${(activity.distance / activityBreakdown[0].distance) * 100}%` 
                        }}
                      />
                    </div>
                  </div>
                  <div className={styles.breakdownStats}>
                    <span className={styles.breakdownDistance}>{Math.round(activity.distance / 1000)} km</span>
                    <span className={styles.breakdownCount}>{activity.count}x</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Slide 4: STREAK */}
        <div className={`${styles.slide} ${currentSlide === 4 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <span className={styles.slideEmoji}>🔥</span>
            <div className={styles.statLabel}>LONGEST STREAK</div>
            <div className={styles.megaStat}>
              <span className={styles.megaNum}>{stats.streaks.longestStreak}</span>
              <span className={styles.megaUnit}>DAYS</span>
            </div>
            <div className={styles.funFact}>
              <strong>{daysActive} unique days</strong> of choosing greatness
              <br />over the couch! 🛋️→🏃
            </div>
            <div className={styles.extraStats}>
              <div className={styles.extraStat}>
                <span className={styles.extraIcon}>{timePatterns.earlyBirdCount > timePatterns.nightOwlCount ? '🌅' : '🌙'}</span>
                <span className={styles.extraNum}>{timePatterns.earlyBirdCount > timePatterns.nightOwlCount ? 'Early' : 'Night'}</span>
                <span className={styles.extraLabel}>{timePatterns.earlyBirdCount > timePatterns.nightOwlCount ? 'Bird' : 'Owl'}</span>
              </div>
              <div className={styles.extraStat}>
                <span className={styles.extraIcon}>📅</span>
                <span className={styles.extraNum}>{timePatterns.favoriteDay?.slice(0, 3)}</span>
                <span className={styles.extraLabel}>best day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slide 5: SOCIAL */}
        <div className={`${styles.slide} ${currentSlide === 5 ? styles.active : ''}`} onClick={nextSlide}>
          <div className={styles.slideContent}>
            <span className={styles.slideEmoji}>👏</span>
            <div className={styles.statLabel}>YOU EARNED</div>
            <div className={styles.megaStat}>
              <span className={styles.megaNum}>{socialStats.totalKudos}</span>
              <span className={styles.megaUnit}>KUDOS</span>
            </div>
            <div className={styles.funFact}>
              Your community <strong>loves</strong> what you do!
              <br />Keep inspiring them! ⭐
            </div>
            {stats.longestActivity && (
              <div className={styles.recordBox}>
                <span className={styles.recordIcon}>🏆</span>
                <div className={styles.recordText}>
                  <span className={styles.recordTitle}>Longest Activity</span>
                  <span className={styles.recordValue}>{formatDistance(stats.longestActivity.distance)}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slide 6: FINALE */}
        <div className={`${styles.slide} ${currentSlide === 6 ? styles.active : ''}`}>
          <div className={styles.slideContent}>
            <div className={styles.finaleEmoji}>🎉</div>
            <h2 className={styles.finaleTitle}>LEGENDARY!</h2>
            <p className={styles.finaleSubtitle}>Your {year} in numbers</p>
            
            <div className={styles.finaleGrid}>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{stats.totalActivities}</span>
                <span className={styles.finaleLabel}>Activities</span>
              </div>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{Math.round(stats.totalDistance / 1000)}</span>
                <span className={styles.finaleLabel}>Kilometers</span>
              </div>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{Math.round(stats.totalTime / 3600)}</span>
                <span className={styles.finaleLabel}>Hours</span>
              </div>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{formatElevation(stats.totalElevation)}</span>
                <span className={styles.finaleLabel}>Elevation</span>
              </div>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{heartRateStats.averageHR || '-'}</span>
                <span className={styles.finaleLabel}>Avg HR</span>
              </div>
              <div className={styles.finaleItem}>
                <span className={styles.finaleNum}>{stats.streaks.longestStreak}d</span>
                <span className={styles.finaleLabel}>Streak</span>
              </div>
            </div>

            <div className={styles.finaleMessage}>
              Here's to an even better <strong>{year + 1}</strong>! 🚀
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className={styles.navBar}>
        <button className={styles.navBtn} onClick={(e) => { e.stopPropagation(); prevSlide(); }} disabled={currentSlide === 0}>
          ←
        </button>
        <span className={styles.navCounter}>{currentSlide + 1} / {totalSlides}</span>
        <button className={styles.navBtn} onClick={(e) => { e.stopPropagation(); nextSlide(); }} disabled={currentSlide === totalSlides - 1}>
          →
        </button>
      </div>
    </main>
  );
}
