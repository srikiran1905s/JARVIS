import React, { useState, useEffect, useRef } from 'react'
import { useApp } from '../App'
import { Radio, Pause, Play, Trash2 } from 'lucide-react'

const TYPE_COLORS = {
  attack: '#ff2244', block: '#00e5ff', ai: '#bf5fff',
  packet: '#ffd700', auth: '#ff8c00', system: '#00ff88',
}
const SEV_COLORS = { critical: '#ff2244', high: '#ff8c00', warning: '#ffd700', info: '#00e5ff' }

export default function EventStream() {
  const { eventStream } = useApp()
  const [paused, setPaused] = useState(false)
  const [displayed, setDisplayed] = useState(eventStream)
  const [filter, setFilter] = useState('ALL')
  const bottomRef = useRef(null)
  const autoScrollRef = useRef(true)

  useEffect(() => {
    if (!paused) setDisplayed(eventStream)
  }, [eventStream, paused])

  const types = ['ALL', 'attack', 'block', 'ai', 'packet', 'auth', 'system']
  const filtered = filter === 'ALL' ? displayed : displayed.filter(e => e.type === filter)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>LIVE SECURITY EVENT STREAM</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            {filtered.length} EVENTS — {paused ? 'STREAM PAUSED' : 'STREAMING LIVE'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className={`btn ${paused ? 'btn-green' : 'btn-orange'} btn-sm`} onClick={() => setPaused(!paused)}>
            {paused ? <><Play size={12} /> RESUME</> : <><Pause size={12} /> PAUSE</>}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setDisplayed([])}><Trash2 size={12} /> CLEAR</button>
        </div>
      </div>

      {/* Type filters */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`btn ${filter === t ? 'btn-orange' : 'btn-ghost'} btn-sm`}
            style={{ textTransform: 'uppercase', fontSize: '9px' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Stream */}
      <div className="cyber-card" style={{ padding: '0', flex: 1 }}>
        <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Radio size={12} color={paused ? '#4a4a70' : '#ff6b00'} />
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70' }}>
            SECURITY EVENT FEED
          </span>
          {!paused && <span className="blink" style={{ color: '#ff6b00', fontFamily: 'Share Tech Mono', fontSize: '10px' }}>● LIVE</span>}
        </div>
        <div style={{ height: '520px', overflowY: 'auto', padding: '8px 0', fontFamily: 'Share Tech Mono', fontSize: '12px' }}>
          {filtered.map((e, i) => (
            <div key={e.id} style={{
              padding: '6px 16px', display: 'flex', alignItems: 'flex-start', gap: '12px',
              borderBottom: '1px solid var(--border)',
              background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
              transition: 'background 0.1s',
            }}
              onMouseEnter={ev => ev.currentTarget.style.background = 'var(--bg-card-hover)'}
              onMouseLeave={ev => ev.currentTarget.style.background = i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent'}
            >
              <span style={{ color: '#4a4a70', minWidth: '70px', flexShrink: 0 }}>{e.time}</span>
              <span style={{
                minWidth: '70px', flexShrink: 0, fontSize: '10px', padding: '1px 6px',
                border: `1px solid ${TYPE_COLORS[e.type] || '#4a4a70'}55`,
                color: TYPE_COLORS[e.type] || '#4a4a70',
                background: `${TYPE_COLORS[e.type] || '#4a4a70'}11`,
                textTransform: 'uppercase',
              }}>{e.type}</span>
              <span style={{ color: SEV_COLORS[e.severity] || '#8080a8', flex: 1 }}>{e.msg}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  )
}
