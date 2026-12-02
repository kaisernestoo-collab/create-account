"use client";
import { useEffect, useState } from "react";

type User = { id: string; username: string; avatar: string | null };
export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"loading"|"username"|"code"|"done">("loading");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => {
      setUser(d.user || null);
      setStage(d.user ? "username" : "username");
    }).catch(() => setStage("username"));
  }, []);

  async function startVerification(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const r = await fetch("/api/register/start", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ username })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Gagal membuat permintaan.");
      setStage("code"); setMessage("Kode verifikasi dikirim melalui DM bot Discord. Periksa pesan pribadi kamu.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Terjadi kesalahan."); }
    finally { setBusy(false); }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const r = await fetch("/api/register/verify", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ code })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Verifikasi gagal.");
      setStage("done"); setMessage(`Pendaftaran UCP ${d.username} berhasil dibuat.`);
    } catch (err) { setMessage(err instanceof Error ? err.message : "Terjadi kesalahan."); }
    finally { setBusy(false); }
  }

  return <main className="shell">
    <nav className="nav"><div className="brand"><span className="brand-mark">N</span><span>NEXORA <small>ROLEPLAY</small></span></div><span className="nav-status"><i/> SYSTEM ONLINE</span></nav>
    <section className="hero">
      <div className="eyebrow"><span/> NEXORA USER CONTROL PANEL</div>
      <h1>Mulai perjalanan<br/><em>roleplay</em> kamu.</h1>
      <p className="intro">Buat akun UCP Nexora dengan proses verifikasi Discord yang aman dan praktis.</p>
      <div className="panel">
        <div className="panel-head"><div><span className="step-label">ACCOUNT REGISTRATION</span><h2>{stage === "code" ? "Verifikasi akun" : stage === "done" ? "Pendaftaran selesai" : "Daftar akun UCP"}</h2></div><span className="secure"> <b>◆</b> SECURE</span></div>
        {!user ? <div className="discord-box"><p>Hubungkan Discord untuk memulai pendaftaran.</p><a className="primary" href="/api/auth/login">Login dengan Discord <span>↗</span></a></div> :
          <div className="user-chip"><div className="avatar">{user.username.slice(0,1).toUpperCase()}</div><div><b>{user.username}</b><small>Discord terhubung</small></div><a href="/api/auth/logout">Keluar</a></div>}
        {user && stage === "username" && <form onSubmit={startVerification}>
          <label htmlFor="username">USERNAME UCP</label><input id="username" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Contoh: Nama_Pemain" minLength={3} maxLength={32} pattern="[A-Za-z0-9_]+" required/>
          <p className="hint">Gunakan 3–32 karakter: huruf, angka, dan garis bawah (_).</p>
          <button className="primary" disabled={busy}>{busy ? "Memproses..." : "Kirim kode verifikasi"} <span>→</span></button>
        </form>}
        {user && stage === "code" && <form onSubmit={verify}>
          <label htmlFor="code">KODE VERIFIKASI</label><input id="code" className="code-input" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" inputMode="numeric" maxLength={6} required/>
          <p className="hint">Masukkan 6 digit kode dari DM bot. Kode berlaku selama 5 menit.</p>
          <button className="primary" disabled={busy || code.length !== 6}>{busy ? "Memverifikasi..." : "Verifikasi & daftarkan"} <span>→</span></button>
          <button type="button" className="text-button" onClick={()=>{setStage("username");setCode("");setMessage("");}}>Kembali</button>
        </form>}
        {stage === "done" && <div className="success"><div className="check">✓</div><p>Akun UCP kamu berhasil didaftarkan.</p></div>}
        {message && <div className="notice">{message}</div>}
        <div className="panel-foot"><span>● ENCRYPTED SESSION</span><span>NEXORA RP © 2026</span></div>
      </div>
      <div className="features"><div><b>01</b><span>Discord authentication</span></div><div><b>02</b><span>One-time verification</span></div><div><b>03</b><span>Secure registration</span></div></div>
    </section>
    <footer>UNOFFICIAL REGISTRATION PORTAL · NEXORA ROLEPLAY</footer>
  </main>;
}
