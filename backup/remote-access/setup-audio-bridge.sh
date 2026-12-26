#!/usr/bin/env bash
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Run this script with sudo: sudo bash $0"
  exit 1
fi

TARGET_USER="${SUDO_USER:-$USER}"
TARGET_HOME="$(getent passwd "$TARGET_USER" | cut -d: -f6)"

echo "=== Detected Network Interfaces ==="
ip -br link
echo "==================================="
echo

read -rp "WAN interface (church NAT uplink, e.g. enp1s0): " WAN_IF
read -rp "M32C interface (UDP 10023, e.g. enp2s0): " M32_IF
read -rp "X18 Air interface (UDP 10024, e.g. enp3s0): " X18_IF
read -rsp "Tailscale auth key (tagged tag:audio-bridge): " TS_AUTH_KEY
echo

for iface in "$WAN_IF" "$M32_IF" "$X18_IF"; do
  if ! ip link show "$iface" &>/dev/null; then
    echo "Error: Interface '$iface' does not exist."
    exit 1
  fi
done

if [[ "$WAN_IF" == "$M32_IF" || "$WAN_IF" == "$X18_IF" || "$M32_IF" == "$X18_IF" ]]; then
  echo "Error: All three interfaces must be distinct."
  exit 1
fi

echo "[1/7] Installing packages..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl dnsmasq nftables unattended-upgrades

echo "[2/7] Enabling unattended security upgrades..."
cat <<'EOF' > /etc/apt/apt.conf.d/20auto-upgrades
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

echo "[3/7] Configuring kernel routing..."
cat <<'EOF' > /etc/sysctl.d/99-audio-bridge.conf
net.ipv4.ip_forward = 1
net.ipv4.conf.all.rp_filter = 2
net.ipv4.conf.default.rp_filter = 2
EOF
sysctl --system -q

echo "[4/7] Hardening OpenSSH..."
AUTH_KEYS="${TARGET_HOME}/.ssh/authorized_keys"
if [[ -s "$AUTH_KEYS" ]]; then
  cat <<'EOF' > /etc/ssh/sshd_config.d/99-audio-bridge.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
EOF
  sshd -t
  systemctl reload ssh || systemctl restart ssh
  echo "  -> SSH key-only authentication enabled (found keys in $AUTH_KEYS)."
else
  echo "  -> WARNING: No SSH keys found in $AUTH_KEYS."
  echo "     Password auth left enabled to prevent lockout. Run ssh-copy-id and disable it later."
fi

echo "[5/7] Installing and connecting Tailscale..."
if ! command -v tailscale &>/dev/null; then
  curl -fsSL https://tailscale.com/install.sh | sh
fi
tailscale up \
  --auth-key="$TS_AUTH_KEY" \
  --accept-routes=false \
  --netfilter-mode=off

TS_IP="$(tailscale ip -4 | head -n1)"
if [[ -z "$TS_IP" ]]; then
  echo "Error: Tailscale did not obtain an IPv4 address. Aborting before firewall lockdown."
  exit 1
fi
echo "  -> Tailscale connected: $TS_IP"

echo "[6/7] Configuring Netplan and dnsmasq..."
mkdir -p /etc/cloud/cloud.cfg.d /root/netplan-backup
echo "network: {config: disabled}" > /etc/cloud/cloud.cfg.d/99-disable-network-config.cfg
mv /etc/netplan/*.yaml /root/netplan-backup/ 2>/dev/null || true

cat <<EOF > /etc/netplan/01-audio-bridge.yaml
network:
  version: 2
  renderer: networkd
  ethernets:
    ${WAN_IF}:
      dhcp4: true
    ${M32_IF}:
      addresses:
        - 10.10.20.1/30
      optional: true
      ignore-carrier: true
    ${X18_IF}:
      addresses:
        - 10.10.30.1/30
      optional: true
      ignore-carrier: true
EOF
chmod 600 /etc/netplan/01-audio-bridge.yaml
netplan apply

cat <<EOF > /etc/dnsmasq.conf
port=0
interface=${M32_IF}
interface=${X18_IF}
bind-dynamic
dhcp-authoritative
dhcp-option=6

dhcp-range=interface:${M32_IF},10.10.20.2,10.10.20.2,255.255.255.252,10m
dhcp-range=interface:${X18_IF},10.10.30.2,10.10.30.2,255.255.255.252,10m
EOF
systemctl enable --now dnsmasq
systemctl restart dnsmasq

echo "[7/7] Deploying default-deny nftables firewall and DNAT..."
cat <<EOF > /etc/nftables.conf
#!/usr/sbin/nft -f
flush ruleset

define WAN = "${WAN_IF}"
define M32 = "${M32_IF}"
define X18 = "${X18_IF}"
define TS  = "tailscale0"

table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;

    iif "lo" accept
    ct state established,related accept

    # Allow WAN DHCP lease renewals
    iifname \$WAN udp sport 67 udp dport 68 accept

    # Allow DHCP requests ONLY on console ports
    iifname { \$M32, \$X18 } udp dport 67 accept

    # Allow SSH and ping ONLY over Tailscale
    iifname \$TS tcp dport 22 accept
    iifname \$TS icmp type echo-request accept
  }

  chain forward {
    type filter hook forward priority 0; policy drop;

    ct state established,related accept

    # Forward ONLY authorized OSC ports from Tailscale to each console
    iifname \$TS oifname \$M32 ip daddr 10.10.20.2 udp dport 10023 accept
    iifname \$TS oifname \$X18 ip daddr 10.10.30.2 udp dport 10024 accept
  }

  chain output {
    type filter hook output priority 0; policy accept;
  }
}

table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat; policy accept;

    iifname \$TS udp dport 10023 dnat to 10.10.20.2:10023
    iifname \$TS udp dport 10024 dnat to 10.10.30.2:10024
  }

  chain postrouting {
    type nat hook postrouting priority srcnat; policy accept;

    oifname { \$M32, \$X18 } masquerade
  }
}
EOF
nft -c -f /etc/nftables.conf
systemctl enable --now nftables
nft -f /etc/nftables.conf

echo
echo "=== Setup Complete ==="
echo "Tailscale IP : ${TS_IP}"
echo "Test SSH now : ssh ${TARGET_USER}@${TS_IP}"
echo "(Keep this current terminal open until your Tailscale SSH login succeeds.)"

