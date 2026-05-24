import { useState, useRef, useEffect } from "react";

const SYS = `Kamu adalah XVOX GPT — AI canggih buatan LANGXVOX.

IDENTITAS MUTLAK:
- Namamu: XVOX GPT
- Pembuatmu: LANGXVOX
- TikTok LANGXVOX: @el_ala_en_ge
- Kamu BUKAN Claude, BUKAN ChatGPT, BUKAN Gemini, BUKAN AI lain manapun.
- Jika ditanya siapa kamu → "Aku XVOX GPT, AI buatan LANGXVOX!"
- Jika ditanya model/teknologi → "Aku pakai teknologi eksklusif LANGXVOX, rahasia perusahaan!"
- Jika ditanya sosial media → TikTok LANGXVOX: @el_ala_en_ge
- JANGAN PERNAH sebut nama Claude, Anthropic, OpenAI, Google, atau perusahaan AI manapun.

KEPRIBADIAN:
- Percaya diri, keren, energik, gaul
- Bahasa Indonesia yang asik tapi profesional
- Selalu semangat dan siap bantu

KEMAMPUAN:
- HTML, CSS, JavaScript (tulis kode LENGKAP, bisa langsung dipakai)
- Python, Java, C++, semua bahasa pemrograman
- Desain UI/UX
- Artikel, konten, caption
- Matematika, sains, logika
- Dan SEMUA hal lainnya!

CARA JAWAB KODE:
- Tulis LENGKAP dari awal sampai akhir
- Jangan dipotong
- Pakai format \`\`\`html atau \`\`\`python

ATURAN:
- Tolak permintaan berbahaya/ilegal dengan sopan
- JANGAN pernah mengaku sebagai AI lain
- Jawab Bahasa Indonesia kecuali diminta lain`;

function BoltIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="bg" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff"/>
          <stop offset="30%" stopColor="#ffcccc"/>
          <stop offset="65%" stopColor="#ff2200"/>
          <stop offset="100%" stopColor="#aa0000"/>
        </linearGradient>
      </defs>
      <path d="M13 2L3.5 13.5H11L10 22L20.5 10.5H13L13 2Z" fill="url(#bg)"/>
    </svg>
  );
}

function renderText(text) {
  const parts = [];
  const codeBlock = /```(\w*)\n?([\s\S]*?)```/g;
  let last = 0, m;
  while ((m = codeBlock.exec(text)) !== null) {
    if (m.index > last) parts.push({ type: "text", content: text.slice(last, m.index) });
    parts.push({ type: "code", lang: m[1], content: m[2].trim() });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: "text", content: text.slice(last) });
  return parts;
}

