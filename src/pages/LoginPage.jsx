import React, { useState } from 'react'
import { Shield, Eye, EyeOff, Cpu } from 'lucide-react'

const USERS = [
  { username: 'admin', password: 'admin123', role: 'Admin' },
  { username: 'analyst', password: 'analyst123', role: 'Security Analyst' },
  { username: 'viewer', password: 'viewer123', role: 'Viewer' },
]

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    await new Promise(r => setTimeout(r, 700))
    // Normalize common input issues from autofill/copy-paste.
    const normalizedUsername = username.trim().toLowerCase()
    const normalizedPassword = password.trim()
    const u = USERS.find(u => u.username.toLowerCase() === normalizedUsername && u.password === normalizedPassword)
    if (u) { onLogin(u) } else { setError('ACCESS DENIED — Invalid credentials') }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#000000', padding: '20px', position: 'relative',
    }}>
      {/* subtle grid */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(255,107,0,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,0,0.025) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 64, height: 64, border: '1px solid #ff6b00',
            background: 'rgba(255,107,0,0.08)', marginBottom: '20px',
          }}>
            <Shield size={28} color="#ff6b00" />
          </div>
          <h1 style={{
            fontFamily: 'Orbitron, monospace', fontSize: '24px', fontWeight: 900,
            letterSpacing: '6px', color: '#ff6b00',
          }}>JARVIS</h1>
          <div style={{ width: 40, height: 2, background: '#ff6b00', margin: '10px auto' }} />
          <p style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '10px', color: '#444', letterSpacing: '3px' }}>
            AI CYBER DEFENSE SYSTEM
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: '#0d0d0d', border: '1px solid #1a1a1a',
          padding: '32px', position: 'relative',
        }}>
          <div className="corner-tl" /><div className="corner-tr" />
          <div className="corner-bl" /><div className="corner-br" />

          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#333', letterSpacing: '2px', marginBottom: '6px' }}>
              TERMINAL ACCESS
            </div>
            <div style={{ fontFamily: 'Orbitron', fontSize: '11px', color: '#ff6b00', letterSpacing: '3px' }}>
              AUTHENTICATE
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#444', letterSpacing: '2px', display: 'block', marginBottom: '6px' }}>
                USER_ID
              </label>
              <input
                className="cyber-input"
                type="text" value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="enter username..." autoComplete="username" required
              />
            </div>

            <div>
              <label style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#444', letterSpacing: '2px', display: 'block', marginBottom: '6px' }}>
                PASSPHRASE
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="cyber-input"
                  type={showPw ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="enter passphrase..." autoComplete="current-password" required
                  style={{ paddingRight: '40px' }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#444', padding: '2px',
                }}>
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                style={{ accentColor: '#ff6b00', width: '12px', height: '12px' }} />
              <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#444' }}>REMEMBER SESSION</span>
            </label>

            {error && (
              <div style={{
                background: 'rgba(204,34,0,0.08)', border: '1px solid rgba(204,34,0,0.3)',
                padding: '10px 12px', fontFamily: 'Share Tech Mono', fontSize: '11px',
                color: '#ff4422', letterSpacing: '0.5px',
              }}>
                ⚠ {error}
              </div>
            )}

            <button type="submit" className="btn btn-orange" disabled={loading}
              style={{ justifyContent: 'center', padding: '13px', fontSize: '11px', letterSpacing: '3px', marginTop: '6px', width: '100%' }}>
              {loading
                ? <><Cpu size={13} style={{ animation: 'spin 1s linear infinite' }} /> AUTHENTICATING...</>
                : <><Shield size={13} /> INITIATE ACCESS</>
              }
            </button>
          </form>

          {/* Credentials hint */}
          <div style={{ marginTop: '20px', padding: '12px', background: '#080808', border: '1px solid #111' }}>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#333', letterSpacing: '1px', marginBottom: '8px' }}>
              DEMO ACCESS LEVELS:
            </div>
            {USERS.map(u => (
              <div key={u.username} style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#333', marginBottom: '3px', display: 'flex', gap: '10px' }}>
                <span style={{ color: '#ff6b00', minWidth: '60px' }}>{u.username}</span>
                <span>{u.password}</span>
                <span style={{ color: '#555' }}>[{u.role}]</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '14px', fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#222', letterSpacing: '1px' }}>
          JARVIS v2.4.1 — ENCRYPTED CONNECTION
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
