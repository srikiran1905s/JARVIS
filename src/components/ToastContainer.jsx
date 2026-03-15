import React from 'react'
import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react'

const icons = {
  critical: <XCircle size={14} color="#ff2244" />,
  warning: <AlertTriangle size={14} color="#ffd700" />,
  info: <Info size={14} color="#00e5ff" />,
  success: <CheckCircle size={14} color="#00ff88" />,
}

export default function ToastContainer({ alerts }) {
  return (
    <div className="toast-container">
      {alerts.map(a => (
        <div key={a.id} className={`toast toast-${a.severity === 'high' ? 'warning' : a.severity}`}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            {icons[a.severity] || icons.info}
            <div>
              <div style={{ fontSize: '10px', color: '#4a4a70', marginBottom: '2px' }}>{a.time}</div>
              <div style={{ color: '#e0e0ff' }}>{a.msg}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
