import { useState, useEffect, type FormEvent } from "react";

type DebtItem = {
  id: string;
  direction: "owes_me" | "i_owe";
  person: string;
  total: number;
  paid: number;
  due: string;
};

const STORAGE_KEY = "daymark_owes_v1";

export function OwesCard() {
  const [items, setItems] = useState<DebtItem[]>([]);
  const [direction, setDirection] = useState<"owes_me" | "i_owe">("owes_me");
  const [person, setPerson] = useState("");
  const [total, setTotal] = useState("");
  const [paid, setPaid] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setItems(saved);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const cleanName = person.trim();
    const totalVal = parseFloat(total.replace(",", "."));
    const paidVal = paid.trim() ? parseFloat(paid.replace(",", ".")) : 0;

    if (!cleanName) {
      setError("Add a person's name.");
      return;
    }
    if (!Number.isFinite(totalVal) || totalVal <= 0) {
      setError("Enter a total above R0.");
      return;
    }
    if (!Number.isFinite(paidVal) || paidVal < 0) {
      setError("Paid amount cannot be negative.");
      return;
    }

    setItems((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        direction,
        person: cleanName,
        total: totalVal,
        paid: Math.min(totalVal, paidVal),
        due: due.trim(),
      },
      ...prev,
    ]);
    setPerson("");
    setTotal("");
    setPaid("");
    setDue("");
    setError("");
  }

  function addPayment(id: string, step: number) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, paid: Math.min(item.total, item.paid + step) }
          : item
      )
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section
      style={{
        padding: "18px",
        margin: "12px 0",
        borderRadius: "16px",
        background: "#1f4d3a",
        color: "#f7f4ec",
      }}
    >
      <h2 style={{ fontSize: "19px", fontWeight: 700, marginBottom: "4px" }}>
        Owes Me / I Owe
      </h2>
      <p style={{ fontSize: "13px", opacity: 0.85, marginBottom: "12px" }}>
        Track cash loans and part-payments on this phone.
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
        {(["owes_me", "i_owe"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setDirection(mode)}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.28)",
              background: direction === mode ? "#f7f4ec" : "rgba(0,0,0,0.2)",
              color: direction === mode ? "#1f4d3a" : "#f7f4ec",
              fontWeight: 700,
              fontSize: "13px",
            }}
          >
            {mode === "owes_me" ? "Owes me" : "I owe"}
          </button>
        ))}
      </div>

      <form onSubmit={handleAdd} style={{ display: "grid", gap: "8px" }}>
        <input
          type="text"
          placeholder="Name (e.g. Thandi)"
          value={person}
          onChange={(e) => setPerson(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.25)",
            background: "rgba(0,0,0,0.22)",
            color: "#fff",
          }}
        />
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="number"
            inputMode="decimal"
            placeholder="Total R (250)"
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(0,0,0,0.22)",
              color: "#fff",
            }}
          />
          <input
            type="number"
            inputMode="decimal"
            placeholder="Paid R (100)"
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(0,0,0,0.22)",
              color: "#fff",
            }}
          />
        </div>
        <input
          type="text"
          placeholder="Due (optional, e.g. Friday)"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.25)",
            background: "rgba(0,0,0,0.22)",
            color: "#fff",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "10px",
            borderRadius: "10px",
            border: "none",
            background: "#ea580c",
            color: "#fff",
            fontWeight: 700,
          }}
        >
          Save entry
        </button>
      </form>

      {error && (
        <p style={{ fontSize: "12px", color: "#fed7aa", marginTop: "6px" }}>
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div style={{ display: "grid", gap: "8px", marginTop: "14px" }}>
          {items.map((item) => {
            const left = Math.max(0, item.total - item.paid);
            const msg = encodeURIComponent(
              `Sharp ${item.person}, quick reminder about the R${left} balance${item.due ? ` due ${item.due}` : ""}.`
            );
            return (
              <div
                key={item.id}
                style={{
                  padding: "10px",
                  borderRadius: "10px",
                  background: "rgba(0,0,0,0.22)",
                  fontSize: "13px",
                }}
              >
                <div style={{ fontWeight: 700 }}>
                  {item.direction === "owes_me" ? "Owes me" : "I owe"}:{" "}
                  {item.person}
                </div>
                <div style={{ opacity: 0.85, margin: "2px 0 8px" }}>
                  Total R{item.total} · Paid R{item.paid} · Left R{left}
                  {item.due ? ` · Due ${item.due}` : ""}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {left > 0 && (
                    <button
                      type="button"
                      onClick={() => addPayment(item.id, Math.min(50, left))}
                      style={{
                        padding: "5px 9px",
                        borderRadius: "8px",
                        border: "1px solid rgba(255,255,255,0.3)",
                        background: "transparent",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      +R{Math.min(50, left)} paid
                    </button>
                  )}
                  {item.direction === "owes_me" && left > 0 && (
                    <a
                      href={`https://wa.me{msg}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: "5px 9px",
                        borderRadius: "8px",
                        background: "#f7f4ec",
                        color: "#1f4d3a",
                        fontWeight: 700,
                        fontSize: "12px",
                        textDecoration: "none",
                      }}
                    >
                      Remind on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    style={{
                      padding: "5px 9px",
                      borderRadius: "8px",
                      border: "none",
                      background: "rgba(255,255,255,0.14)",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
