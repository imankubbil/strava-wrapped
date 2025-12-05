"use client";

import React from "react";
import styles from "./StatCard.module.css";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  subtext?: string;
  color?: string;
  delay?: number;
  size?: "sm" | "md" | "lg";
}

export function StatCard({
  label,
  value,
  icon,
  subtext,
  color,
  delay = 0,
  size = "md",
}: StatCardProps) {
  return (
    <div
      className={`${styles.card} ${styles[size]}`}
      style={{
        animationDelay: `${delay}ms`,
        borderColor: color ? `${color}30` : undefined,
      }}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      <div className={styles.content}>
        <span className={styles.label}>{label}</span>
        <span
          className={styles.value}
          style={{ color: color || "var(--text-primary)" }}
        >
          {value}
        </span>
        {subtext && <span className={styles.subtext}>{subtext}</span>}
      </div>
      <div
        className={styles.glow}
        style={{ background: color || "var(--strava-orange)" }}
      />
    </div>
  );
}
