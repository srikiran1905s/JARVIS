import React, { useState } from 'react'
import { useApp } from '../App'
import { Settings as SettingsIcon, Save, Eye, EyeOff, CheckCircle } from 'lucide-react'

export default function Settings() {
  const { settings, setSettings } = useApp()
  const [local, setLocal] = useState(settings)
  const [showKey, setShowKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSettings(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const FIELD = ({ label, sublabel, children }) => (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#8080a8', letterSpacing: '1px', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>{label}</label>
      {sublabel && <div style={{ fontFamily: 'Share Tech Mono', fontSize: '9px', color: '#4a4a70', marginBottom: '8px' }}>{sublabel}</div>}
      {children}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px' }}>
      <div>
        <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>SYSTEM CONFIGURATION</h2>
        <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
          MODIFY JARVIS SYSTEM SETTINGS
        </p>
      </div>

      {/* AI config */}
      <div className="cyber-card" style={{ padding: '24px' }}>
        <div className="section-header">AI Engine Configuration</div>
        <FIELD label="AI API Key" sublabel="Used to authenticate requests to the AI threat analysis engine">
          <div style={{ position: 'relative' }}>
            <input
              className="cyber-input"
              type={showKey ? 'text' : 'password'}
              value={local.aiApiKey}
              onChange={e => setLocal({ ...local, aiApiKey: e.target.value })}
              style={{ paddingRight: '40px' }}
            />
            <button type="button" onClick={() => setShowKey(!showKey)}
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4a4a70' }}>
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </FIELD>
      </div>

      {/* Alert config */}
      <div className="cyber-card" style={{ padding: '24px' }}>
        <div className="section-header">Alert Configuration</div>
        <FIELD label="Alert Threshold" sublabel="Minimum severity level to trigger notifications">
          <select className="cyber-select" style={{ width: '100%' }} value={local.alertThreshold}
            onChange={e => setLocal({ ...local, alertThreshold: e.target.value })}>
            {['low', 'medium', 'high', 'critical'].map(v => <option key={v} value={v}>{v.toUpperCase()}</option>)}
          </select>
        </FIELD>
        <FIELD label="Alert Sound">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={local.soundEnabled} onChange={e => setLocal({ ...local, soundEnabled: e.target.checked })} style={{ accentColor: '#ff6b00', width: '14px', height: '14px' }} />
            <span style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#8080a8' }}>Enable alert sounds</span>
          </label>
        </FIELD>
      </div>

      {/* Monitoring config */}
      <div className="cyber-card" style={{ padding: '24px' }}>
        <div className="section-header">Monitoring Configuration</div>
        <FIELD label="Monitoring Interval (seconds)" sublabel="How often the system checks for new events">
          <input
            className="cyber-input"
            type="number" min="1" max="60"
            value={local.monitoringInterval}
            onChange={e => setLocal({ ...local, monitoringInterval: Number(e.target.value) })}
            style={{ maxWidth: '120px' }}
          />
        </FIELD>
      </div>

      {/* API endpoints reference */}
      <div className="cyber-card" style={{ padding: '24px' }}>
        <div className="section-header">API Endpoints Reference</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[
            { method: 'GET', path: '/status', desc: 'System status' },
            { method: 'GET', path: '/network', desc: 'Network packets' },
            { method: 'GET', path: '/attacks', desc: 'Attack events' },
            { method: 'GET', path: '/blocked_ips', desc: 'Blocked IPs' },
            { method: 'GET', path: '/metrics', desc: 'Server metrics' },
            { method: 'POST', path: '/analyze', desc: 'Trigger AI analysis' },
          ].map(e => (
            <div key={e.path} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{
                fontFamily: 'Share Tech Mono', fontSize: '10px', padding: '2px 8px',
                background: e.method === 'POST' ? 'rgba(0,229,255,0.1)' : 'rgba(0,255,136,0.1)',
                color: e.method === 'POST' ? '#00e5ff' : '#00ff88',
                border: `1px solid ${e.method === 'POST' ? '#00e5ff44' : '#00ff8844'}`,
              }}>{e.method}</span>
              <span style={{ fontFamily: 'Share Tech Mono', fontSize: '12px', color: '#ff6b00', flex: 1 }}>{e.path}</span>
              <span style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70' }}>{e.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-orange" onClick={handleSave} style={{ alignSelf: 'flex-start', padding: '12px 28px' }}>
        {saved ? <><CheckCircle size={14} /> SAVED!</> : <><Save size={14} /> SAVE CONFIGURATION</>}
      </button>
    </div>
  )
}
