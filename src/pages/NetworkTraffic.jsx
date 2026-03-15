import React, { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Search, Filter, RefreshCw, Download, AlertTriangle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

export default function NetworkTraffic() {
  const { packets } = useApp()
  const [search, setSearch] = useState('')
  const [filterProto, setFilterProto] = useState('ALL')
  const [filterPort, setFilterPort] = useState('')
  const [filterSusp, setFilterSusp] = useState(false)

  const protos = ['ALL', 'TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'SSH', 'DNS']

  const filtered = useMemo(() => {
    return packets.filter(p => {
      if (filterSusp && !p.suspicious) return false
      if (filterProto !== 'ALL' && p.protocol !== filterProto) return false
      if (filterPort && String(p.port) !== filterPort) return false
      if (search) {
        const q = search.toLowerCase()
        return p.src_ip.includes(q) || p.dst_ip.includes(q) || p.protocol.toLowerCase().includes(q)
      }
      return true
    })
  }, [packets, search, filterProto, filterPort, filterSusp])

  // Traffic sparkline — packets per last 20 ticks
  const sparkData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      t: i, count: packets.slice(i * 2, i * 2 + 2).length,
      susp: packets.slice(i * 2, i * 2 + 2).filter(p => p.suspicious).length,
    }))
  }, [packets])

  const protoDistrib = useMemo(() => {
    const map = {}
    packets.forEach(p => { map[p.protocol] = (map[p.protocol] || 0) + 1 })
    return Object.entries(map).map(([name, count]) => ({ name, count }))
  }, [packets])

  const exportCSV = () => {
    const rows = [['timestamp', 'src_ip', 'dst_ip', 'protocol', 'port', 'size', 'suspicious'],
      ...filtered.map(p => [p.timestamp, p.src_ip, p.dst_ip, p.protocol, p.port, p.size, p.suspicious])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'network_logs.csv'; a.click()
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>NETWORK TRAFFIC MONITOR</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            LIVE PACKET CAPTURE — {packets.length} PACKETS IN BUFFER
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-cyan btn-sm" onClick={exportCSV}><Download size={12} /> CSV</button>
          <div className="badge badge-info">LIVE</div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div className="cyber-card" style={{ padding: '16px' }}>
          <div className="section-header">Live Traffic Volume</div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={sparkData}>
              <defs>
                <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gSusp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff2244" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ff2244" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis hide />
              <YAxis hide />
              <Tooltip contentStyle={{ background: '#111120', border: '1px solid #2a2a50', fontFamily: 'Share Tech Mono', fontSize: 10 }} />
              <Area type="monotone" dataKey="count" stroke="#00e5ff" fill="url(#gNet)" strokeWidth={1.5} name="Packets" />
              <Area type="monotone" dataKey="susp" stroke="#ff2244" fill="url(#gSusp)" strokeWidth={1.5} name="Suspicious" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="cyber-card" style={{ padding: '16px' }}>
          <div className="section-header">Protocol Distribution</div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={protoDistrib} barSize={10}>
              <XAxis dataKey="name" tick={{ fill: '#4a4a70', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: '#111120', border: '1px solid #2a2a50', fontFamily: 'Share Tech Mono', fontSize: 10 }} />
              <Bar dataKey="count" fill="#ff6b00" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters */}
      <div className="cyber-card" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 200px' }}>
            <Search size={12} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#4a4a70' }} />
            <input className="cyber-input" placeholder="Search IP, protocol..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '28px' }} />
          </div>
          <select className="cyber-select" value={filterProto} onChange={e => setFilterProto(e.target.value)}>
            {protos.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <input className="cyber-input" placeholder="Port..." value={filterPort} onChange={e => setFilterPort(e.target.value)} style={{ width: '80px' }} />
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#8080a8', cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={filterSusp} onChange={e => setFilterSusp(e.target.checked)} style={{ accentColor: '#ff6b00' }} />
            SUSPICIOUS ONLY
          </label>
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>
            {filtered.length} results
          </span>
        </div>
      </div>

      {/* Packet table */}
      <div className="cyber-card" style={{ padding: '0' }}>
        <div style={{ overflowX: 'auto', maxHeight: '420px', overflowY: 'auto' }}>
          <table className="cyber-table">
            <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
              <tr>
                <th>Time</th>
                <th>Source IP</th>
                <th>Destination IP</th>
                <th>Protocol</th>
                <th>Port</th>
                <th>Size</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 100).map(p => (
                <tr key={p.id} style={p.suspicious ? { background: 'rgba(255,34,68,0.04)' } : {}}>
                  <td className="font-mono text-muted">{p.timestamp}</td>
                  <td className="font-mono" style={{ color: p.suspicious ? '#ff2244' : '#8080a8' }}>{p.src_ip}</td>
                  <td className="font-mono">{p.dst_ip}</td>
                  <td><span className="badge badge-info" style={{ fontSize: '9px', padding: '1px 6px' }}>{p.protocol}</span></td>
                  <td className="font-mono text-cyan">{p.port}</td>
                  <td className="font-mono text-muted">{p.size}B</td>
                  <td>
                    {p.suspicious
                      ? <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ff2244', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>
                          <AlertTriangle size={10} /> SUSPICIOUS
                        </span>
                      : <span style={{ color: '#4a4a70', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>NORMAL</span>
                    }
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
