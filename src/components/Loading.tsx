"use client";

import React from "react";
import styles from "./Loading.module.css";

interface LoadingProps {
  text?: string;
  progress?: number;
}

export function Loading({ text = "Loading...", progress }: LoadingProps) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          <div className={styles.logo}>
            <svg viewBox="0 0 100 100" className={styles.logoSvg}>
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="url(#loadingGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={progress !== undefined ? `${progress * 2.83} 283` : "70 283"}
                className={styles.progress}
              />
              <defs>
                <linearGradient id="loadingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#f093fb" />
                </linearGradient>
              </defs>
            </svg>
            <span className={styles.emoji}>✨</span>
          </div>
        </div>
        <p className={styles.text}>{text}</p>
        {progress !== undefined && (
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            />
            <span className={styles.progressText}>{Math.round(progress)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function LoadingDots() {
  return (
    <span className={styles.dots}>
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </span>
  );
}
