"""
Ubuntu VM Security Agent
Run on Ubuntu:  sudo python3 agent.py
Exposes:        GET http://0.0.0.0:5000/alerts
"""

from flask import Flask, jsonify
import re, os
from datetime import datetime

app = Flask(__name__)

_alerts = {}  # keyed to avoid duplicates

AUTH_LOG = "/var/log/auth.log"
SYSLOG   = "/var/log/syslog"


def parse_brute_force():
    if not os.path.exists(AUTH_LOG):
        return
    counts = {}
    pattern = re.compile(r"Failed password.*from (\d+\.\d+\.\d+\.\d+)")
    with open(AUTH_LOG, errors="ignore") as f:
        for line in f:
            m = pattern.search(line)
            if m:
                ip = m.group(1)
                counts[ip] = counts.get(ip, 0) + 1

    for ip, count in counts.items():
        if count >= 5:
            key = f"brute_{ip}"
            _alerts[key] = {
                "_id": key,
                "type": "brute_force",
                "source_ip": ip,
                "detail": f"{count} failed SSH login attempts from {ip}",
                "severity": "CRITICAL" if count >= 20 else "high",
                "blocked": False,
                "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S"),
            }


def parse_port_scan():
    if not os.path.exists(SYSLOG):
        return
    counts = {}
    pattern = re.compile(r"SRC=(\d+\.\d+\.\d+\.\d+).*DPT=(\d+)")
    with open(SYSLOG, errors="ignore") as f:
        for line in f:
            if "kernel" not in line:
                continue
            m = pattern.search(line)
            if m:
                ip = m.group(1)
                counts[ip] = counts.get(ip, 0) + 1

    for ip, count in counts.items():
        if count >= 10:
            key = f"portscan_{ip}"
            _alerts[key] = {
                "_id": key,
                "type": "port_scan",
                "source_ip": ip,
                "detail": f"Port scan — {count} firewall-logged packets from {ip}",
                "severity": "high",
                "blocked": False,
                "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S"),
            }


@app.route("/alerts")
def get_alerts():
    parse_brute_force()
    parse_port_scan()
    return jsonify(list(_alerts.values()))


@app.route("/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
