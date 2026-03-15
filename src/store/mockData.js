import { format, subMinutes, subHours } from 'date-fns'

const now = new Date()
const ts = (minAgo) => format(subMinutes(now, minAgo), 'HH:mm:ss')
const tsH = (hAgo, m = 0) => format(subHours(now, hAgo) - m * 60000, 'yyyy-MM-dd HH:mm:ss')

export const MOCK_SYSTEM_STATUS = {
  ubuntu_server: 'online',
  python_agent: 'online',
  database: 'online',
  fail2ban: 'warning',
  ai_engine: 'online',
}

export const MOCK_AGENTS = [
  { name: 'log_agent.py', status: 'online', pid: 1284, uptime: '4h 32m', events: 1842 },
  { name: 'network_agent.py', status: 'online', pid: 1290, uptime: '4h 31m', events: 6721 },
  { name: 'orchestrator.py', status: 'warning', pid: 1301, uptime: '2h 14m', events: 992 },
]

export const PROTOCOLS = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'SSH', 'DNS']
export const ATTACK_TYPES = [
  'SSH Brute Force', 'Port Scan', 'DoS Attempt', 'Suspicious Login',
  'Traffic Spike', 'SQL Injection', 'XSS Attempt', 'MITM Attempt'
]

export const randomIP = (isAttacker = false) => {
  if (isAttacker) {
    const attackerIPs = [
      '185.220.101.47', '45.33.32.156', '198.11.223.58', '91.92.128.22',
      '162.247.74.201', '104.21.66.9', '23.111.114.52', '178.73.210.11',
    ]
    return attackerIPs[Math.floor(Math.random() * attackerIPs.length)]
  }
  return `192.168.${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 50) + 1}`
}

export const genPackets = (count = 30) =>
  Array.from({ length: count }, (_, i) => ({
    id: `PKT-${Date.now()}-${i}`,
    timestamp: ts(i * 0.5),
    src_ip: Math.random() > 0.3 ? randomIP(true) : randomIP(),
    dst_ip: randomIP(),
    protocol: PROTOCOLS[Math.floor(Math.random() * PROTOCOLS.length)],
    port: [22, 80, 443, 3389, 8080, 53, 8443][Math.floor(Math.random() * 7)],
    size: Math.floor(Math.random() * 1400) + 64,
    suspicious: Math.random() > 0.75,
  }))

export const SEVERITY_LEVELS = ['critical', 'high', 'medium', 'low']
const severityOf = (i) => SEVERITY_LEVELS[i % 4]

export const genAttacks = (count = 20) =>
  Array.from({ length: count }, (_, i) => ({
    id: `ATK-${1000 + i}`,
    type: ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)],
    attacker_ip: randomIP(true),
    target_ip: randomIP(),
    port: [22, 80, 443, 3389, 3306][Math.floor(Math.random() * 5)],
    timestamp: tsH(Math.floor(i / 4), i % 60),
    severity: severityOf(i),
    blocked: Math.random() > 0.4,
  }))

export const genBlockedIPs = (count = 15) =>
  Array.from({ length: count }, (_, i) => ({
    id: `BLK-${i + 1}`,
    ip: randomIP(true),
    ban_time: tsH(Math.floor(Math.random() * 24)),
    reason: ['SSH Brute Force', 'Port Scan', 'DoS Attempt', 'Manual Block'][i % 4],
    source: i % 3 === 0 ? 'Manual' : 'Fail2ban',
    duration: ['1h', '6h', '24h', 'Permanent'][i % 4],
    attempts: Math.floor(Math.random() * 200) + 10,
  }))

export const genAIAnalysis = () => [
  {
    id: 'AI-001',
    timestamp: tsH(0, 5),
    event_ref: 'ATK-1000',
    attack_type: 'SSH Brute Force',
    attacker_ip: '185.220.101.47',
    threat_level: 'critical',
    summary: 'Coordinated SSH brute-force attack detected from known Tor exit node.',
    explanation: 'The attacker attempted 847 password combinations over 3 minutes targeting root and admin accounts. IP is listed in 4 threat intelligence feeds. Pattern consistent with automated credential stuffing toolkit.',
    recommendation: 'Immediately block IP at firewall level. Enable key-only SSH authentication. Consider geoblocking Tor exit nodes.',
  },
  {
    id: 'AI-002',
    timestamp: tsH(1, 12),
    event_ref: 'ATK-1001',
    attack_type: 'Port Scan',
    attacker_ip: '45.33.32.156',
    threat_level: 'high',
    summary: 'Full TCP SYN port scan targeting all 65535 ports.',
    explanation: 'Nmap-style SYN scan detected. Attacker is conducting reconnaissance to identify open services. 342 ports probed in under 60 seconds.',
    recommendation: 'Block IP via Fail2ban. Enable port-knocking for sensitive services. Review exposed service list.',
  },
  {
    id: 'AI-003',
    timestamp: tsH(2, 30),
    event_ref: 'ATK-1002',
    attack_type: 'DoS Attempt',
    attacker_ip: '198.11.223.58',
    threat_level: 'high',
    summary: 'HTTP flood attack detected — 12,000 req/min from single IP.',
    explanation: 'Application-layer DoS targeting /api/login endpoint. Rate exceeds 200x normal traffic. Could indicate credential stuffing combined with service disruption.',
    recommendation: 'Activate rate limiting. Enable Cloudflare/WAF protection. Implement CAPTCHA on login endpoint.',
  },
]

