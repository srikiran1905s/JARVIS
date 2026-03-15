import React from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Network, AlertTriangle, Brain, Shield, Activity,
  FileText, Radio, Cpu, Settings, LogOut, Bell, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { useApp } from '../App'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/network', label: 'Network Traffic', icon: Network },
  { to: '/attacks', label: 'Attack Detection', icon: AlertTriangle },
  { to: '/ai-analysis', label: 'AI Analysis', icon: Brain },
  { to: '/blocked-ips', label: 'Blocked IPs', icon: Shield },
  { to: '/metrics', label: 'System Metrics', icon: Activity },
  { to: '/logs', label: 'Security Logs', icon: FileText },
  { to: '/events', label: 'Event Stream', icon: Radio },
  { to: '/agents', label: 'Agent Status', icon: Cpu },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function DashboardLayout() {
  const { currentUser, logout, alertCount, apiLatency } = useApp()
  const [collapsed, setCollapsed] = React.useState(false)
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? '52px' : '210px',
        background: '#080808',
        borderRight: '1px solid #141414',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s', overflow: 'hidden', flexShrink: 0,
      }}>
        {/* Brand */}
        <div style={{
          padding: collapsed ? '14px 0' : '16px 18px',
          borderBottom: '1px solid #141414',
          display: 'flex', alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          minHeight: '56px',
        }}>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: 'Orbitron', fontSize: '13px', fontWeight: 900, color: '#ff6b00', letterSpacing: '3px' }}>JARVIS</div>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '8px', color: '#333', letterSpacing: '2px', marginTop: '2px' }}>CYBER DEFENSE</div>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#333',
            padding: '4px', display: 'flex', transition: 'color 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = '#ff6b00'}
            onMouseLeave={e => e.currentTarget.style.color = '#333'}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, paddingTop: '6px', overflowY: 'auto', overflowX: 'hidden' }}>
          {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => (
            <NavLink key={to} to={to} end={exact}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: collapsed ? '10px 0' : '9px 18px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                textDecoration: 'none',
                color: isActive ? '#ff6b00' : '#444',
                background: isActive ? 'rgba(255,107,0,0.06)' : 'transparent',
                borderLeft: `2px solid ${isActive ? '#ff6b00' : 'transparent'}`,
                transition: 'all 0.15s',
                fontSize: '11px',
                fontFamily: 'Exo 2, sans-serif',
                letterSpacing: '0.3px',
                whiteSpace: 'nowrap',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={14} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.55 }} />
                  {!collapsed && <span>{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: collapsed ? '12px 0' : '12px 14px', borderTop: '1px solid #141414' }}>
          {!collapsed && currentUser && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#e8e8e8' }}>{currentUser.username}</div>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#ff6b00', marginTop: '2px' }}>[{currentUser.role}]</div>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <LogOut size={11} />
            {!collapsed && 'LOGOUT'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          height: '48px', background: '#050505',
          borderBottom: '1px solid #141414',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 20px', flexShrink: 0,
        }}>
          <div style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#333' }}>
            <span style={{ color: '#ff6b00' }}>&#62;_</span>
            {' '}JARVIS CYBER DEFENSE
            <span className="blink" style={{ color: '#ff6b00', marginLeft: '4px' }}>|</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <button 
              className="btn btn-red btn-sm" 
              onClick={() => {
                fetch('/api/simulate', { method: 'POST' }).catch(console.error)
              }}
            >
              SIMULATE ATTACK
            </button>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#333' }}>
              API <span style={{ color: '#555' }}>{apiLatency}ms</span>
            </div>
            <div style={{ position: 'relative', cursor: 'pointer' }}>
              <Bell size={14} color={alertCount > 0 ? '#ff6b00' : '#333'} />
              {alertCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-5px', right: '-6px',
                  background: '#ff6b00', color: '#000',
                  borderRadius: '50%', width: '14px', height: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '8px', fontFamily: 'Orbitron', fontWeight: 700,
                }}>{alertCount > 99 ? '99' : alertCount}</span>
              )}
            </div>
            <LiveClock />
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '20px', position: 'relative', background: '#000' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function LiveClock() {
  const [time, setTime] = React.useState(new Date())
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', textAlign: 'right' }}>
      <div style={{ color: '#ff6b00' }}>{time.toLocaleTimeString()}</div>
      <div style={{ fontSize: '8px', color: '#333' }}>{time.toLocaleDateString()}</div>
    </div>
  )
}