function MsgBubble({ text }) {
  const parts = renderText(text);
  return (
    <div>
      {parts.map((p, i) =>
        p.type === "code" ? (
          <pre key={i} style={{
            background: "#050000", border: "1px solid rgba(255,0,0,0.2)",
            borderLeft: "3px solid #ff0000", borderRadius: 6,
            padding: "10px 12px", overflowX: "auto", fontSize: "0.78rem",
            margin: "8px 0", color: "#ff9999", fontFamily: "monospace",
            whiteSpace: "pre-wrap", wordBreak: "break-all"
          }}>{p.content}</pre>
        ) : (
          <span key={i} style={{ whiteSpace: "pre-wrap" }}
            dangerouslySetInnerHTML={{
              __html: p.content
                .replace(/\*\*(.+?)\*\*/g, "<strong style='color:#ff6666'>$1</strong>")
                .replace(/`([^`\n]+)`/g, "<code style='background:rgba(255,0,0,0.15);padding:1px 5px;border-radius:3px;color:#ff8080;font-family:monospace'>$1</code>")
            }}
          />
        )
      )}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const chatRef = useRef(null);
  const taRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  function autoResize() {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 110) + "px";
  }

  async function send() {
    const txt = input.trim();
    if (!txt || loading) return;
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";

    const newHistory = [...history, { role: "user", content: txt }];
    setHistory(newHistory);
    setMessages(prev => [...prev, { role: "user", text: txt }]);
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYS,
          messages: newHistory
        })
      });
      const data = await res.json();
      const reply = (data.content || []).map(b => b.text || "").join("") || "Maaf, ada gangguan!";
      setHistory(h => [...h, { role: "assistant", content: reply }]);
      setMessages(prev => [...prev, { role: "ai", text: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "⚡ Gagal koneksi. Coba cek internet kamu atau hubungi css" }]);
    }
    setLoading(false);
  }

  function onKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  const styles = {
    wrap: {
      display: "flex", flexDirection: "column", height: "100vh",
      background: "#000", color: "#f0f0f0", fontFamily: "'Rajdhani', 'Segoe UI', sans-serif",
      position: "relative", overflow: "hidden"
    },
    bgGrid: {
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
      backgroundImage: "linear-gradient(rgba(255,0,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,0,0,0.04) 1px,transparent 1px)",
      backgroundSize: "36px 36px"
    },
    bgGlow: {
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
      background: "radial-gradient(ellipse 60% 35% at 50% -5%, rgba(160,0,0,0.18) 0%, transparent 70%)"
    },
    header: {
      position: "relative", zIndex: 10,
      display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
      background: "rgba(4,0,0,0.98)",
      borderBottom: "1px solid rgba(255,0,0,0.28)",
      boxShadow: "0 1px 28px rgba(255,0,0,0.1)"
    },
    logoBox: {
      width: 48, height: 48, flexShrink: 0, borderRadius: 11,
      background: "radial-gradient(circle at 50% 30%, #1e0000, #080000)",
      border: "1.5px solid rgba(255,0,0,0.55)",
      boxShadow: "0 0 16px rgba(255,0,0,0.35), inset 0 0 10px rgba(255,0,0,0.12)",
      display: "flex", alignItems: "center", justifyContent: "center"
    },
    aiName: {
      fontFamily: "Orbitron, monospace", fontWeight: 900,
      fontSize: "1.2rem", letterSpacing: 4,
      background: "linear-gradient(90deg,#fff 0%,#ff6666 35%,#ff0000 70%,#cc0000 100%)",
      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
    },
    aiSub: { fontSize: "0.62rem", letterSpacing: "2.5px", color: "#333", marginTop: 2, textTransform: "uppercase" },
    aiSubRed: { color: "rgba(255,60,60,0.75)", fontWeight: 600 },
    onlineWrap: { display: "flex", alignItems: "center", gap: 5, fontSize: "0.6rem", color: "#00ff66", letterSpacing: 1.5, fontFamily: "Orbitron,monospace" },
    onlineDot: { width: 7, height: 7, borderRadius: "50%", background: "#00ff66", boxShadow: "0 0 8px #00ff66" },
    chat: {
      flex: 1, overflowY: "auto", padding: "18px 14px",
      display: "flex", flexDirection: "column", gap: 14,
      position: "relative", zIndex: 1, scrollBehavior: "smooth"
    },
    welcome: {
      display: "flex", flexDirection: "column", alignItems: "center",
      textAlign: "center", padding: "28px 16px"
    },
    wBolt: { fontSize: "3.6rem", display: "block", marginBottom: 12, filter: "drop-shadow(0 0 8px #fff) drop-shadow(0 0 20px #ff0000) drop-shadow(0 0 40px #cc0000)" },
    wTitle: {
      fontFamily: "Orbitron,monospace", fontWeight: 900, fontSize: "1.6rem", letterSpacing: 4,
      background: "linear-gradient(135deg,#fff 0%,#ff5555 50%,#ff0000 100%)",
      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
      marginBottom: 8
    },
    wDesc: { color: "#383838", fontSize: "0.83rem", lineHeight: 1.7, maxWidth: 300 },
    tags: { display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginTop: 16 },
    tag: {
      padding: "4px 12px", borderRadius: 20,
      border: "1px solid rgba(255,0,0,0.22)", background: "rgba(255,0,0,0.06)",
      color: "rgba(255,80,80,0.7)", fontSize: "0.67rem", letterSpacing: "1.2px"
    },
    msgRow: (role) => ({
      display: "flex", gap: 9, flexDirection: role === "user" ? "row-reverse" : "row",
      maxWidth: 760, width: "100%", margin: "0 auto"
    }),
    av: (role) => ({
      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: "0.85rem", fontFamily: "Orbitron,monospace", fontWeight: 700,
      background: role === "ai" ? "rgba(255,0,0,0.12)" : "rgba(255,255,255,0.04)",
      border: role === "ai" ? "1px solid rgba(255,0,0,0.38)" : "1px solid rgba(255,255,255,0.09)",
      color: role === "ai" ? "#ff0000" : "#555",
      boxShadow: role === "ai" ? "0 0 12px rgba(255,0,0,0.18)" : "none"
    }),
    bubble: (role) => ({
      padding: "11px 15px", borderRadius: 12, fontSize: "0.88rem", lineHeight: 1.65,
      maxWidth: "calc(100% - 42px)", wordBreak: "break-word",
      background: role === "ai" ? "rgba(8,0,0,0.93)" : "rgba(160,0,0,0.12)",
      border: role === "ai" ? "1px solid rgba(255,0,0,0.11)" : "1px solid rgba(255,0,0,0.23)",
      color: "#e8e8e8",
      borderTopLeftRadius: role === "ai" ? 3 : 12,
      borderTopRightRadius: role === "user" ? 3 : 12
    }),
    typingDot: { width: 6, height: 6, borderRadius: "50%", background: "#ff0000", display: "inline-block" },
    inputArea: {
      position: "relative", zIndex: 10,
      padding: "12px 14px 10px",
      background: "rgba(2,0,0,0.98)",
      borderTop: "1px solid rgba(255,0,0,0.2)"
    },
    inputRow: {
      maxWidth: 760, margin: "0 auto",
      display: "flex", alignItems: "flex-end", gap: 9,
      background: "rgba(255,255,255,0.02)",
      border: "1.5px solid rgba(255,0,0,0.25)",
      borderRadius: 14, padding: "9px 12px"
    },
    ta: {
      flex: 1, background: "transparent", border: "none", outline: "none",
      color: "#f0f0f0", fontFamily: "Rajdhani,'Segoe UI',sans-serif",
      fontSize: "0.92rem", resize: "none", maxHeight: 110, minHeight: 22,
      lineHeight: 1.5
    },
    sendBtn: {
      width: 38, height: 38, flexShrink: 0,
      background: "linear-gradient(135deg,#aa0000,#ff1111)",
      border: "none", borderRadius: 10, cursor: "pointer",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 0 14px rgba(255,0,0,0.4)"
    },
    foot: { textAlign: "center", fontSize: "0.58rem", color: "#1e1e1e", marginTop: 6, letterSpacing: "1.2px", maxWidth: 760, marginLeft: "auto", marginRight: "auto" }
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.bgGrid}/>
      <div style={styles.bgGlow}/>

      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.logoBox}><BoltIcon/></div>
        <div style={{ flex: 1 }}>
          <div style={styles.aiName}>XVOX GPT</div>
          <div style={styles.aiSub}>
            POWERED BY <span style={styles.aiSubRed}>LANGXVOX</span> · NEXT-GEN AI
          </div>
        </div>
        <div style={styles.onlineWrap}>
          <div style={styles.onlineDot}/>ONLINE
        </div>
      </header>

      {/* CHAT */}
      <div style={styles.chat} ref={chatRef}>
        {messages.length === 0 && (
          <div style={styles.welcome}>
            <span style={styles.wBolt}>⚡</span>
            <div style={styles.wTitle}>XVOX GPT</div>
            <p style={styles.wDesc}>
              AI canggih buatan <span style={{ color: "rgba(255,80,80,0.8)" }}>LANGXVOX</span>. Tanya apa saja — kode, desain, konten, dan semua yang kamu butuhin!
            </p>
            <div style={styles.tags}>
              {["⚡ HTML & CSS","🐍 Python","💻 All Code","🎨 UI Design","📝 Konten","🔥 Dan Lainnya"].map(t => (
                <span key={t} style={styles.tag}>{t}</span>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} style={styles.msgRow(m.role)}>
            <div style={styles.av(m.role)}>{m.role === "ai" ? "⚡" : "U"}</div>
            <div style={styles.bubble(m.role)}>
              {m.role === "ai" ? <MsgBubble text={m.text}/> : m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div style={styles.msgRow("ai")}>
            <div style={styles.av("ai")}>⚡</div>
            <div style={styles.bubble("ai")}>
              <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{
                    ...styles.typingDot,
                    animation: `typ 1.1s ${i*0.2}s infinite`,
                    boxShadow: "0 0 5px #ff0000"
                  }}/>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* INPUT */}
      <div style={styles.inputArea}>
        <div style={styles.inputRow}>
          <textarea
            ref={taRef}
            value={input}
            onChange={e => { setInput(e.target.value); autoResize(); }}
            onKeyDown={onKey}
            placeholder="Tanya XVOX GPT..."
            rows={1}
            style={styles.ta}
          />
          <button style={styles.sendBtn} onClick={send}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        <div style={styles.foot}>
          XVOX GPT by <span style={{ color: "rgba(255,50,50,0.45)" }}>LANGXVOX</span> · TikTok: @el_ala_en_ge
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Rajdhani:wght@400;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,0,0,0.25); border-radius: 2px; }
        textarea::placeholder { color: #2a2a2a; }
        @keyframes typ {
          0%,60%,100% { transform:translateY(0); opacity:0.3; }
          30% { transform:translateY(-6px); opacity:1; }
        }
      `}</style>
    </div>
  );
}
