import React, { createContext, useContext, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardLayout from './components/DashboardLayout'
import Overview from './pages/Overview'
import NetworkTraffic from './pages/NetworkTraffic'
import AttackDetection from './pages/AttackDetection'
import AIAnalysis from './pages/AIAnalysis'
import BlockedIPs from './pages/BlockedIPs'
import SystemMetrics from './pages/SystemMetrics'
import SecurityLogs from './pages/SecurityLogs'
import EventStream from './pages/EventStream'
import AgentStatus from './pages/AgentStatus'
import Settings from './pages/Settings'
import { useAppStore } from './store/useAppStore'
import ToastContainer from './components/ToastContainer'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export default function App() {
  const store = useAppStore()
  const [authed, setAuthed] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [showPopup, setShowPopup] = useState(false)
  const [hasShownPopup, setHasShownPopup] = useState(false)

  const login = (user) => { setAuthed(true); setCurrentUser(user) }
  const logout = () => {
    setAuthed(false)
    setCurrentUser(null)
    setShowPopup(false)
    setHasShownPopup(false)
  }

  useEffect(() => {
    if (!authed || hasShownPopup) return
    if (store.attacks.length > 0 || store.alertCount > 0) {
      setShowPopup(true)
      setHasShownPopup(true)
    }
  }, [authed, hasShownPopup, store.attacks.length, store.alertCount])

  return (
    <AppContext.Provider value={{ ...store, currentUser, logout }}>
      <div className="cyber-grid-bg" />
      <div className="scanline" />
      {showPopup && (
        <div className="system-popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="system-popup" onClick={(e) => e.stopPropagation()}>
            <div className="section-header" style={{ marginBottom: '10px' }}>Live Data Connected</div>
            <p style={{ fontFamily: 'Share Tech Mono', fontSize: '12px', color: '#e8e8e8', marginBottom: '12px' }}>
              Real security data is now loaded from your database.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
              <div className="popup-stat">
                <div className="popup-stat-value">{store.attacks.length}</div>
                <div className="popup-stat-label">Attacks</div>
              </div>
              <div className="popup-stat">
                <div className="popup-stat-value">{store.blockedIPs.length}</div>
                <div className="popup-stat-label">Blocked IPs</div>
              </div>
              <div className="popup-stat">
                <div className="popup-stat-value">{store.alertCount}</div>
                <div className="popup-stat-label">Alerts</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-orange btn-sm" onClick={() => setShowPopup(false)}>OK</button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer alerts={store.alerts} />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={authed ? <Navigate to="/" /> : <LoginPage onLogin={login} />} />
          {authed ? (
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="network" element={<NetworkTraffic />} />
              <Route path="attacks" element={<AttackDetection />} />
              <Route path="ai-analysis" element={<AIAnalysis />} />
              <Route path="blocked-ips" element={<BlockedIPs />} />
              <Route path="metrics" element={<SystemMetrics />} />
              <Route path="logs" element={<SecurityLogs />} />
              <Route path="events" element={<EventStream />} />
              <Route path="agents" element={<AgentStatus />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          ) : (
            <Route path="*" element={<Navigate to="/login" />} />
          )}
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  )
}
