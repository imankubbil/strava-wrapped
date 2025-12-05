"use client";

import React from "react";
import styles from "./ActivityChart.module.css";
import { MonthlyStats, WeekdayStats } from "@/lib/strava";

interface MonthlyChartProps {
  data: MonthlyStats[];
  metric?: "activities" | "distance" | "time";
}

export function MonthlyChart({ data, metric = "activities" }: MonthlyChartProps) {
  const maxValue = Math.max(...data.map((d) => d[metric]));

  const formatValue = (value: number) => {
    if (metric === "distance") {
      return `${(value / 1000).toFixed(0)}km`;
    }
    if (metric === "time") {
      return `${Math.floor(value / 3600)}h`;
    }
    return value.toString();
  };

  return (
    <div className={styles.chartContainer}>
      <div className={styles.chart}>
        {data.map((month, index) => (
          <div key={month.month} className={styles.barWrapper}>
            <span className={styles.barValue}>
              {formatValue(month[metric])}
            </span>
            <div
              className={styles.bar}
              style={{
                height: `${maxValue > 0 ? (month[metric] / maxValue) * 100 : 0}%`,
                animationDelay: `${index * 50}ms`,
              }}
            />
            <span className={styles.barLabel}>{month.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface WeekdayChartProps {
  data: WeekdayStats[];
}

export function WeekdayChart({ data }: WeekdayChartProps) {
  const maxActivities = Math.max(...data.map((d) => d.activities));

  return (
    <div className={styles.weekdayChart}>
      {data.map((day, index) => (
        <div key={day.day} className={styles.weekdayBar}>
          <div className={styles.weekdayInfo}>
            <span className={styles.weekdayLabel}>{day.day.slice(0, 3)}</span>
            <span className={styles.weekdayValue}>{day.activities}</span>
          </div>
          <div className={styles.weekdayTrack}>
            <div
              className={styles.weekdayFill}
              style={{
                width: `${maxActivities > 0 ? (day.activities / maxActivities) * 100 : 0}%`,
                animationDelay: `${index * 100}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

interface ActivityBreakdownProps {
  breakdown: Record<string, { count: number; distance: number }>;
}

export function ActivityBreakdown({ breakdown }: ActivityBreakdownProps) {
  const entries = Object.entries(breakdown).sort((a, b) => b[1].count - a[1].count);
  const total = entries.reduce((sum, [, data]) => sum + data.count, 0);

  const typeColors: Record<string, string> = {
    Run: "var(--color-run)",
    TrailRun: "var(--color-run)",
    VirtualRun: "var(--color-run)",
    Ride: "var(--color-ride)",
    VirtualRide: "var(--color-ride)",
    MountainBikeRide: "var(--color-ride)",
    Swim: "var(--color-swim)",
    Hike: "var(--color-hike)",
    Walk: "var(--color-walk)",
  };

  return (
    <div className={styles.breakdown}>
      <div className={styles.donut}>
        <svg viewBox="0 0 100 100" className={styles.donutSvg}>
          {entries.reduce(
            (acc, [type, data], index) => {
              const percentage = (data.count / total) * 100;
              const offset = acc.offset;
              acc.offset += percentage;
              acc.elements.push(
                <circle
                  key={type}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={typeColors[type] || "var(--color-other)"}
                  strokeWidth="12"
                  strokeDasharray={`${percentage * 2.51327} 251.327`}
                  strokeDashoffset={`${-offset * 2.51327}`}
                  className={styles.donutSegment}
                  style={{ animationDelay: `${index * 100}ms` }}
                />
              );
              return acc;
            },
            { offset: 0, elements: [] as React.ReactNode[] }
          ).elements}
        </svg>
        <div className={styles.donutCenter}>
          <span className={styles.donutTotal}>{total}</span>
          <span className={styles.donutLabel}>Activities</span>
        </div>
      </div>
      <div className={styles.legend}>
        {entries.slice(0, 6).map(([type, data]) => (
          <div key={type} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ background: typeColors[type] || "var(--color-other)" }}
            />
            <span className={styles.legendType}>{type}</span>
            <span className={styles.legendCount}>{data.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
