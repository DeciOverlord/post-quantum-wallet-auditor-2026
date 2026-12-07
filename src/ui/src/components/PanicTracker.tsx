import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, fetchJson, formatUsd } from "../api";
import type { CorrelationPoint } from "../types";

const CHART_WIDTH = 640;
const CHART_HEIGHT = 150;

export default function PanicTracker() {
  const [points, setPoints] = useState<CorrelationPoint[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchJson<CorrelationPoint[]>(
          `${API_BASE}/api/correlation`,
        );

        if (active) {
          setPoints(data);
        }
      } catch {
        if (active) {
          setError("Could not reach the auditor API. Start the backend and try again.");
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const scores = points.map((point) => point.quantum_news_score);
  const prices = points.map((point) => point.btc_price);
  const averageScore =
    scores.length === 0
      ? 0
      : Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
  const firstPrice = prices.length > 0 ? prices[0] : 0;
  const lastPrice = prices.length > 0 ? prices[prices.length - 1] : 0;
  const priceChange =
    firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;

  return (
    <section>
      <h2 style={styles.title}>News correlation tracker</h2>
      <p style={styles.intro}>
        A seven day view that pairs a quantum news score with the Bitcoin price.
        The series is demo data generated from the date, not a market feed.
      </p>

      {error && <p style={styles.error}>{error}</p>}

      {points.length > 0 && (
        <>
          <div style={styles.summary}>
            <article style={styles.summaryCard}>
              <span style={styles.summaryLabel}>Average news score</span>
              <strong style={styles.summaryValue}>{averageScore} / 100</strong>
            </article>

            <article style={styles.summaryCard}>
              <span style={styles.summaryLabel}>Last price</span>
              <strong style={styles.summaryValue}>{formatUsd(lastPrice)}</strong>
            </article>

            <article style={styles.summaryCard}>
              <span style={styles.summaryLabel}>7 day change</span>
              <strong
                style={priceChange >= 0 ? styles.summaryUp : styles.summaryDown}
              >
                {priceChange >= 0 ? "+" : ""}
                {priceChange.toFixed(2)}%
              </strong>
            </article>
          </div>

          <div style={styles.chart}>
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              style={styles.chartSvg}
              role="img"
            >
              <polyline
                points={sparkline(prices)}
                fill="none"
                stroke="#e0a33e"
                strokeWidth="2"
              />
            </svg>
          </div>

          <ul style={styles.list}>
            {points.map((point) => (
              <li key={point.date} style={styles.row}>
                <span style={styles.date}>{point.date}</span>

                <div style={styles.barTrack}>
                  <div
                    style={{ ...styles.barFill, width: `${point.quantum_news_score}%` }}
                  />
                </div>

                <span style={styles.score}>{point.quantum_news_score}</span>
                <span style={styles.price}>{formatUsd(point.btc_price)}</span>
              </li>
            ))}
          </ul>

          <p style={styles.hint}>
            A higher score means more quantum coverage in the news window. Read it
            as a mood gauge, not as a forecast.
          </p>
        </>
      )}
    </section>
  );
}

function sparkline(prices: number[]): string {
  if (prices.length === 0) {
    return "";
  }

  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const span = high - low === 0 ? 1 : high - low;
  const step = prices.length > 1 ? CHART_WIDTH / (prices.length - 1) : CHART_WIDTH;

  return prices
    .map((price, index) => {
      const x = index * step;
      const y = CHART_HEIGHT - ((price - low) / span) * (CHART_HEIGHT - 20) - 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

const styles = {
  title: {
    margin: 0,
    fontSize: "20px",
    color: "#f7f2e8",
  },
  intro: {
    margin: "8px 0 18px",
    fontSize: "13px",
    lineHeight: 1.55,
    color: "#a99f8c",
    maxWidth: "720px",
  },
  error: {
    margin: 0,
    fontSize: "13px",
    color: "#f0a8a0",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "14px",
    maxWidth: "820px",
  },
  summaryCard: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "16px 18px",
    borderRadius: "12px",
    border: "1px solid #332e24",
    background: "#17150f",
  },
  summaryLabel: {
    fontSize: "11px",
    letterSpacing: "0.6px",
    textTransform: "uppercase",
    color: "#8d8371",
  },
  summaryValue: {
    fontSize: "20px",
    color: "#f7f2e8",
  },
  summaryUp: {
    fontSize: "20px",
    color: "#a9e0a9",
  },
  summaryDown: {
    fontSize: "20px",
    color: "#f0a8a0",
  },
  chart: {
    marginTop: "14px",
    padding: "10px 12px",
    borderRadius: "12px",
    border: "1px solid #332e24",
    background: "#17150f",
    maxWidth: "820px",
  },
  chartSvg: {
    display: "block",
    width: "100%",
    height: "150px",
  },
  list: {
    listStyle: "none",
    margin: "14px 0 0",
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    maxWidth: "820px",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "110px 1fr 50px 120px",
    alignItems: "center",
    gap: "12px",
    padding: "9px 14px",
    borderRadius: "8px",
    border: "1px solid #332e24",
    background: "#17150f",
    fontSize: "13px",
  },
  date: {
    color: "#cfc4ae",
    fontVariantNumeric: "tabular-nums",
  },
  barTrack: {
    height: "8px",
    borderRadius: "999px",
    background: "#2a2519",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: "999px",
    background: "linear-gradient(90deg, #8a6a34, #e0a33e)",
  },
  score: {
    textAlign: "right",
    color: "#f0c27b",
    fontVariantNumeric: "tabular-nums",
  },
  price: {
    textAlign: "right",
    color: "#a99f8c",
    fontVariantNumeric: "tabular-nums",
  },
  hint: {
    margin: "14px 0 0",
    fontSize: "12px",
    lineHeight: 1.55,
    color: "#8d8371",
    maxWidth: "820px",
  },
} satisfies Record<string, CSSProperties>;
