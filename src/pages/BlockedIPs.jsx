import React, { useState } from 'react'
import { useApp } from '../App'
import { Shield, Plus, Unlock, Search, Download, AlertTriangle } from 'lucide-react'

export default function BlockedIPs() {
  const { blockedIPs, blockIP, unblockIP } = useApp()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newIP, setNewIP] = useState('')
  const [newReason, setNewReason] = useState('Manual Block')

  const filtered = blockedIPs.filter(b =>
    !search || b.ip.includes(search) || b.reason.toLowerCase().includes(search.toLowerCase())
  )

  const handleBlock = () => {
    if (!newIP) return
    blockIP(newIP, newReason)
    setNewIP(''); setNewReason('Manual Block'); setShowAdd(false)
  }

  const exportCSV = () => {
    const rows = [['ip', 'ban_time', 'reason', 'source', 'duration', 'attempts'],
      ...filtered.map(b => [b.ip, b.ban_time, b.reason, b.source, b.duration, b.attempts])]
    const el = document.createElement('a')
    el.href = 'data:text/csv,' + encodeURIComponent(rows.map(r => r.join(',')).join('\n'))
    el.download = 'blocked_ips.csv'; el.click()
  }

  const sourceColors = { Manual: '#bf5fff', Fail2ban: '#ff6b00' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>BLOCKED IP MANAGEMENT</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            {blockedIPs.length} IPs CURRENTLY BLOCKED
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-orange btn-sm" onClick={() => setShowAdd(!showAdd)}><Plus size={12} /> BLOCK IP</button>
          <button className="btn btn-cyan btn-sm" onClick={exportCSV}><Download size={12} /> CSV</button>
        </div>
      </div>

      {/* Add IP panel */}
      {showAdd && (
        <div className="cyber-card accent-orange" style={{ padding: '20px' }}>
          <div className="corner-tl" /><div className="corner-br" />
          <div className="section-header">Block New IP Address</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 180px' }}>
              <label style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70', display: 'block', marginBottom: '6px' }}>IP ADDRESS</label>
              <input className="cyber-input" placeholder="e.g. 192.168.1.100" value={newIP} onChange={e => setNewIP(e.target.value)} />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70', display: 'block', marginBottom: '6px' }}>REASON</label>
              <select className="cyber-select" style={{ width: '100%' }} value={newReason} onChange={e => setNewReason(e.target.value)}>
                {['Manual Block', 'SSH Brute Force', 'Port Scan', 'DoS Attempt', 'Suspicious Activity'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-red" onClick={handleBlock} disabled={!newIP}>
              <Shield size={14} /> CONFIRM BLOCK
            </button>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>CANCEL</button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
        {[
          { label: 'Total Blocked', value: blockedIPs.length, color: '#ff2244' },
          { label: 'Fail2ban', value: blockedIPs.filter(b => b.source === 'Fail2ban').length, color: '#ff6b00' },
          { label: 'Manual', value: blockedIPs.filter(b => b.source === 'Manual').length, color: '#bf5fff' },
          { label: 'Permanent', value: blockedIPs.filter(b => b.duration === 'Permanent').length, color: '#ffd700' },
        ].map(s => (
          <div key={s.label} className="cyber-card" style={{ padding: '16px', textAlign: 'center', borderColor: `${s.color}33` }}>
            <div style={{ fontFamily: 'Orbitron', fontSize: '22px', fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#4a4a70', marginTop: '4px', letterSpacing: '1px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="cyber-card" style={{ padding: '12px 16px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={12} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#4a4a70' }} />
          <input className="cyber-input" placeholder="Search IP or reason..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '28px' }} />
        </div>
      </div>

      {/* Table */}
      <div className="cyber-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="cyber-table">
            <thead>
              <tr>
                <th>#</th><th>IP Address</th><th>Ban Time</th><th>Reason</th>
                <th>Source</th><th>Duration</th><th>Attempts</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => (
                <tr key={b.id}>
                  <td className="font-mono text-muted">{i + 1}</td>
                  <td className="font-mono" style={{ color: '#ff2244', fontWeight: 600 }}>{b.ip}</td>
                  <td className="font-mono text-muted" style={{ fontSize: '11px' }}>{b.ban_time}</td>
                  <td style={{ color: '#e0e0ff' }}>{b.reason}</td>
                  <td>
                    <span style={{
                      fontFamily: 'Share Tech Mono', fontSize: '10px', padding: '2px 8px',
                      border: `1px solid ${sourceColors[b.source] || '#4a4a70'}`,
                      color: sourceColors[b.source] || '#4a4a70',
                      background: `${sourceColors[b.source] || '#4a4a70'}22`,
                    }}>{b.source}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: b.duration === 'Permanent' ? '#ffd700' : '#8080a8' }}>
                      {b.duration}
                    </span>
                  </td>
                  <td className="font-mono text-cyan">{b.attempts}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => unblockIP(b.id)}>
                      <Unlock size={10} /> UNBAN
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
