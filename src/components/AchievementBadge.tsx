"use client";

import React from "react";
import styles from "./AchievementBadge.module.css";
import { Achievement } from "@/lib/strava";

interface AchievementBadgeProps {
  achievement: Achievement;
  delay?: number;
}

export function AchievementBadge({ achievement, delay = 0 }: AchievementBadgeProps) {
  return (
    <div
      className={`${styles.badge} ${achievement.unlocked ? styles.unlocked : styles.locked}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={styles.iconWrapper}>
        <span className={styles.icon}>{achievement.icon}</span>
        {achievement.unlocked && <div className={styles.glow} />}
      </div>
      <div className={styles.content}>
        <h4 className={styles.title}>{achievement.title}</h4>
        <p className={styles.description}>{achievement.description}</p>
      </div>
      {achievement.unlocked && (
        <div className={styles.checkmark}>✓</div>
      )}
    </div>
  );
}

interface AchievementGridProps {
  achievements: Achievement[];
}

export function AchievementGrid({ achievements }: AchievementGridProps) {
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <div className={styles.grid}>
      {[...unlocked, ...locked].map((achievement, index) => (
        <AchievementBadge
          key={achievement.id}
          achievement={achievement}
          delay={index * 100}
        />
      ))}
    </div>
  );
}
