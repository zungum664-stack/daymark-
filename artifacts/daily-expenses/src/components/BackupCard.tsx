import { useState } from "react";

const BACKUP_KEYS = ["daymark_payday", "daymark_owes_v1"];

const fieldStyle = {
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  boxSizing: "border-box" as const,
  padding: "10px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.25)",
  background: "rgba(0,0,0,0.22)",
  color: "#fff",
  fontSize: "12px",
};

export function BackupCard() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("");

  function makeBackup() {
    const data: Record<string, string | null> = {};
    for (const key of BACKUP_KEYS) {
      data[key] = localStorage.getItem(key);
    }
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    setCode(encoded);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(encoded).catch(() => {});
    }
    setStatus("Backup code ready. Copy it or send it to yourself on WhatsApp.");
  }

  function restoreBackup() {
    try {
      const decoded = JSON.parse(
        decodeURIComponent(escape(atob(code.trim())))
      ) as Record<string, string | null>;
      for (const key of BACKUP_KEYS) {
        if (typeof decoded[key] === "string") {
          localStorage.setItem(key, decoded[key] as string);
        }
      }
      setStatus("Restored. Refresh the page to see your numbers.");
    } catch {
      setStatus("That backup code does not look valid.");
    }
  }

   const waHref = code
    ? "https:" +
      "//api." +
      "whatsapp.com" +
      "/send" +
      "?text=" +
      encodeURIComponent(`Daymark backup:\n${code}`)
    : "";
 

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
      <h2 style={{ fontSize: "19px", fontWeight: 700, marginBottom: "4px" }}>
        Backup &amp; Restore
      </h2>
      <p style={{ fontSize: "13px", opacity: 0.85, marginBottom: "12px" }}>
        Save your Daymark data to Notes or your own WhatsApp chat. Free, no account.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "10px" }}>
        <button
          type="button"
          onClick={makeBackup}
          style={{
            padding: "10px",
            borderRadius: "10px",
            border: "none",
            background: "#f7f4ec",
            color: "#1f4d3a",
            fontWeight: 700,
            fontSize: "13px",
          }}
        >
          Make backup
        </button>
        <button
          type="button"
          onClick={restoreBackup}
          style={{
            padding: "10px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.3)",
            background: "rgba(0,0,0,0.2)",
            color: "#f7f4ec",
            fontWeight: 700,
            fontSize: "13px",
          }}
        >
          Restore code
        </button>
      </div>

      <textarea
        rows={3}
        placeholder="Tap Make backup, or paste a saved code here to restore"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={fieldStyle}
      />

      {waHref && (
        <a
          href={waHref}
         
          style={{
            display: "block",
            textAlign: "center",
            marginTop: "8px",
            padding: "10px",
            borderRadius: "10px",
            background: "#ea580c",
            color: "#fff",
            fontWeight: 700,
            fontSize: "13px",
            textDecoration: "none",
          }}
        >
          Send backup to my WhatsApp
        </a>
      )}

      {status && (
        <p style={{ fontSize: "12px", marginTop: "8px", opacity: 0.9 }}>
          {status}
        </p>
      )}
    </section>
  );
}
