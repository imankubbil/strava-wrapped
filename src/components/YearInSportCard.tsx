"use client";

import React from "react";
import Image from "next/image";
import styles from "./YearInSportCard.module.css";
import { StravaAthlete } from "@/lib/strava";

interface YearInSportCardProps {
  athlete: StravaAthlete | null;
  year: number;
  stats: {
    totalDaysActive: number;
    totalDistance: number;
    totalElevation: number;
    totalTime: number;
    mainActivity: string;
    percentChange?: number;
  };
}

export function YearInSportCard({ athlete, year, stats }: YearInSportCardProps) {
  const formatDistance = (meters: number) => {
    const km = meters / 1000;
    return km >= 1000 ? `${(km / 1000).toFixed(1)}k` : Math.round(km).toString();
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    return `${hours}`;
  };

  const formatElevation = (meters: number) => {
    return meters >= 10000
      ? `${(meters / 1000).toFixed(1)}k`
      : Math.round(meters).toLocaleString();
  };

  return (
    <div className={styles.card}>
      {/* Background Elements */}
      <div className={styles.bgCurve}>
        <svg viewBox="0 0 400 600" preserveAspectRatio="none">
          <path
            d="M-50,100 Q100,150 150,300 T300,500 T450,400"
            fill="none"
            stroke="url(#orangeGradient)"
            strokeWidth="60"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="orangeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fc4c02" />
              <stop offset="100%" stopColor="#ff8c42" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Sparkles */}
      <div className={styles.sparkle} style={{ top: '8%', left: '10%' }}>✦</div>
      <div className={styles.sparkle} style={{ top: '15%', right: '15%' }}>✦</div>
      <div className={styles.sparkle} style={{ bottom: '30%', left: '5%' }}>✦</div>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.branding}>
          <span className={styles.stravaText}>STRAVA</span>
          <span className={styles.yearText}>YEAR IN</span>
          <span className={styles.sportText}>SPORT</span>
        </div>
        <div className={styles.stravaLogo}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="40" height="40">
            <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
          </svg>
        </div>
      </div>

      {/* Profile Photo */}
      <div className={styles.profileSection}>
        <div className={styles.photoFrame}>
          <div className={styles.photoInner}>
            {athlete?.profile ? (
              <Image
                src={athlete.profile}
                alt={athlete.firstname || "Athlete"}
                width={180}
                height={180}
                className={styles.photo}
              />
            ) : (
              <div className={styles.photoPlaceholder}>
                <span>🏃</span>
              </div>
            )}
          </div>
          <div className={styles.frameCornerTL} />
          <div className={styles.frameCornerBR} />
        </div>
      </div>

      {/* Activity Banner */}
      <div className={styles.activityBanner}>
        <div className={styles.bannerContent}>
          {Array(6).fill(null).map((_, i) => (
            <React.Fragment key={i}>
              <span className={styles.bannerIcon}>👟</span>
              <span className={styles.bannerText}>{stats.mainActivity.toUpperCase()}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>TOTAL DAYS ACTIVE</span>
          <span className={styles.statValue}>{stats.totalDaysActive}</span>
          {stats.percentChange && stats.percentChange > 0 && (
            <span className={styles.statChange}>
              ▲ {stats.percentChange}% from {year - 1}
            </span>
          )}
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>TOTAL DISTANCE</span>
          <span className={styles.statValue}>{formatDistance(stats.totalDistance)} km</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>TOTAL ELEVATION</span>
          <span className={styles.statValue}>{formatElevation(stats.totalElevation)} m</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>TOTAL TIME</span>
          <span className={styles.statValue}>{formatTime(stats.totalTime)} hrs</span>
        </div>
      </div>
    </div>
  );
}
