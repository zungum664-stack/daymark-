import { useState, useEffect, type FormEvent } from "react";

type QuickEntry = {
  id: string;
  label: string;
  amount: number;
};

const QUICK_PRESETS: Array<[string, number]> = [
  ["Taxi", 25],
  ["Airtime", 29],
  ["Kota", 35],
  ["Send Home", 200],
];

const inputStyle = {
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  boxSizing: "border-box" as const,
  padding: "10px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.25)",
  background: "rgba(0,0,0,0.22)",
  color: "#fff",
};

export function PaydayCard() {
  const [cash, setCash] = useState("");
  const [payday, setPayday] = useState("");
  const [quickText, setQuickText] = useState("");
  const [quickError, setQuickError] = useState("");
  const [entries, setEntries] = useState<QuickEntry[]>([]);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("daymark_payday") || "{}");
      if (saved.cash) setCash(saved.cash);
      if (saved.payday) setPayday(saved.payday);
      if (Array.isArray(saved.entries)) setEntries(saved.entries);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "daymark_payday",
        JSON.stringify({ cash, payday, entries })
      );
    } catch {}
  }, [cash, payday, entries]);

  function loadDemoData() {
    const demoDate = new Date();
    demoDate.setDate(demoDate.getDate() + 16);
    setCash("1200");
    setPayday(demoDate.toISOString().split("T")[0]);
    setEntries([
      { id: "demo-1", label: "Taxi", amount: 25 },
      { id: "demo-2", label: "Airtime", amount: 29 },
      { id: "demo-3", label: "Kota", amount: 35 },
    ]);
    setIsDemo(true);
    setQuickError("");
  }

  function resetAll() {
    setCash("");
    setPayday("");
    setEntries([]);
    setIsDemo(false);
    setQuickError("");
    try {
      localStorage.removeItem("daymark_payday");
    } catch {}
  }

  function undoLastEntry() {
    setEntries((prev) => prev.slice(1));
  }

  function addEntry(label: string, amount: number) {
    setEntries((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label, amount },
      ...prev,
    ]);
    setQuickText("");
    setQuickError("");
  }

  function handleQuickSubmit(e: FormEvent) {
    e.preventDefault();
    const match = quickText.trim().match(/^(.+?)\s+r?(\d+(?:[.,]\d{1,2})?)$/i);
    if (!match) {
      setQuickError('Type like "taxi 25" or "mom 200"');
      return;
    }
    const label = match[1].trim();
    const value = parseFloat(match[2].replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setQuickError("Enter an amount above R0");
      return;
    }
    addEntry(label, value);
  }

  const startCash = parseFloat(cash);
  const loggedTotal = entries.reduce((sum, item) => sum + item.amount, 0);
  const remaining = !Number.isNaN(startCash)
    ? Math.max(0, startCash - loggedTotal)
    : null;

  let dailyText = "Enter your cash left and next payday";
  if (remaining !== null && payday) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${payday}T00:00:00`);
    const daysLeft = Math.max(
      1,
      Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    );
    const perDay = Math.floor(remaining / daysLeft);
    dailyText = `R${perDay} / day max (${daysLeft} ${daysLeft === 1 ? "day" : "days"} left)`;
  }

  const isEmpty = !cash && !payday && entries.length === 0;

  return (
    <section
      style={{
        boxSizing: "border-box",
        overflow: "hidden",
        padding: "18px",
        margin: "12px 0",
        borderRadius: "16px",
        background: "#1f4d3a",
        color: "#f7f4ec",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "8px",
          marginBottom: "4px",
        }}
      >
        <h1 style={{ fontSize: "20px", fontWeight: 700, margin: 0 }}>
          Survive until payday.
        </h1>

        {isEmpty ? (
          <button
            type="button"
            onClick={loadDemoData}
            style={{
              padding: "5px 10px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.35)",
              background: "#ea580c",
              color: "#fff",
              fontSize: "11px",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Try Demo
          </button>
        ) : (
          <button
            type="button"
            onClick={resetAll}
            style={{
              padding: "5px 10px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(0,0,0,0.25)",
              color: "#f7f4ec",
              fontSize: "11px",
              whiteSpace: "nowrap",
            }}
          >
            {isDemo ? "Clear Demo" : "Reset"}
          </button>
        )}
      </div>

      <p style={{ fontSize: "13px", opacity: 0.85, marginBottom: "12px" }}>
        Track taxi, airtime &amp; cash in Rands. No bank login.
      </p>

      <div style={{ display: "grid", gap: "10px", marginBottom: "12px" }}>
        <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
          Cash I have now (R)
          <input
            type="number"
            inputMode="decimal"
            placeholder="620"
            value={cash}
            onChange={(e) => {
              setCash(e.target.value);
              setIsDemo(false);
            }}
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
          Next payday
          <input
            type="date"
            value={payday}
            onChange={(e) => {
              setPayday(e.target.value);
              setIsDemo(false);
            }}
            style={inputStyle}
          />
        </label>
      </div>

      <div style={{ fontSize: "22px", fontWeight: 800, marginBottom: "4px" }}>
        {dailyText}
      </div>
      {remaining !== null && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "13px",
            opacity: 0.85,
            marginBottom: "12px",
          }}
        >
          <span>
            R{remaining.toFixed(0)} left after R{loggedTotal.toFixed(0)} quick-logged
          </span>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={undoLastEntry}
              style={{
                background: "transparent",
                border: "none",
                color: "#fed7aa",
                fontSize: "12px",
                textDecoration: "underline",
                padding: 0,
              }}
            >
              Undo last
            </button>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
        {QUICK_PRESETS.map(([label, amt]) => (
          <button
            key={label}
            type="button"
            onClick={() => addEntry(label, amt)}
            style={{
              padding: "6px 10px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.3)",
              background: "rgba(0,0,0,0.2)",
              color: "#f7f4ec",
              fontSize: "12px",
            }}
          >
            +{label} R{amt}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleQuickSubmit}
        style={{
          display: "flex",
          gap: "8px",
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        <input
          type="text"
          placeholder="taxi 25"
          value={quickText}
          onChange={(e) => setQuickText(e.target.value)}
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          type="submit"
          style={{
            padding: "10px 14px",
            borderRadius: "10px",
            border: "none",
            background: "#ea580c",
            color: "#fff",
            fontWeight: 700,
          }}
        >
          Log
        </button>
      </form>
      {quickError && (
        <p style={{ fontSize: "12px", color: "#fed7aa", marginTop: "6px" }}>
          {quickError}
        </p>
      )}
    </section>
  );
}
