import { useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, fetchJson, shortenAddress } from "../api";
import type { AuditResult } from "../types";

export default function AddressScanner() {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");

  async function scan() {
    setError("");

    if (!address.trim()) {
      setResult(null);
      setError("Paste an address first.");
      return;
    }

    try {
      const query = new URLSearchParams({ address });
      const data = await fetchJson<AuditResult>(
        `${API_BASE}/api/audit?${query.toString()}`,
      );
      setResult(data);
    } catch {
      setError("Could not reach the auditor API. Start the backend and try again.");
    }
  }

  return (
    <section>
      <h2 style={styles.title}>Address scanner</h2>
      <p style={styles.intro}>
        Classifies a Bitcoin address and reports the quantum exposure. The scan
        reads the address format only: no key, no signature, no wallet
        connection.
      </p>

      <div style={styles.form}>
        <label style={styles.field}>
          <span style={styles.label}>Bitcoin address</span>
          <input
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="1…, 3…, bc1q… or pq1…"
            style={styles.input}
          />
        </label>

        <button type="button" onClick={scan} style={styles.button}>
          Audit address
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {result && (
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <span style={styles.panelLabel}>Result</span>
            <span style={styles.mono}>{shortenAddress(result.address)}</span>
          </div>

          <div style={styles.grid}>
            <article style={styles.card}>
              <span style={styles.cardLabel}>Address type</span>
              <strong style={styles.cardValue}>{result.type}</strong>
            </article>

            <article style={styles.card}>
              <span style={styles.cardLabel}>Risk level</span>
              <span style={riskStyle(result.risk_level)}>{result.risk_level}</span>
            </article>
          </div>

          <p style={styles.notes}>{result.notes}</p>
        </div>
      )}

      {!result && !error && (
        <p style={styles.empty}>
          The scan returns one of the four types: Legacy, P2SH, SegWit or
          PostQuantum.
        </p>
      )}
    </section>
  );
}

function riskStyle(risk: string): CSSProperties {
  if (risk === "high") {
    return styles.riskHigh;
  }

  if (risk === "medium") {
    return styles.riskMedium;
  }

  if (risk === "low") {
    return styles.riskLow;
  }

  if (risk === "none") {
    return styles.riskNone;
  }

  return styles.riskUnknown;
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
  form: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 620px) 160px",
    alignItems: "end",
    gap: "14px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    letterSpacing: "0.6px",
    textTransform: "uppercase",
    color: "#8d8371",
  },
  input: {
    padding: "11px 12px",
    borderRadius: "8px",
    border: "1px solid #3b3427",
    background: "#17150f",
    color: "#f2eee6",
    fontSize: "14px",
    outline: "none",
  },
  button: {
    padding: "11px 18px",
    borderRadius: "8px",
    border: "1px solid #8a6a34",
    background: "#2a2214",
    color: "#fff4de",
    fontSize: "14px",
    cursor: "pointer",
  },
  error: {
    margin: "14px 0 0",
    fontSize: "13px",
    color: "#f0a8a0",
  },
  panel: {
    marginTop: "22px",
    padding: "20px 22px",
    borderRadius: "12px",
    border: "1px solid #332e24",
    background: "#17150f",
    maxWidth: "820px",
  },
  panelHeader: {
    display: "flex",
    alignItems: "baseline",
    gap: "12px",
  },
  panelLabel: {
    fontSize: "12px",
    letterSpacing: "0.6px",
    textTransform: "uppercase",
    color: "#8d8371",
  },
  mono: {
    fontFamily: "Consolas, monospace",
    fontSize: "13px",
    color: "#cfc4ae",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "14px",
    marginTop: "16px",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    padding: "14px 16px",
    borderRadius: "10px",
    border: "1px solid #332e24",
    background: "#1d1a13",
  },
  cardLabel: {
    fontSize: "11px",
    letterSpacing: "0.6px",
    textTransform: "uppercase",
    color: "#8d8371",
  },
  cardValue: {
    fontSize: "20px",
    color: "#f7f2e8",
  },
  riskHigh: {
    alignSelf: "flex-start",
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #8a4434",
    color: "#f0a8a0",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  riskMedium: {
    alignSelf: "flex-start",
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #8a6a34",
    color: "#f0c27b",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  riskLow: {
    alignSelf: "flex-start",
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #3f6a5a",
    color: "#9fd8b8",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  riskNone: {
    alignSelf: "flex-start",
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #3f6a4a",
    color: "#a9e0a9",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  riskUnknown: {
    alignSelf: "flex-start",
    padding: "3px 10px",
    borderRadius: "999px",
    border: "1px solid #4a4232",
    color: "#bdb29c",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  notes: {
    margin: "16px 0 0",
    fontSize: "13px",
    lineHeight: 1.6,
    color: "#c9bea9",
  },
  empty: {
    margin: "18px 0 0",
    fontSize: "13px",
    color: "#8d8371",
  },
} satisfies Record<string, CSSProperties>;
