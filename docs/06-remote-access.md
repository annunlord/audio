# Remote-Access Audio Bridge (Protectli + Tailscale)

> [!CAUTION]
> **AUDIO TECHS / ADMINISTRATORS ONLY:** This tab documents the hardened edge appliance that provides zero-trust remote control of the church digital audio consoles. Non-technical volunteers should use **Tab 1** and **Tab 2** instead.

---

## 1. System Overview

The parish deploys a dedicated, hardened edge appliance—a 4-NIC **Protectli Vault FW4B** running minimized **Ubuntu Server 26.04.1 LTS**—in the Sacristy equipment rack to provide secure, zero-trust remote control of two digital audio consoles behind an unmanaged church NAT network that the audio team does not control.

The architecture guarantees strict **two-way isolation**:
- Neither the church LAN/WAN nor a physically unplugged console Ethernet jack can reach the administrator's home network or Tailscale tailnet.
- Neither console has internet access or lateral visibility to the other console or the church network.

| Parameter | Value |
| :--- | :--- |
| **Appliance Hardware** | 4-NIC Protectli Vault FW4B (headless, fanless, no battery) |
| **Operating System** | Minimized Ubuntu Server 26.04.1 LTS + `unattended-upgrades` + Ubuntu Pro Canonical Livepatch |
| **Tailscale IP** | `100.122.9.127` |
| **Tailscale Node Tag** | `tag:audio-bridge` (non-reusable auth key, key expiry disabled, `--accept-routes=false`, `--netfilter-mode=off`) |
| **Main Console (M32C)** | Midas M32C (church microphones) — OSC over **UDP `10023`** (`enp2s0` / `10.10.20.2`) |
| **Occasional Console (X18 Air)** | Behringer X18 Air (choir as needed) — OSC over **UDP `10024`** (`enp3s0` / `10.10.30.2`) |
| **Config Backup & Provisioning** | `backup/remote-access/` (`setup-audio-bridge.sh`, `01-audio-bridge.yaml`, `dnsmasq.conf`, `nftables.conf`) |

---

## 2. Hardware & Physical Topology

- **Power-Loss Recovery:** The Protectli Vault FW4B runs **SeaBIOS / Coreboot** (no configurable BIOS setup menu); automatic power-on on AC power restore is the default firmware behavior and has been verified with a physical power-loss test.
- **Unused Cellular Hardware:** The internal Qualcomm 4G cellular adapter is unused and left unconfigured; `ModemManager` is disabled and masked.
- **Routed Port Isolation:** All four physical NICs are **routed, never bridged**. Each console sits on its own physically isolated point-to-point `/30` subnet with zero internet access and zero lateral visibility.

### Physical Port & Subnet Map

| Port | Linux Interface | IP / Subnet | Role & Isolation |
| :--- | :--- | :--- | :--- |
| **NIC 1 (WAN)** | `enp1s0` | DHCPv4 Client (Church NAT) | Outbound internet only for Tailscale and OS updates; all unsolicited inbound traffic dropped |
| **NIC 2 (M32C)** | `enp2s0` | `10.10.20.1/30` (Console: `10.10.20.2`) | Main M32C only; no internet, no lateral traffic, **UDP `10023`** only |
| **NIC 3 (X18 Air)** | `enp3s0` | `10.10.30.1/30` (Console: `10.10.30.2`) | Occasional X18 Air only; no internet, no lateral traffic, **UDP `10024`** only |
| **NIC 4 (Spare)** | `enp4s0` | Administratively `down` | Disabled; reserved for a future 3rd console or dedicated local tech Wi-Fi AP |

### Network & Packet-Flow Architecture

