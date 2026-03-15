import React from 'react'
import { useApp } from '../App'
import { AlertTriangle, Shield, Activity, Zap, Server, Database, Eye } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

const STATUS_LABELS = {
  ubuntu_server: 'Ubuntu Server', python_agent: 'Python Agent',
  database: 'Database', fail2ban: 'Fail2ban', ai_engine: 'AI Engine',
}
const STATUS_ICONS = { ubuntu_server: Server, python_agent: Zap, database: Database, fail2ban: Shield, ai_engine: Eye }
const tt = { background: '#0d0d0d', border: '1px solid #1a1a1a', fontFamily: 'Share Tech Mono', fontSize: 10, color: '#e8e8e8' }

export default function Overview() {
  const { systemStatus, attacks, blockedIPs, packets } = useApp()
  const totalAttacks = attacks.length
  const activeThreats = attacks.filter(a => a.severity === 'critical' || a.severity === 'high').length
  const blockedCount = blockedIPs.length
  const suspPackets = packets.filter(p => p.suspicious).length

  const attacksByType = attacks.reduce((acc, a) => { acc[a.type] = (acc[a.type] || 0) + 1; return acc }, {})
  const typeChartData = Object.entries(attacksByType).slice(0, 6).map(([name, value]) => ({ name, value }))

  const sevData = [
    { name: 'Critical', value: attacks.filter(a => a.severity === 'critical').length },
    { name: 'High',     value: attacks.filter(a => a.severity === 'high').length },
    { name: 'Medium',   value: attacks.filter(a => a.severity === 'medium').length },
    { name: 'Low',      value: attacks.filter(a => a.severity === 'low').length },
  ]
  const sevColors = ['#ff4422', '#ff6b00', '#cc9900', '#444']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '14px', color: '#ff6b00', letterSpacing: '3px' }}>DASHBOARD OVERVIEW</h2>
          <div style={{ width: 32, height: 2, background: '#ff6b00', marginTop: '6px' }} />
        </div>
        <span className="badge badge-info">LIVE</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        <StatCard label="Total Attacks"   value={totalAttacks}  icon={AlertTriangle} sub="all events"      accent="#ff4422" />
        <StatCard label="Active Threats"  value={activeThreats} icon={Zap}           sub="high + critical" accent="#ff6b00" />
        <StatCard label="Blocked IPs"     value={blockedCount}  icon={Shield}        sub="total bans"      accent="#ff6b00" />
        <StatCard label="Suspicious Pkts" value={suspPackets}   icon={Activity}      sub="in buffer"       accent="#cc9900" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="cyber-card" style={{ padding: '18px' }}>
          <div className="section-header">System Health</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
            {Object.entries(systemStatus).map(([key, status]) => {
              const Icon = STATUS_ICONS[key] || Server
              const col = status === 'online' ? '#555' : status === 'warning' ? '#ff6b00' : '#cc2200'
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon size={13} color={col} />
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#555' }}>{STATUS_LABELS[key]}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div className={'status-dot ' + status} />
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: col, textTransform: 'uppercase' }}>{status}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="cyber-card" style={{ padding: '18px' }}>
          <div className="section-header">Severity Distribution</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ResponsiveContainer width={130} height={130}>
              <PieChart>
                <Pie data={sevData} cx="50%" cy="50%" innerRadius={32} outerRadius={55} dataKey="value" stroke="none">
                  {sevData.map((_, i) => <Cell key={i} fill={sevColors[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {sevData.map((s, i) => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: 6, height: 6, background: sevColors[i] }} />
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#555' }}>{s.name}</span>
                  </div>
                  <span style={{ fontFamily: 'Orbitron', fontSize: '11px', color: sevColors[i], fontWeight: 700 }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
        <div className="cyber-card" style={{ padding: '18px' }}>
          <div className="section-header">Live Network Activity</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={packets.slice(0, 30).map((_, i) => ({ t: i, v: Math.random() * 5 + 1 }))}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff6b00" stopOpacity={0.25}/><stop offset="95%" stopColor="#ff6b00" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis hide /><YAxis hide />
              <Tooltip contentStyle={tt} />
              <Area type="monotone" dataKey="v" stroke="#ff6b00" fill="url(#gA)" strokeWidth={1.5} name="Packets" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="cyber-card" style={{ padding: '18px' }}>
          <div className="section-header">Attack Types</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={typeChartData} layout="vertical" barSize={7}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{ fill: '#444', fontSize: 9 }} axisLine={false} tickLine={false} width={85} />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="value" fill="#ff6b00" radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="cyber-card" style={{ padding: '18px' }}>
        <div className="section-header">Recent Attack Events</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="cyber-table">
            <thead>
              <tr><th>ID</th><th>Type</th><th>Attacker IP</th><th>Target</th><th>Port</th><th>Severity</th><th>Time</th><th>Status</th></tr>
            </thead>
            <tbody>
              {attacks.slice(0, 8).map(a => (
                <tr key={a.id} className={a.severity === 'critical' ? 'critical' : a.severity === 'high' ? 'high' : ''}>
                  <td className="font-mono" style={{ color: '#ff6b00' }}>{a.id}</td>
                  <td style={{ color: '#e8e8e8' }}>{a.type}</td>
                  <td className="font-mono" style={{ color: '#ff4422' }}>{a.attacker_ip}</td>
                  <td className="font-mono">{a.target_ip}</td>
                  <td className="font-mono" style={{ color: '#ff6b00' }}>{a.port}</td>
                  <td><span className={'badge badge-' + a.severity}>{a.severity}</span></td>
                  <td className="font-mono" style={{ color: '#444' }}>{(a.timestamp || '').split(' ')[1] || a.timestamp}</td>
                  <td>
                    {a.blocked
                      ? <span style={{ color: '#555', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>✓ BLOCKED</span>
                      : <span style={{ color: '#ff6b00', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>⚡ ACTIVE</span>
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

function StatCard({ label, value, icon: Icon, sub, accent }) {
  return (
    <div className="cyber-card" style={{ padding: '18px', position: 'relative', overflow: 'hidden', borderColor: accent + '22' }}>
      <div className="corner-tl" style={{ borderColor: accent }} />
      <div className="corner-br" style={{ borderColor: accent }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <Icon size={16} color={accent} />
        <div style={{ width: 28, height: 28, border: '1px solid ' + accent + '33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={12} color={accent} />
        </div>
      </div>
      <div style={{ fontFamily: 'Orbitron', fontSize: '28px', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#444', textTransform: 'uppercase', letterSpacing: '1.5px', marginTop: '5px' }}>{label}</div>
      <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#333', marginTop: '3px' }}>{sub}</div>
    </div>
  )
}
