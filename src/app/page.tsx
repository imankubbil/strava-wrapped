"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components";
import {
  getStravaAuthUrl,
  getFromStorage,
  STORAGE_KEYS,
  StravaAthlete,
} from "@/lib/strava";
import styles from "./page.module.css";

export default function Home() {
  const [athlete, setAthlete] = useState<StravaAthlete | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedAthlete = getFromStorage<StravaAthlete>(STORAGE_KEYS.athlete);
    if (storedAthlete) {
      setAthlete(storedAthlete);
    }
    setIsLoaded(true);
  }, []);

  const handleConnect = () => {
    window.location.href = getStravaAuthUrl();
  };

  const handleViewWrapped = () => {
    window.location.href = "/wrapped";
  };

  if (!isLoaded) return null;

  const year = new Date().getFullYear();

  return (
    <main className={styles.main}>
      {/* Background Gradient */}
      <div className={styles.bgGradient}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
      </div>

      {/* Decorative Swoosh */}
      <svg className={styles.bgSwoosh} viewBox="0 0 1200 800" preserveAspectRatio="none">
        <path
          d="M-100,600 Q150,450 350,550 T700,400 T1100,500 T1300,350"
          fill="none"
          stroke="url(#swooshGrad)"
          strokeWidth="100"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="swooshGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#667eea" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#f093fb" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#4facfe" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating Icons */}
      <div className={styles.floatingIcons}>
        <span className={styles.floatIcon} style={{ top: '12%', left: '8%' }}>🏃</span>
        <span className={styles.floatIcon} style={{ top: '18%', right: '12%' }}>🚴</span>
        <span className={styles.floatIcon} style={{ top: '45%', left: '5%' }}>💪</span>
        <span className={styles.floatIcon} style={{ bottom: '25%', right: '8%' }}>🏆</span>
        <span className={styles.floatIcon} style={{ bottom: '35%', left: '12%' }}>⚡</span>
      </div>

      <div className={styles.container}>
        {/* Badge */}
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          <span>{year} Wrapped</span>
        </div>

        {/* Hero */}
        <h1 className={styles.title}>
          Your Year
          <br />
          <span className={styles.titleAccent}>In Motion</span>
        </h1>

        <p className={styles.subtitle}>
          Discover your fitness journey. Every step, every ride, 
          every achievement — beautifully wrapped.
        </p>

        {/* CTA */}
        {athlete ? (
          <div className={styles.loggedInCard}>
            <div className={styles.userInfo}>
              {athlete.profile && (
                <div className={styles.avatarWrapper}>
                  <Image
                    src={athlete.profile}
                    alt={athlete.firstname}
                    width={56}
                    height={56}
                    className={styles.avatar}
                  />
                  <div className={styles.avatarGlow} />
                </div>
              )}
              <div className={styles.userText}>
                <span className={styles.welcomeLabel}>Welcome back</span>
                <span className={styles.userName}>
                  {athlete.firstname} {athlete.lastname}
                </span>
              </div>
            </div>
            <Button variant="primary" size="lg" onClick={handleViewWrapped}>
              Unwrap Your {year} 🎁
            </Button>
          </div>
        ) : (
          <div className={styles.ctaSection}>
            <Button variant="primary" size="lg" onClick={handleConnect}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '0.5rem' }}>
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              </svg>
              Connect with Strava
            </Button>
            <p className={styles.privacyNote}>
              🔒 We only read your activities. Nothing is stored.
            </p>
          </div>
        )}

        {/* Features */}
        <div className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>📊</span>
            <div className={styles.featureText}>
              <span className={styles.featureTitle}>Total Stats</span>
              <span className={styles.featureDesc}>Distance, time & more</span>
            </div>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🏆</span>
            <div className={styles.featureText}>
              <span className={styles.featureTitle}>Achievements</span>
              <span className={styles.featureDesc}>Unlock your badges</span>
            </div>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>📈</span>
            <div className={styles.featureText}>
              <span className={styles.featureTitle}>Trends</span>
              <span className={styles.featureDesc}>Monthly patterns</span>
            </div>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🔥</span>
            <div className={styles.featureText}>
              <span className={styles.featureTitle}>Streaks</span>
              <span className={styles.featureDesc}>Your best runs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>Made with 💜 for athletes everywhere</p>
      </footer>
    </main>
  );
}