```mermaid
flowchart LR
    subgraph Remote["Authorized Tech Devices (Tailscale)"]
        Admin["Admin Tech\n(autogroup:admin)\nSSH 22 + UDP 10023/10024"]
        Shared["Shared Sound Tech\n(autogroup:shared)\nUDP 10023 and/or 10024 only"]
    end

    subgraph Church["Unmanaged Church NAT Network"]
        WAN["Church Uplink\n(DHCPv4 Outbound Only)"]
    end

    subgraph Protectli["Protectli Vault FW4B — 100.122.9.127 (tag:audio-bridge)"]
        TS["tailscale0\n100.122.9.127\n(--netfilter-mode=off)"]
        NFT["nftables Default-Deny\nDNAT + Masquerade\n(enp2s0 / enp3s0)"]
        DNS["dnsmasq (DHCP-Only)\nport=0, 10m leases\nNo DNS advertised"]
    end

    subgraph Consoles["Isolated Point-to-Point /30 Subnets"]
        M32["Midas M32C (Main)\nenp2s0 -> 10.10.20.2\nOSC UDP 10023"]
        X18["Behringer X18 Air (Occasional)\nenp3s0 -> 10.10.30.2\nOSC UDP 10024"]
        Spare["NIC 4 (enp4s0)\nAdministratively DOWN\n(Future Local Tech AP)"]
    end

    Admin & Shared -->|"Encrypted Tailscale Tunnel"| WAN
    WAN -->|"enp1s0"| TS
    TS --> NFT
    NFT -->|"DNAT :10023 -> 10.10.20.2:10023\nMasquerade as 10.10.20.1"| M32
    NFT -->|"DNAT :10024 -> 10.10.30.2:10024\nMasquerade as 10.10.30.1"| X18
    DNS -.->|"Single-IP /30 DHCP"| M32 & X18
```

---

## 3. End-User Connection Instructions

> [!IMPORTANT]
> **Manual IP Required:** UDP auto-discovery broadcasts do **not** cross Layer 3 VPNs. The console will **not** appear automatically in discovery lists—you must enter **`100.122.9.127`** manually.

### Onboarding a New Shared Sound Tech (Tailscale Node Sharing)
External sound techs do **not** join the administrator's tailnet; they use their own personal Tailscale account via **Node Sharing**:
1. The Parish Audio Lead shares the `tag:audio-bridge` node from the Tailscale Admin Console and scopes ACL permissions to `UDP 10023` (M32C) and/or `UDP 10024` (X18 Air).
2. The tech installs **Tailscale** on their laptop, tablet, or phone, signs in to their own Tailscale account, and accepts the Node Share invitation link.
3. Confirm Tailscale is connected before opening the mixer app.

### Connecting to the Midas M32C (Main Console — UDP `10023`)
- **M32-Edit (Windows / macOS / Linux):**
  1. Ensure **Tailscale** is connected.
  2. Open **M32-Edit** → click **Setup** → **Connection**.
  3. Enter IP address **`100.122.9.127`** and click **Connect**.
  4. When prompted for sync direction, choose **Mixer → PC** to avoid overwriting the live console state.
- **Mixing Station (iPad / Android / Desktop):**
  1. Ensure **Tailscale** is connected.
  2. Open **Mixing Station** and select the **X32 / M32** console family.
  3. Switch to manual IP entry, enter **`100.122.9.127`**, and tap **Connect** (Mixing Station automatically targets **UDP `10023`**).

### Connecting to the Behringer X18 Air (Occasional Choir Console — UDP `10024`)
1. Confirm the X18 Air rear network mode switch is set to **`ETHERNET`** (standard DHCP client mode) and plugged into **NIC 3 (`enp3s0`)** on the Protectli.
2. Ensure **Tailscale** is connected on your device.
3. Open **X-Air Edit** or **Mixing Station (X-Air mode)**, enter **`100.122.9.127`** manually, and connect (automatically routes to **UDP `10024`**).

### Local In-Room Mixing Caveat

> [!NOTE]
> Because both consoles are physically isolated from the church LAN and Wi-Fi, **local iPads or laptops inside the sanctuary cannot reach the M32C or X18 Air directly over church Wi-Fi alone.** To mix in-room today, the device must have **Tailscale connected** (over church Wi-Fi or cellular data). A dedicated local tech-only Wi-Fi AP on `enp4s0` is planned for a future phase (see **Section 7**).

---

## 4. Software Stack & Configuration Reference

All active configuration files are archived in `backup/remote-access/` and deployed reproducibly via `backup/remote-access/setup-audio-bridge.sh`.

