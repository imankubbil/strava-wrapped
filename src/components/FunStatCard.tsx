"use client";

import React from "react";
import Image from "next/image";
import styles from "./FunStatCard.module.css";

interface FunStatCardProps {
  bgColor: string;
  number: string | number;
  unit?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  list1?: { title: string; items: string[] };
  list2?: { title: string; items: string[] };
  footer?: string;
}

export function FunStatCard({
  bgColor,
  number,
  unit,
  title,
  subtitle,
  imageUrl,
  list1,
  list2,
  footer,
}: FunStatCardProps) {
  return (
    <div className={styles.card} style={{ background: bgColor }}>
      {/* Background Swoosh */}
      <div className={styles.swoosh}>
        <svg viewBox="0 0 400 600" preserveAspectRatio="none">
          <path
            d="M-100,50 Q50,100 100,250 T250,450 T400,350"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="80"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Image Section */}
      {imageUrl && (
        <div className={styles.imageSection}>
          <div className={styles.imageFrame}>
            <Image
              src={imageUrl}
              alt="Featured"
              width={300}
              height={200}
              className={styles.image}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={styles.content}>
        <div className={styles.mainStat}>
          <span className={styles.number}>{number.toLocaleString()}</span>
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {/* Lists Section */}
      {(list1 || list2) && (
        <div className={styles.listsSection}>
          {list1 && (
            <div className={styles.listColumn}>
              <h4 className={styles.listTitle}>{list1.title}</h4>
              <ol className={styles.list}>
                {list1.items.map((item, index) => (
                  <li key={index}>
                    <span className={styles.listNumber}>{index + 1}</span>
                    <span className={styles.listText}>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {list2 && (
            <div className={styles.listColumn}>
              <h4 className={styles.listTitle}>{list2.title}</h4>
              <ol className={styles.list}>
                {list2.items.map((item, index) => (
                  <li key={index}>
                    <span className={styles.listNumber}>{index + 1}</span>
                    <span className={styles.listText}>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      {footer && (
        <div className={styles.footer}>
          <span>{footer}</span>
        </div>
      )}
    </div>
  );
}

// Preset Fun Cards
export function TimesYouRealized({ count }: { count: number }) {
  return (
    <FunStatCard
      bgColor="linear-gradient(180deg, #00a8e8 0%, #0077b6 100%)"
      number={count}
      unit="times"
      title="you realized you're not Sifan Hassan - mid-run."
      list1={{
        title: "Top Excuses",
        items: [
          "The wind was against me both ways",
          "My shoes were too new to break in",
          "I forgot my lucky socks",
          "I didn't carb-load enough last night",
          "They had carbon plates",
        ],
      }}
      list2={{
        title: "Top Lessons",
        items: [
          "Never trust a new gel",
          "Recovery runs are actually a thing",
          "Don't chase the person in neon shirt",
          "The last mile is never just one",
          "The weather app lies. Always.",
        ],
      }}
      footer="Strava Year in Sport 2024"
    />
  );
}

export function EarlyMorningRuns({ count }: { count: number }) {
  return (
    <FunStatCard
      bgColor="linear-gradient(180deg, #ff6b35 0%, #fc4c02 100%)"
      number={count}
      unit="runs"
      title="before the sun came up ☀️"
      subtitle="You beat the alarm. Every. Single. Time."
      footer="Early Bird Achievement Unlocked"
    />
  );
}

export function CoffeesEarned({ count }: { count: number }) {
  return (
    <FunStatCard
      bgColor="linear-gradient(180deg, #6b4423 0%, #3d2314 100%)"
      number={count}
      unit="coffees"
      title="earned through your activities ☕"
      subtitle="Based on calories burned. You've earned this."
      footer="Strava Year in Sport 2024"
    />
  );
}
