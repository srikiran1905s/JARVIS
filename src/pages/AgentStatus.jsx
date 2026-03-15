import React, { useState } from 'react'
import { useApp } from '../App'
import { Cpu, RefreshCw, Square, FileText, ChevronDown, ChevronUp } from 'lucide-react'

const AGENT_LOGS = {
  'log_agent.py': [
    '[INFO] Started log monitoring',
    '[INFO] Watching /var/log/auth.log',
    '[INFO] Watching /var/log/syslog',
    '[WARN] High CPU detected: 78%',
    '[INFO] 142 events processed in last cycle',
  ],
  'network_agent.py': [
    '[INFO] Network capture started on eth0',
    '[INFO] BPF filter: tcp or udp',
    '[INFO] 840 packets captured',
    '[ALERT] Suspicious traffic from 185.220.101.47',
    '[INFO] Packet buffer: 94% capacity',
  ],
  'orchestrator.py': [
    '[INFO] Orchestrator started',
    '[INFO] Connected to MongoDB',
    '[WARN] AI engine response slow (>2s)',
    '[INFO] Dispatching events to agents',
    '[ERROR] Redis connection timeout — retrying',
  ],
}

export default function AgentStatus() {
  const { agents, setAgents } = useApp()
  const [expanded, setExpanded] = useState(null)

  const restartAgent = (name) => {
    setAgents(prev => prev.map(a => a.name === name ? { ...a, status: 'warning' } : a))
    setTimeout(() => setAgents(prev => prev.map(a => a.name === name ? { ...a, status: 'online', uptime: '0m 01s' } : a)), 1500)
  }

  const stopAgent = (name) => {
    setAgents(prev => prev.map(a => a.name === name ? { ...a, status: 'offline' } : a))
  }

  const statusColor = { online: '#00ff88', warning: '#ffd700', offline: '#ff2244' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>AGENT STATUS MONITOR</h2>
        <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
          MONITORING {agents.filter(a => a.status === 'online').length}/{agents.length} AGENTS RUNNING
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {agents.map(agent => (
          <div key={agent.name} className="cyber-card" style={{ padding: '0', borderColor: `${statusColor[agent.status]}33` }}>
            {/* Header */}
            <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Cpu size={18} color={statusColor[agent.status]} style={{ filter: `drop-shadow(0 0 4px ${statusColor[agent.status]})` }} />
                <div>
                  <div style={{ fontFamily: 'Share Tech Mono', fontSize: '13px', color: '#e0e0ff' }}>{agent.name}</div>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>PID: <span style={{ color: '#ff6b00' }}>{agent.pid}</span></span>
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>Uptime: <span style={{ color: '#00e5ff' }}>{agent.uptime}</span></span>
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>Events: <span style={{ color: '#ffd700' }}>{agent.events.toLocaleString()}</span></span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div className={`status-dot ${agent.status}`} />
                  <span style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: statusColor[agent.status], textTransform: 'uppercase' }}>{agent.status}</span>
                </div>
                <button className="btn btn-cyan btn-sm" onClick={() => restartAgent(agent.name)}><RefreshCw size={10} /> RESTART</button>
                <button className="btn btn-red btn-sm" onClick={() => stopAgent(agent.name)} disabled={agent.status === 'offline'}><Square size={10} /> STOP</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setExpanded(expanded === agent.name ? null : agent.name)}>
                  <FileText size={10} /> LOGS {expanded === agent.name ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                </button>
              </div>
            </div>

            {/* Logs */}
            {expanded === agent.name && (
              <div style={{ padding: '0 20px 16px', borderTop: '1px solid var(--border)' }}>
                <div style={{
                  background: 'var(--bg-primary)', border: '1px solid var(--border)',
                  padding: '12px', marginTop: '12px', maxHeight: '180px', overflowY: 'auto',
                }}>
                  {(AGENT_LOGS[agent.name] || []).map((l, i) => (
                    <div key={i} style={{
                      fontFamily: 'Share Tech Mono', fontSize: '11px', marginBottom: '4px',
                      color: l.includes('[ERROR]') ? '#ff2244' : l.includes('[WARN]') ? '#ffd700' : l.includes('[ALERT]') ? '#ff8c00' : '#4a4a70',
                    }}>
                      <span style={{ color: '#2a2a50', marginRight: '8px' }}>{'>'}</span>{l}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
