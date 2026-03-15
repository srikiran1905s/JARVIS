import React, { useState } from 'react'
import { useApp } from '../App'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Activity, Cpu, HardDrive, Wifi } from 'lucide-react'

export default function SystemMetrics() {
  const { metrics } = useApp()
  const [range, setRange] = useState('24h')

  const points = metrics.labels.map((l, i) => ({
    t: l,
    cpu: metrics.cpu[i],
    memory: metrics.memory[i],
    disk: metrics.disk[i],
    net_in: metrics.network_in[i],
    net_out: metrics.network_out[i],
  }))

  const sliced = range === '1h' ? points.slice(-4) : range === '7d' ? points : points

  const last = points[points.length - 1] || {}

  const gauges = [
    { label: 'CPU Usage', value: last.cpu || 45, color: '#ff6b00', icon: Cpu, unit: '%' },
    { label: 'Memory', value: last.memory || 60, color: '#00e5ff', icon: Activity, unit: '%' },
    { label: 'Disk', value: last.disk || 64, color: '#ffd700', icon: HardDrive, unit: '%' },
    { label: 'Network In', value: last.net_in || 32, color: '#00ff88', icon: Wifi, unit: 'Mbps' },
  ]

  const ttStyle = { background: '#111120', border: '1px solid #2a2a50', fontFamily: 'Share Tech Mono', fontSize: 10 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>SYSTEM METRICS</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            SERVER PERFORMANCE MONITORING — LIVE UPDATE
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['1h', '24h', '7d'].map(r => (
            <button key={r} className={`btn ${range === r ? 'btn-orange' : 'btn-ghost'} btn-sm`} onClick={() => setRange(r)}>{r}</button>
          ))}
        </div>
      </div>

      {/* Gauge cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        {gauges.map(g => (
          <div key={g.label} className="cyber-card" style={{ padding: '20px', borderColor: `${g.color}33` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <g.icon size={16} color={g.color} />
              <span style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#4a4a70', letterSpacing: '1px' }}>{g.label.toUpperCase()}</span>
            </div>
            <div style={{ fontFamily: 'Orbitron', fontSize: '28px', fontWeight: 800, color: g.color, marginBottom: '10px' }}>
              {g.value}<span style={{ fontSize: '12px' }}>{g.unit}</span>
            </div>
            <div className="progress-bar">
              <div className={`progress-fill progress-${g.color === '#ff6b00' ? 'orange' : g.color === '#00e5ff' ? 'cyan' : g.color === '#ffd700' ? 'red' : 'green'}`}
                style={{ width: `${Math.min(g.value, 100)}%` }} />
            </div>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#4a4a70', marginTop: '6px' }}>
              {g.value > 80 ? '⚠ HIGH USAGE' : g.value > 60 ? 'NORMAL' : 'OPTIMAL'}
            </div>
          </div>
        ))}
      </div>

      {/* CPU + Memory chart */}
      <div className="cyber-card" style={{ padding: '20px' }}>
        <div className="section-header">CPU & Memory Usage</div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={sliced}>
            <defs>
              <linearGradient id="gCpu2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff6b00" stopOpacity={0.3}/><stop offset="95%" stopColor="#ff6b00" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gMem2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3}/><stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e1e3a" strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
            <Tooltip contentStyle={ttStyle} />
            <Area type="monotone" dataKey="cpu" stroke="#ff6b00" fill="url(#gCpu2)" strokeWidth={2} name="CPU %" />
            <Area type="monotone" dataKey="memory" stroke="#00e5ff" fill="url(#gMem2)" strokeWidth={2} name="Memory %" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Disk + Network */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="cyber-card" style={{ padding: '20px' }}>
          <div className="section-header">Disk Usage</div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={sliced}>
              <CartesianGrid stroke="#1e1e3a" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} domain={[50, 100]} unit="%" />
              <Tooltip contentStyle={ttStyle} />
              <Line type="monotone" dataKey="disk" stroke="#ffd700" strokeWidth={2} dot={false} name="Disk %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="cyber-card" style={{ padding: '20px' }}>
          <div className="section-header">Network Bandwidth</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={sliced}>
              <defs>
                <linearGradient id="gNi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/><stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e1e3a" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#4a4a70', fontSize: 9 }} tickLine={false} axisLine={false} unit="M" />
              <Tooltip contentStyle={ttStyle} />
              <Area type="monotone" dataKey="net_in" stroke="#00ff88" fill="url(#gNi)" strokeWidth={2} name="In (Mbps)" />
              <Line type="monotone" dataKey="net_out" stroke="#bf5fff" strokeWidth={1.5} dot={false} name="Out (Mbps)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