| Component | On-Box Path | Repository Backup | Key Behavior |
| :--- | :--- | :--- | :--- |
| **OS & Patching** | `/etc/apt/apt.conf.d/20auto-upgrades` | Created by `setup-audio-bridge.sh` | Minimized Ubuntu Server 26.04.1 LTS; daily `unattended-upgrades` + Ubuntu Pro **Canonical Livepatch** (verified across reboots). |
| **Netplan (`networkd`)** | `/etc/netplan/01-audio-bridge.yaml` | `backup/remote-access/01-audio-bridge.yaml` | Cloud-init networking disabled in `/etc/cloud/cloud.cfg.d/99-disable-network-config.cfg`. Console NICs (`enp2s0`, `enp3s0`) use `optional: true` and `ignore-carrier: true` so the appliance boots cleanly and retains interface IPs even when the X18 Air is unplugged. |
| **Kernel Routing** | `/etc/sysctl.d/99-audio-bridge.conf` | Created by `setup-audio-bridge.sh` | Sets `net.ipv4.ip_forward = 1` and loose reverse-path filtering (`net.ipv4.conf.all.rp_filter = 2`, `default.rp_filter = 2`) for Tailscale policy routing. |
| **DHCP Server (`dnsmasq`)** | `/etc/dnsmasq.conf` | `backup/remote-access/dnsmasq.conf` | Runs in **DHCP-only mode** (`port=0` avoids conflicting with `systemd-resolved`, `bind-dynamic`, `dhcp-authoritative`, `dhcp-option=6` suppresses DNS advertisement). Serves deterministic single-IP `/30` leases (`10.10.20.2` on `enp2s0`, `10.10.30.2` on `enp3s0`, `10m` lease time) so mixers remain in standard DHCP mode. |
| **Firewall & DNAT (`nftables`)** | `/etc/nftables.conf` | `backup/remote-access/nftables.conf` | Default-deny `input` and `forward` chains (`output` accepts outbound). Permits loopback, `established,related`, WAN DHCP renewals (`enp1s0` UDP `67→68`), console DHCP (`enp2s0`/`enp3s0` UDP `67`), and SSH (`TCP 22`) + ICMP echo strictly over `tailscale0`. `nat` prerouting DNATs `100.122.9.127:10023 → 10.10.20.2:10023` and `:10024 → 10.10.30.2:10024`; postrouting applies `masquerade` on `enp2s0` and `enp3s0` so consoles see traffic coming from their local Protectli gateway IP. |
| **OpenSSH Hardening** | `/etc/ssh/sshd_config.d/99-audio-bridge.conf` | Created by `setup-audio-bridge.sh` | `PermitRootLogin no`, `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PubkeyAuthentication yes`; reachable strictly via `tailscale0` (`100.122.9.127`). |

---

## 5. Security & Zero-Trust Model

1. **Control-Plane Isolation (Tailscale ACLs):**
   - Because the Protectli is enrolled with `tag:audio-bridge` (non-reusable auth key, key expiry disabled), it carries **no user identity** and has **zero outbound ACL permissions**.
   - A Tailscale ACL `tests` block explicitly asserts and verifies that `tag:audio-bridge` is denied access to all personal devices and home LAN ranges.
   - Even if the appliance is physically stolen from the Sacristy or an attacker plugs a laptop into an open console Ethernet jack, they cannot initiate any connections toward the administrator's home network or tailnet.
2. **Third-Party Access via Tailscale Node Sharing:**
   - External sound techs are granted access using **Tailscale Node Sharing** (not subnet routing), keeping them on their own separate Tailscale accounts with zero visibility into the admin's tailnet and no LAN IP collisions.
   - **`autogroup:admin`:** Permitted `TCP 22` (SSH) + `UDP 10023` (M32C) + `UDP 10024` (X18 Air).
   - **`autogroup:shared`:** Permitted `UDP 10023` and/or `UDP 10024` only (no SSH access; can be scoped per console port).
3. **Protocol Security Caveat (OSC Has No Authentication):**

> [!WARNING]
> **Midas M32 / Behringer X-Air OSC has no built-in login or user roles.** Anyone granted Tailscale access to `UDP 10023` or `UDP 10024` has **full administrative control** over that console (routing, mute groups, scene overwrite, and EQ). Grant Node Sharing only to trusted, trained sound techs and revoke shares promptly when a volunteer rotates off.

---

## 6. Administrator Runbook & Troubleshooting

### Connecting via SSH
SSH is key-only and accessible exclusively over Tailscale:
```bash
ssh <admin-user>@100.122.9.127
```

