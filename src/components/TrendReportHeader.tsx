"use client";

import React from "react";
import styles from "./TrendReportHeader.module.css";

interface TrendReportHeaderProps {
  subtitle?: string;
}

export function TrendReportHeader({ subtitle = "THE TREND REPORT" }: TrendReportHeaderProps) {
  return (
    <div className={styles.container}>
      {/* Background with texture */}
      <div className={styles.bg} />
      
      {/* Swooping Curve */}
      <div className={styles.curve}>
        <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
          <path
            d="M-50,250 Q200,100 400,200 T800,100 T1250,180"
            fill="none"
            stroke="url(#headerGradient)"
            strokeWidth="50"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="headerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fc4c02" />
              <stop offset="100%" stopColor="#ff8c42" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Decorative Icons */}
      <div className={styles.icons}>
        <div className={`${styles.icon} ${styles.stravaIcon}`}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
          </svg>
        </div>
        <div className={`${styles.icon} ${styles.medalIcon}`}>🏆</div>
        <div className={`${styles.icon} ${styles.waveIcon}`}>👋</div>
        <div className={`${styles.icon} ${styles.sparkle1}`}>✦</div>
        <div className={`${styles.icon} ${styles.sparkle2}`}>✦</div>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        <div className={styles.branding}>
          <span className={styles.strava}>STRAVA</span>
          <span className={styles.yearIn}>YEAR IN</span>
          <span className={styles.sport}>SPORT</span>
        </div>
        <div className={styles.subtitleBadge}>
          <span>{subtitle}</span>
        </div>
      </div>
    </div>
  );
}
