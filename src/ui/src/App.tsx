import { useState } from "react";
import type { CSSProperties } from "react";
import AddressScanner from "./components/AddressScanner";
import MigrationSteps from "./components/MigrationSteps";
import PanicTracker from "./components/PanicTracker";

type TabId = "scanner" | "migration" | "tracker";

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "scanner", label: "Scanner" },
  { id: "migration", label: "Migration" },
  { id: "tracker", label: "Tracker" },
];

export default function App() {
  const [tab, setTab] = useState<TabId>("scanner");

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Post-Quantum Wallet Auditor</h1>
          <p style={styles.subtitle}>
            Address scanner · migration guide · news correlation tracker
          </p>
        </div>
        <span style={styles.badge}>Read-only</span>
      </header>

      <nav style={styles.tabs}>
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            style={tab === item.id ? styles.tabActive : styles.tab}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main style={styles.content}>
        {tab === "scanner" && <AddressScanner />}
        {tab === "migration" && <MigrationSteps />}
        {tab === "tracker" && <PanicTracker />}
      </main>

      <footer style={styles.footer}>
        Community reference · the risk level is a heuristic, not an audit report
      </footer>
    </div>
  );
}

const styles = {
  app: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100%",
    padding: "28px 32px",
    boxSizing: "border-box",
    gap: "14px",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
  },
  title: {
    margin: 0,
    fontSize: "26px",
    letterSpacing: "0.4px",
    color: "#f7f2e8",
  },
  subtitle: {
    margin: "6px 0 0",
    fontSize: "13px",
    color: "#a99f8c",
  },
  badge: {
    padding: "4px 10px",
    borderRadius: "999px",
    border: "1px solid #4a4232",
    color: "#f0c27b",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },
  tabs: {
    display: "flex",
    gap: "8px",
    boxShadow: "inset 0 -1px 0 #332e24",
    padding: "0 0 10px 0",
  },
  tab: {
    padding: "8px 18px",
    borderRadius: "8px",
    border: "1px solid transparent",
    background: "transparent",
    color: "#a99f8c",
    fontSize: "14px",
    cursor: "pointer",
  },
  tabActive: {
    padding: "8px 18px",
    borderRadius: "8px",
    border: "1px solid #8a6a34",
    background: "#2a2214",
    color: "#fff4de",
    fontSize: "14px",
    cursor: "pointer",
  },
  content: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    fontSize: "11px",
    color: "#7d7566",
  },
} satisfies Record<string, CSSProperties>;
