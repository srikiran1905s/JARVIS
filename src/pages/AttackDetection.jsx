import React, { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Search, Download, Shield, AlertTriangle, Filter } from 'lucide-react'

const SEV_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }

export default function AttackDetection() {
  const { attacks, blockIP, aiAnalysis } = useApp()
  const [search, setSearch] = useState('')
  const [filterSev, setFilterSev] = useState('ALL')
  const [filterType, setFilterType] = useState('ALL')
  const [sortBy, setSortBy] = useState('time')
  const [page, setPage] = useState(0)
  const PAGE = 15

  const types = useMemo(() => ['ALL', ...new Set(attacks.map(a => a.type))], [attacks])

  const filtered = useMemo(() => {
    let res = attacks.filter(a => {
      if (filterSev !== 'ALL' && a.severity !== filterSev) return false
      if (filterType !== 'ALL' && a.type !== filterType) return false
      if (search) {
        const q = search.toLowerCase()
        return a.attacker_ip.includes(q) || a.type.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)
      }
      return true
    })
    if (sortBy === 'severity') res = [...res].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity])
    return res
  }, [attacks, search, filterSev, filterType, sortBy])

  const paginated = filtered.slice(page * PAGE, page * PAGE + PAGE)
  const pages = Math.ceil(filtered.length / PAGE)

  const exportCSV = () => {
    const rows = [['id', 'type', 'attacker_ip', 'target_ip', 'port', 'severity', 'timestamp', 'blocked'],
      ...filtered.map(a => [a.id, a.type, a.attacker_ip, a.target_ip, a.port, a.severity, a.timestamp, a.blocked])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const el = document.createElement('a'); el.href = 'data:text/csv,' + encodeURIComponent(csv)
    el.download = 'attacks.csv'; el.click()
  }

  const exportJSON = () => {
    const el = document.createElement('a')
    el.href = 'data:application/json,' + encodeURIComponent(JSON.stringify(filtered, null, 2))
    el.download = 'attacks.json'; el.click()
  }

  const critCount = attacks.filter(a => a.severity === 'critical').length
  const highCount = attacks.filter(a => a.severity === 'high').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>ATTACK DETECTION</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            {attacks.length} EVENTS LOGGED — {critCount} CRITICAL, {highCount} HIGH
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-cyan btn-sm" onClick={exportCSV}><Download size={12} /> CSV</button>
          <button className="btn btn-ghost btn-sm" onClick={exportJSON}><Download size={12} /> JSON</button>
        </div>
      </div>

      {/* Severity summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {['critical', 'high', 'medium', 'low'].map(s => {
          const count = attacks.filter(a => a.severity === s).length
          const colors = { critical: '#ff2244', high: '#ff8c00', medium: '#ffd700', low: '#00ff88' }
          return (
            <div key={s} className="cyber-card" style={{ padding: '16px', textAlign: 'center', borderColor: `${colors[s]}33`, cursor: 'pointer' }}
              onClick={() => setFilterSev(filterSev === s ? 'ALL' : s)}>
              <div style={{ fontFamily: 'Orbitron', fontSize: '24px', fontWeight: 800, color: colors[s] }}>{count}</div>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>{s}</div>
              {filterSev === s && <div style={{ width: '100%', height: 2, background: colors[s], marginTop: '8px', boxShadow: `0 0 6px ${colors[s]}` }} />}
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="cyber-card" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 200px' }}>
            <Search size={12} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#4a4a70' }} />
            <input className="cyber-input" placeholder="Search IP, attack type, ID..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '28px' }} />
          </div>
          <select className="cyber-select" value={filterSev} onChange={e => setFilterSev(e.target.value)}>
            {['ALL', 'critical', 'high', 'medium', 'low'].map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
          </select>
          <select className="cyber-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="cyber-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="time">Sort: Time</option>
            <option value="severity">Sort: Severity</option>
          </select>
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>{filtered.length} results</span>
        </div>
      </div>

      {/* Table */}
      <div className="cyber-card">
        <div style={{ overflowX: 'auto', maxHeight: '480px', overflowY: 'auto' }}>
          <table className="cyber-table">
            <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
              <tr>
                <th>ID</th><th>Attack Type</th><th>Attacker IP</th><th>Target IP</th>
                <th>Port</th><th>Severity</th><th>Timestamp</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(a => (
                <tr key={a.id} className={a.severity === 'critical' ? 'critical' : a.severity === 'high' ? 'high' : ''}>
                  <td className="font-mono text-orange">{a.id}</td>
                  <td style={{ color: '#e0e0ff' }}>{a.type}</td>
                  <td className="font-mono" style={{ color: '#ff2244' }}>{a.attacker_ip}</td>
                  <td className="font-mono">{a.target_ip}</td>
                  <td className="font-mono text-cyan">{a.port}</td>
                  <td><span className={`badge badge-${a.severity}`}>{a.severity}</span></td>
                  <td className="font-mono text-muted" style={{ fontSize: '11px' }}>{a.timestamp}</td>
                  <td>
                    {a.blocked
                      ? <span style={{ color: '#00ff88', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>✓ BLOCKED</span>
                      : <span style={{ color: '#ff8c00', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>⚡ ACTIVE</span>
                    }
                  </td>
                  <td>
                    {!a.blocked && (
                      <button className="btn btn-red btn-sm" onClick={() => blockIP(a.attacker_ip, a.type)}>
                        <Shield size={10} /> BLOCK
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {pages > 1 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>
              Page {page + 1} / {pages}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>PREV</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page === pages - 1}>NEXT</button>
          </div>
        )}
      </div>
    </div>
  )
}
