import { useState, useEffect } from "react";

export function PaydayCard() {
  const [cash, setCash] = useState("");
  const [payday, setPayday] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("daymark_payday") || "{}");
      if (saved.cash) setCash(saved.cash);
      if (saved.payday) setPayday(saved.payday);
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("daymark_payday", JSON.stringify({ cash, payday }));
  }, [cash, payday]);

  const amount = parseFloat(cash);
  let dailyText = "Enter your cash left and next payday";

  if (!Number.isNaN(amount) && amount >= 0 && payday) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${payday}T00:00:00`);
    const daysLeft = Math.max(
      1,
      Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    );
    const perDay = Math.floor(amount / daysLeft);
    dailyText = `R${perDay} / day max (${daysLeft} ${daysLeft === 1 ? "day" : "days"} left)`;
  }

  return (
    <section
      style={{
        padding: "16px",
        margin: "12px 0",
        borderRadius: "14px",
        border: "1px solid #2a2a2a",
        background: "#121212",
        color: "#ffffff",
      }}
    >
      <h1 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "6px" }}>
        Survive until payday.
      </h1>
      <p style={{ fontSize: "14px", opacity: 0.8, marginBottom: "12px" }}>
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
            onChange={(e) => setCash(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #444",
              background: "#1e1e1e",
              color: "#fff",
            }}
          />
        </label>

        <label style={{ display: "grid", gap: "4px", fontSize: "13px" }}>
          Next payday
          <input
            type="date"
            value={payday}
            onChange={(e) => setPayday(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #444",
              background: "#1e1e1e",
              color: "#fff",
            }}
          />
        </label>
      </div>

      <div style={{ fontSize: "22px", fontWeight: 800 }}>{dailyText}</div>
    </section>
  );
}