export const genMetricsHistory = () => {
  const labels = Array.from({ length: 24 }, (_, i) => `${23 - i}h`)
  return {
    labels: labels.reverse(),
    cpu: Array.from({ length: 24 }, () => Math.floor(Math.random() * 60) + 20),
    memory: Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 45),
    disk: Array.from({ length: 24 }, (_, i) => 62 + Math.floor(i * 0.3)),
    network_in: Array.from({ length: 24 }, () => Math.floor(Math.random() * 80) + 10),
    network_out: Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 5),
  }
}

export const MOCK_EVENT_STREAM = [
  { id: 'E001', type: 'attack', time: ts(0.2), msg: 'SSH Brute Force from 185.220.101.47 — CRITICAL', severity: 'critical' },
  { id: 'E002', type: 'block', time: ts(0.5), msg: 'IP 185.220.101.47 blocked by Fail2ban', severity: 'info' },
  { id: 'E003', type: 'ai', time: ts(1), msg: 'AI analysis completed for ATK-1000', severity: 'info' },
  { id: 'E004', type: 'packet', time: ts(1.2), msg: 'Suspicious packet: 45.33.32.156 → 192.168.1.1:22', severity: 'warning' },
  { id: 'E005', type: 'attack', time: ts(2), msg: 'Port scan detected from 45.33.32.156', severity: 'high' },
  { id: 'E006', type: 'auth', time: ts(3), msg: 'Failed login attempt: root@192.168.1.1 (3rd attempt)', severity: 'warning' },
  { id: 'E007', type: 'system', time: ts(4), msg: 'Fail2ban service restarted', severity: 'info' },
  { id: 'E008', type: 'packet', time: ts(5), msg: '162.247.74.201 → 192.168.1.1:3389 — RDP probe', severity: 'warning' },
  { id: 'E009', type: 'block', time: ts(6), msg: 'IP 162.247.74.201 manually blocked by admin', severity: 'info' },
  { id: 'E010', type: 'system', time: ts(8), msg: 'AI engine analysis queue: 3 events processed', severity: 'info' },
  { id: 'E011', type: 'attack', time: ts(10), msg: 'DoS attempt detected: 198.11.223.58 — HIGH', severity: 'high' },
  { id: 'E012', type: 'auth', time: ts(12), msg: 'Successful root login from 192.168.1.100 — ALERT', severity: 'critical' },
]

export const MOCK_SSH_LOGS = [
  { time: ts(1), type: 'failed', user: 'root', src_ip: '185.220.101.47', msg: 'Failed password for root' },
  { time: ts(2), type: 'failed', user: 'admin', src_ip: '185.220.101.47', msg: 'Invalid user admin' },
  { time: ts(3), type: 'success', user: 'jarvis', src_ip: '192.168.1.50', msg: 'Accepted publickey' },
  { time: ts(5), type: 'failed', user: 'root', src_ip: '45.33.32.156', msg: 'Failed password for root' },
  { time: ts(8), type: 'root_attempt', user: 'root', src_ip: '198.11.223.58', msg: 'Root login attempted' },
  { time: ts(15), type: 'failed', user: 'ubuntu', src_ip: '91.92.128.22', msg: 'Invalid user ubuntu' },
]

export const MOCK_USER_ACTIVITY = [
  { time: ts(5), user: 'admin', action: 'Blocked IP 185.220.101.47 manually', type: 'block' },
  { time: ts(20), user: 'analyst', action: 'Exported attack logs as CSV', type: 'export' },
  { time: ts(45), user: 'admin', action: 'Changed AI API key', type: 'settings' },
  { time: ts(90), user: 'admin', action: 'Extended ban for 45.33.32.156 to 24h', type: 'block' },
  { time: ts(120), user: 'analyst', action: 'Triggered manual AI analysis for ATK-999', type: 'ai' },
]
