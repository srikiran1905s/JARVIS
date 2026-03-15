import React, { useState } from 'react'
import { useApp } from '../App'
import { Brain, Zap, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Send } from 'lucide-react'

export default function AIAnalysis() {
  const { aiAnalysis, attacks, pushAlert } = useApp()
  const [expanded, setExpanded] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [selectedAttack, setSelectedAttack] = useState('')
  const [localResults, setLocalResults] = useState(aiAnalysis)

  const handleAnalyze = async () => {
    if (!selectedAttack) return
    setAnalyzing(true)
    await new Promise(r => setTimeout(r, 2000))
    const atk = attacks.find(a => a.id === selectedAttack)
    if (atk) {
      const result = {
        id: `AI-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        event_ref: atk.id,
        attack_type: atk.type,
        attacker_ip: atk.attacker_ip,
        threat_level: atk.severity,
        summary: `AI detected ${atk.type} from ${atk.attacker_ip} targeting port ${atk.port}.`,
        explanation: `Pattern analysis confirms ${atk.type.toLowerCase()} behavior. Source IP ${atk.attacker_ip} has been flagged across ${Math.floor(Math.random() * 5) + 1} threat intelligence databases. Attack occurred at ${atk.timestamp}.`,
        recommendation: `Block source IP immediately. ${atk.port === 22 ? 'Disable password-based SSH authentication.' : 'Review firewall rules for port ' + atk.port + '.'}  Increase monitoring for 24 hours.`,
      }
      setLocalResults(prev => [result, ...prev])
      pushAlert(`AI analysis complete for ${atk.id}`, 'info')
    }
    setAnalyzing(false)
    setSelectedAttack('')
  }

  const sevColors = { critical: '#ff2244', high: '#ff8c00', medium: '#ffd700', low: '#00ff88' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '16px', color: '#ff6b00', letterSpacing: '3px' }}>AI THREAT ANALYSIS</h2>
          <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#4a4a70', marginTop: '4px' }}>
            POWERED BY JARVIS NEURAL ENGINE — {localResults.length} ANALYSES STORED
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="status-dot online" />
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#00ff88' }}>AI ENGINE ONLINE</span>
        </div>
      </div>

      {/* Trigger analysis */}
      <div className="cyber-card" style={{ padding: '20px' }}>
        <div className="section-header">Trigger AI Analysis</div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#4a4a70', display: 'block', marginBottom: '6px' }}>SELECT ATTACK EVENT</label>
            <select className="cyber-select" style={{ width: '100%' }} value={selectedAttack} onChange={e => setSelectedAttack(e.target.value)}>
              <option value="">-- Select attack event --</option>
              {attacks.slice(0, 20).map(a => (
                <option key={a.id} value={a.id}>{a.id} — {a.type} — {a.attacker_ip} [{a.severity}]</option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-orange"
            onClick={handleAnalyze}
            disabled={!selectedAttack || analyzing}
            style={{ marginTop: '16px' }}
          >
            {analyzing ? (
              <>
                <Brain size={14} style={{ animation: 'spin 1s linear infinite' }} />
                ANALYZING...
              </>
            ) : (
              <>
                <Send size={14} />
                RUN AI ANALYSIS
              </>
            )}
          </button>
        </div>
        {analyzing && (
          <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(255,107,0,0.05)', border: '1px solid rgba(255,107,0,0.2)' }}>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#ff6b00' }}>
              <span style={{ animation: 'blink 0.5s step-end infinite' }}>▶</span>
              {' '}JARVIS is analyzing threat patterns... processing event signatures... consulting threat intelligence...
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {localResults.map(r => (
          <div key={r.id} className="cyber-card" style={{ padding: '0', borderColor: `${sevColors[r.threat_level] || '#ff6b00'}33` }}>
            {/* Header */}
            <div
              style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              onClick={() => setExpanded(expanded === r.id ? null : r.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                <Brain size={16} color={sevColors[r.threat_level] || '#ff6b00'} style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '12px', color: '#ff6b00' }}>{r.id}</span>
                    <span className={`badge badge-${r.threat_level}`}>{r.threat_level}</span>
                    <span className="badge badge-purple">{r.attack_type}</span>
                  </div>
                  <div style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#8080a8', marginTop: '4px' }}>
                    <span style={{ color: '#ff2244' }}>{r.attacker_ip}</span>
                    {' → '}
                    <span>{r.event_ref}</span>
                    {' · '}
                    <span>{r.timestamp}</span>
                  </div>
                </div>
              </div>
              {expanded === r.id ? <ChevronUp size={14} color="#4a4a70" /> : <ChevronDown size={14} color="#4a4a70" />}
            </div>

            {/* Summary always visible */}
            <div style={{ padding: '0 20px 12px', borderTop: '1px solid var(--border)' }}>
              <div style={{ paddingTop: '12px', fontFamily: 'Share Tech Mono', fontSize: '12px', color: '#8080a8', lineHeight: 1.6 }}>
                <span style={{ color: '#ff6b00' }}>SUMMARY: </span>{r.summary}
              </div>
            </div>

            {/* Expanded details */}
            {expanded === r.id && (
              <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: 'var(--bg-secondary)', padding: '14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#ff6b00', letterSpacing: '1px', marginBottom: '8px' }}>▸ DETAILED ANALYSIS</div>
                  <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#8080a8', lineHeight: 1.7 }}>{r.explanation}</p>
                </div>
                <div style={{ background: 'rgba(0,255,136,0.03)', padding: '14px', border: '1px solid rgba(0,255,136,0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <CheckCircle size={12} color="#00ff88" />
                    <span style={{ fontFamily: 'Share Tech Mono', fontSize: '10px', color: '#00ff88', letterSpacing: '1px' }}>RECOMMENDED ACTION</span>
                  </div>
                  <p style={{ fontFamily: 'Share Tech Mono', fontSize: '11px', color: '#8080a8', lineHeight: 1.7 }}>{r.recommendation}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
