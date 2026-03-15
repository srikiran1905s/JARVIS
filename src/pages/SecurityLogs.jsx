import React, { useState } from 'react'
import { useApp } from '../App'
import { FileText, Search, User, Lock, AlertTriangle, CheckCircle } from 'lucide-react'

export default function SecurityLogs() {
  const { sshLogs, userActivity } = useApp()
  const [tab, setTab] = useState('ssh')
  const [search, setSearch] = useState('')

  const sshFiltered = sshLogs.filter(l =>
    !search || l.src_ip.includes(search) || l.user.includes(search) || l.msg.toLowerCase().includes(search.toLowerCase())
  )

  const typeIcons = {
    failed: <AlertTriangle size={12} color="#ff2244" />,
    success: <CheckCircle size={12} color="#00ff88" />,
    root_attempt: <AlertTriangle size={12} color="#ffd700" />,
  }
  const typeColors = { failed: '#ff2244', success: '#00ff88', root_attempt: '#ffd700' }
  const actColors = { block: '#ff2244', export: '#00e5ff', settings: '#ffd700', ai: '#bf5fff' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>SECURITY LOGS</h2>
        <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
          SSH ACCESS LOGS & USER ACTIVITY RECORDS
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid var(--border)' }}>
        {[{ key: 'ssh', label: 'SSH Logs' }, { key: 'activity', label: 'User Activity' }].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            background: tab === t.key ? 'rgba(255,107,0,0.08)' : 'transparent',
            border: 'none', borderBottom: `2px solid ${tab === t.key ? '#ff6b00' : 'transparent'}`,
            padding: '10px 20px', cursor: 'pointer',
            fontFamily: 'Orbitron', fontSize: '11px', letterSpacing: '1px',
            color: tab === t.key ? '#ff6b00' : '#4a4a70',
            transition: 'all 0.15s',
          }}>{t.label.toUpperCase()}</button>
        ))}
      </div>

      {/* Search */}
      <div className="cyber-card" style={{ padding: '12px 16px' }}>
        <div style={{ position: 'relative', maxWidth: '360px' }}>
          <Search size={12} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#4a4a70' }} />
          <input className="cyber-input" placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '28px' }} />
        </div>
      </div>

      {tab === 'ssh' && (
        <div className="cyber-card">
          <div style={{ overflowX: 'auto' }}>
            <table className="cyber-table">
              <thead>
                <tr><th>Time</th><th>Type</th><th>User</th><th>Source IP</th><th>Message</th></tr>
              </thead>
              <tbody>
                {sshFiltered.map((l, i) => (
                  <tr key={i}>
                    <td className="font-mono text-muted">{l.time}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {typeIcons[l.type]}
                        <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: typeColors[l.type], textTransform: 'uppercase' }}>
                          {l.type.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="font-mono" style={{ color: '#e0e0ff' }}>{l.user}</td>
                    <td className="font-mono" style={{ color: l.type !== 'success' ? '#ff2244' : '#00ff88' }}>{l.src_ip}</td>
                    <td style={{ color: '#8080a8', fontSize: '12px' }}>{l.msg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'activity' && (
        <div className="cyber-card">
          <div style={{ overflowX: 'auto' }}>
            <table className="cyber-table">
              <thead>
                <tr><th>Time</th><th>User</th><th>Action</th><th>Type</th></tr>
              </thead>
              <tbody>
                {userActivity.map((a, i) => (
                  <tr key={i}>
                    <td className="font-mono text-muted">{a.time}</td>
                    <td className="font-mono text-orange">{a.user}</td>
                    <td style={{ color: '#e0e0ff' }}>{a.action}</td>
                    <td>
                      <span style={{
                        fontFamily: 'Share Tech Mono', fontSize: '10px', padding: '2px 8px',
                        border: `1px solid ${actColors[a.type] || '#4a4a70'}44`,
                        color: actColors[a.type] || '#4a4a70',
                        background: `${actColors[a.type] || '#4a4a70'}11`,
                        textTransform: 'uppercase',
                      }}>{a.type}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
