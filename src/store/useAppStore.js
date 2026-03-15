import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'

const BACKEND = 'http://127.0.0.1:8000'

export function useAppStore() {
  const [systemStatus, setSystemStatus] = useState({
    ubuntu_server: 'online', python_agent: 'online',
    database: 'online', fail2ban: 'online', ai_engine: 'online',
  })
  const [agents, setAgents] = useState([])
  const [packets, setPackets] = useState([])
  const [attacks, setAttacks] = useState([])
  const [blockedIPs, setBlockedIPs] = useState([])
  const [aiAnalysis, setAiAnalysis] = useState([])
  const [metrics, setMetrics] = useState({
    labels: Array.from({ length: 24 }, (_, i) => `${23 - i}h`).reverse(),
    cpu: Array.from({ length: 24 }, () => Math.floor(Math.random() * 60) + 20),
    memory: Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 45),
    disk: Array.from({ length: 24 }, (_, i) => 62 + Math.floor(i * 0.3)),
    network_in: Array.from({ length: 24 }, () => Math.floor(Math.random() * 80) + 10),
    network_out: Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 5),
  })
  const [eventStream, setEventStream] = useState([])
  const [sshLogs, setSshLogs] = useState([])
  const [userActivity, setUserActivity] = useState([])
  const [alerts, setAlerts] = useState([])
  const [alertCount, setAlertCount] = useState(0)
  const [apiLatency, setApiLatency] = useState(0)
  const [apiStatus, setApiStatus] = useState('connecting')
  const [settings, setSettings] = useState({
    aiApiKey: 'sk-jarvis-hidden-key-xxxx',
    alertThreshold: 'medium',
    monitoringInterval: 5,
    soundEnabled: true,
  })

  const pushEvent = useCallback((msg, type = 'system', severity = 'info') => {
    const e = {
      id: `E${Date.now()}-${Math.random()}`,
      type, severity, msg,
      time: format(new Date(), 'HH:mm:ss'),
    }
    setEventStream(prev => [e, ...prev].slice(0, 100))
  }, [])

  const pushAlert = useCallback((msg, severity = 'warning') => {
    const a = { id: Date.now() + Math.random(), msg, severity, time: format(new Date(), 'HH:mm:ss') }
    setAlerts(prev => [a, ...prev])
    setAlertCount(c => c + 1)
    setTimeout(() => setAlerts(prev => prev.filter(x => x.id !== a.id)), 5000)
  }, [])

  const blockIP = useCallback((ip, reason = 'Manual Block') => {
    const entry = {
      id: `BLK-${Date.now()}`, ip, ban_time: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
      reason, source: 'Manual', duration: '24h', attempts: 0,
    }
    setBlockedIPs(prev => [entry, ...prev])
    pushEvent(`IP ${ip} blocked manually`, 'block', 'info')
    pushAlert(`IP ${ip} has been blocked`, 'info')
  }, [pushEvent, pushAlert])

  const unblockIP = useCallback((id) => {
    setBlockedIPs(prev => prev.filter(x => x.id !== id))
    pushEvent('IP unblocked by admin', 'block', 'warning')
  }, [pushEvent])

  useEffect(() => {
    let isMounted = true

    const normalizeSeverity = (severity) => {
      const s = String(severity || '').toLowerCase()
      if (s === 'critical') return 'critical'
      if (s === 'high' || s === 'warning') return 'high'
      if (s === 'medium') return 'medium'
      if (s === 'low' || s === 'info') return 'low'
      return 'high'
    }

    const mapType = (eventType) => {
      const raw = String(eventType || '').toLowerCase()
      if (raw.includes('brute')) return 'SSH Brute Force'
      if (raw.includes('port') && raw.includes('scan')) return 'Port Scan'
      if (raw.includes('ddos')) return 'DDoS'
      if (raw.includes('unauthorized')) return 'Unauthorized Access'
      if (raw.includes('data_leak') || raw.includes('download')) return 'Data Leak'
      if (raw.includes('suspicious')) return 'Suspicious Activity'
      return eventType || 'Unknown'
    }

    const fetchData = async () => {
      const start = Date.now()
      try {
        const [logsRes, alertsRes, traceRes] = await Promise.all([
          fetch(`${BACKEND}/api/logs?limit=500`),
          fetch(`${BACKEND}/api/alerts?limit=500`),
          fetch(`${BACKEND}/api/trace?limit=500`),
        ])

        if (!logsRes.ok || !alertsRes.ok || !traceRes.ok) {
          throw new Error('Backend API request failed')
        }

        const logsData = await logsRes.json()
        const alertsData = await alertsRes.json()
        const traceData = await traceRes.json()

        setApiStatus('connected')
        setApiLatency(Date.now() - start)
        if (!isMounted) return

        const newPackets = logsData.map(log => ({
          id: log.id || String(Math.random()),
          timestamp: log.time || log.timestamp || '',
          src_ip: log.ip || 'unknown',
          dst_ip: '192.168.56.101',
          protocol: String(log.event || '').toLowerCase().includes('port') ? 'TCP' : 'SSH',
          port: 22,
          size: 512,
          suspicious: normalizeSeverity(log.raw?.severity || log.severity) !== 'low',
          raw_event: log.detail || log.event || ''
        }))

        const newAttacks = logsData.map(log => ({
          id: 'ATK-' + (log.id || String(Math.random())),
          type: mapType(log.threat_classification || log.event),
          attacker_ip: log.ip || log.raw?.source_ip || 'unknown',
          target_ip: '192.168.56.101',
          port: 22,
          timestamp: log.time || log.timestamp || '',
          severity: normalizeSeverity(log.raw?.severity || log.severity),
          blocked: log.blocked || false
        }))

        const newAiAnalysis = []

        const newEvents = traceData.map(t => ({
          id: t.id || String(Math.random()),
          type: 'system',
          severity: 'info',
          msg: `[${t.agent}] ${t.step}: ${t.message}`,
          time: format(new Date(t.time), 'HH:mm:ss')
        }))

        const blockedFromAlerts = alertsData
          .filter(alert => String(alert.action || '').toLowerCase() === 'block ip')
          .map(alert => {
            const matchingLog = logsData.find(log =>
              String(log.event || '').toLowerCase() === String(alert.type || '').toLowerCase() &&
              log.ip && log.ip !== 'unknown'
            )

            return {
              id: `BLK-${alert.id || Math.random()}`,
              ip: matchingLog?.ip || 'unknown',
              ban_time: alert.time || '',
              reason: alert.type || 'Attack detected',
              source: 'JARVIS Auto-Block',
              duration: '24h',
              attempts: 1,
            }
          })

        const blockedFromLogs = logsData
          .filter(log => !!log.blocked)
          .map(log => ({
            id: `BLK-${log.id || Math.random()}`,
            ip: log.ip || 'unknown',
            ban_time: log.time || '',
            reason: log.event || 'Attack detected',
            source: 'Fail2ban',
            duration: '24h',
            attempts: 1,
          }))

        const newBlocked = [...blockedFromAlerts, ...blockedFromLogs]

        setPackets(newPackets)
        setAttacks(newAttacks)
        setAiAnalysis(newAiAnalysis)
        setEventStream(newEvents)
        setBlockedIPs(newBlocked)
        setAlertCount(alertsData.length)

        // Build agent status from trace activity to reflect real backend agents.
        const uniqueAgents = [...new Set(traceData.map(t => t.agent).filter(Boolean))]
        if (uniqueAgents.length > 0) {
          setAgents(uniqueAgents.map(name => ({
            name,
            status: 'online',
            pid: Math.floor(Math.random() * 1000) + 1000,
            uptime: 'Active',
            events: traceData.filter(t => t.agent === name).length,
          })))
        }

      } catch (err) {
        setApiStatus('error')
        console.error('fetch error:', err)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 5000)

    const metricInterval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        cpu: [...prev.cpu.slice(1), Math.floor(Math.random() * 60) + 20],
        memory: [...prev.memory.slice(1), Math.floor(Math.random() * 40) + 45],
        network_in: [...prev.network_in.slice(1), Math.floor(Math.random() * 80) + 10],
      }))
    }, 5000)

    return () => {
      isMounted = false
      clearInterval(interval)
      clearInterval(metricInterval)
    }
  }, [])

  return {
    systemStatus, setSystemStatus,
    agents, setAgents,
    packets, attacks, blockedIPs, aiAnalysis,
    metrics, eventStream, sshLogs, userActivity,
    alerts, alertCount, apiLatency, apiStatus,
    settings, setSettings,
    blockIP, unblockIP, pushEvent, pushAlert,
  }
}