### Routine Health & Status Checks
Run these commands over SSH to verify appliance health:
```bash
# 1. Verify interfaces and /30 IPs (enp2s0 = 10.10.20.1/30, enp3s0 = 10.10.30.1/30)
ip -br addr

# 2. Verify active DHCP leases for M32C (10.10.20.2) and X18 Air (10.10.30.2)
cat /var/lib/misc/dnsmasq.leases
systemctl status dnsmasq --no-pager

# 3. Verify nftables firewall & DNAT ruleset
sudo nft list ruleset

# 4. Verify Tailscale connectivity and relay/direct path
tailscale status

# 5. Verify Canonical Livepatch and unattended-upgrades
canonical-livepatch status
systemctl status unattended-upgrades --no-pager
```

### Troubleshooting Remote Access Issues

| Symptom | Likely Cause | Resolution |
| :--- | :--- | :--- |
| **`100.122.9.127` is offline in Tailscale** | Church WAN uplink down, Protectli unplugged, or power outage | Check Sacristy rack power and **NIC 1 (`enp1s0`)** link LED. Verify the church Ethernet jack has internet access (escalate to Facilities if the church uplink is down). |
| **SSH works, but M32-Edit / Mixing Station times out** | M32C powered off, cable unplugged from `enp2s0`, or M32C not set to DHCP | Check `cat /var/lib/misc/dnsmasq.leases` for `10.10.20.2`. Verify NIC 2 (`enp2s0`) link light (`ip -br link`) and confirm M32C network mode is set to **DHCP**. |
| **X18 Air unreachable on UDP `10024`** | X18 rear switch not set to `ETHERNET` or plugged into wrong port | Confirm the X18 Air rear switch is set to **`ETHERNET`** (not Access Point / Wi-Fi Client), plugged into **NIC 3 (`enp3s0`)**, and check `dnsmasq.leases` for `10.10.30.2`. |
| **Shared tech cannot connect, but Admin can** | Shared tech's Tailscale client is off, invite unaccepted, or ACL lacks `autogroup:shared` port rule | Confirm the tech accepted the Node Share invite, is signed into Tailscale, entered `100.122.9.127` manually, and is permitted on UDP `10023`/`10024` in Tailscale ACLs. |

### Configuration Backup & Bare-Metal Restore
- **Critical files backed up off-box** (stored in this repository under `backup/remote-access/`):
  - `/etc/nftables.conf` → `backup/remote-access/nftables.conf`
  - `/etc/dnsmasq.conf` → `backup/remote-access/dnsmasq.conf`
  - `/etc/netplan/01-audio-bridge.yaml` → `backup/remote-access/01-audio-bridge.yaml`
  - Full provisioning script → `backup/remote-access/setup-audio-bridge.sh`
- **Restoring onto a fresh Ubuntu Server 26.04.1 LTS install:**
  1. Ensure your SSH public key is installed in `~/.ssh/authorized_keys` on the new host.
  2. Generate a fresh **non-reusable** Tailscale auth key tagged `tag:audio-bridge` (disable key expiry in the Tailscale Admin Console after enrollment).
  3. Copy `backup/remote-access/setup-audio-bridge.sh` to the appliance and run:
     ```bash
     sudo bash setup-audio-bridge.sh
     ```
  4. Verify SSH login over the new Tailscale IP before closing the local console session, then enable Ubuntu Pro Canonical Livepatch and mask `ModemManager` (`sudo systemctl disable --now ModemManager && sudo systemctl mask ModemManager`).

### Incident Response: Revoking a Stolen or Compromised Appliance
If the Protectli Vault FW4B is physically stolen or suspected compromised:
1. Open the **Tailscale Admin Console** immediately.
2. Locate the `tag:audio-bridge` machine (`100.122.9.127`) and **Delete / Remove** the device (which immediately invalidates its WireGuard key and terminates all Node Shares).
3. Because `tag:audio-bridge` already has zero outbound ACL permissions, no home-network or tailnet credentials are exposed. Rotate any local admin SSH keys if the disk was unencrypted and physical tampering is suspected.

---

## 7. Future Expansion

- **Dedicated Local Tech Wi-Fi AP on `enp4s0` (NIC 4):**
  Currently `enp4s0` is administratively `down`. In a future phase, a dedicated, WPA3-secured tech-only Wi-Fi AP can be attached to `enp4s0` with strict `nftables` forwarding to `10.10.20.2:10023` and `10.10.30.2:10024` so in-room iPads can mix locally without relying on church Wi-Fi or cellular data.
