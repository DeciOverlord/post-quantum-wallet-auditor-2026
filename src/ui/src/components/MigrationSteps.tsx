import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { API_BASE, fetchJson } from "../api";
import type { MigrationStep } from "../types";

export default function MigrationSteps() {
  const [steps, setSteps] = useState<MigrationStep[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchJson<MigrationStep[]>(`${API_BASE}/api/migration`);

        if (active) {
          setSteps(data);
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

  return (
    <section>
      <h2 style={styles.title}>Migration guide</h2>
      <p style={styles.intro}>
        The order to move funds out of a legacy address and into a
        post-quantum wallet. Every step happens in a wallet you control; this
        helper only shows the plan.
      </p>

      {error && <p style={styles.error}>{error}</p>}

      {!error && steps.length === 0 && (
        <p style={styles.empty}>Loading the guide…</p>
      )}

      <ol style={styles.list}>
        {steps.map((item) => (
          <li key={item.step} style={styles.row}>
            <span style={styles.number}>{item.step}</span>

            <div style={styles.body}>
              <p style={styles.description}>{item.description}</p>

              <div style={styles.tools}>
                {item.tools.map((tool) => (
                  <span key={tool} style={styles.tool}>
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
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
    margin: "0 0 14px",
    fontSize: "13px",
    color: "#f0a8a0",
  },
  empty: {
    margin: "0 0 14px",
    fontSize: "13px",
    color: "#8d8371",
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxWidth: "820px",
  },
  row: {
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
    padding: "16px 18px",
    borderRadius: "12px",
    border: "1px solid #332e24",
    background: "#17150f",
  },
  number: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "30px",
    height: "30px",
    borderRadius: "999px",
    border: "1px solid #6b5429",
    background: "#2a2214",
    color: "#f0c27b",
    fontSize: "13px",
    fontWeight: 600,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  description: {
    margin: 0,
    fontSize: "13px",
    lineHeight: 1.6,
    color: "#d6ccb8",
  },
  tools: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginTop: "10px",
  },
  tool: {
    padding: "3px 9px",
    borderRadius: "999px",
    border: "1px solid #4a4232",
    color: "#a99f8c",
    fontSize: "11px",
  },
} satisfies Record<string, CSSProperties>;
