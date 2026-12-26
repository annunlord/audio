# System Architecture: Past, Present & Desired States

This section documents how the Annunciation of the Lord audio system evolved, how it is wired and operated today, where it is headed next, and **why** each major architectural decision was made.

---

## 1. System Evolution Overview

| Aspect | Past State (Legacy Analog) | Present State (Hybrid Transitional) | Desired Future State (Full Digital Zones) |
| :--- | :--- | :--- | :--- |
| **Core Mixing** | Legacy analog mixer DN-312X | **Midas M32C** (Sacristy) + **DL16** (AES50B) | **Midas M32C** + **DL16** (AES50B) + **DL32** (Mechanical Room, AES50A) |
| **Spoken Word** | Analog mixer → FSR ML-800 → Downward-firing ceiling speakers | Mics → DL16 → M32C (AutoMixer) → Mono feed → **FSR ML-800** → Ceiling speakers | Mics → DL16 → M32C → **DL32 discrete Matrix outs** → Crown CDi1000 amps → Ceiling speakers |
| **Choir Mains** | Shared with ceiling speakers (limited headroom & clarity) | **Yamaha MG16** → DL16 → M32C → DL16 Out → **QSC K12.2 (Stage L)** → *XLR thru* → **K12.2 (Stage R)** *(Mono)* | **Yamaha MG16** → DL16 → M32C → **Discrete Stereo L/R** to K12.2 Stage Left & Stage Right |
| **Choir Monitors** | None / ad-hoc by the organ | **Yamaha MG16 Monitor Out** → DL16 → M32C **(6-Band PEQ)** → DL16 Out → **QSC CP8 (Piano)** → *XLR thru* → **CP8 (Organ)** *(Mono)* | **Discrete monitor outputs** for CP8 Piano & CP8 Organ (independent mix/EQ per position) |
| **Room Combining** | **FSR ML-800** + ML-116 & Sacristy wall panels | **FSR ML-800** + ML-116 & Sacristy wall panels *(still active)* | **M32C Matrices (Z1–Z7)** + **Zero-fee replacement wall panels** *(reusing existing wiring if feasible)* |
| **Hearing Assist** | Legacy feed from the Mono out on the DN-312X   | **Williams Sound PPA T35** fed from heavily compressed M32C Mono bus (DL16 Out 7) | **Williams Sound PPA T35** fed from dedicated compressed Mono output |
| **Power Control** | Unsequenced/un surge protected AC power  | Manual switches / existing rack power | **SurgeX SX-1115-RT** power conditioning & remote turn-on sequencing |
| **Remote Access & Control** | None (local physical access only) | Isolated **Protectli Vault FW4B** + **Tailscale** zero-trust bridge (`100.122.9.127`) for M32C & X18 Air | Same zero-trust bridge + dedicated local tech Wi-Fi AP (`enp4s0`) |

---

## 2. Past State (Legacy Analog Era)

Before the Midas M32C upgrade, the entire worship space and adjacent rooms were driven by a legacy analog audio architecture centered on the **FSR ML-800 Room Combiner** in the Mechanical Room and legacy analog mixing/amplification hardware.

### How It Worked
- Sanctuary microphones and music sources fed an analog mixer, which sent a combined feed into the **FSR ML-800** room combiner.
- The FSR ML-800 distributed audio to the **downward-firing ceiling speakers** in the worship space and to the Gathering Space / Meeting Rooms based on wallplate button states.

### Why It Was Replaced
1. **Chronic Feedback & Poor Intelligibility:** Without automatic gain-sharing (AutoMixer) or deep surgical parametric/graphic EQ, leaving multiple sanctuary mics open simultaneously reduced gain-before-feedback and caused muddiness and ringing.
2. **Music vs. Spoken Word Conflict:** Pushing choir vocals, piano, and instruments through downward-firing speech ceiling speakers starved music of headroom and directional presence while compromising spoken-word clarity.
3. **No Per-Zone DSP:** Overflow rooms could not be independently equalized, delayed, or level-matched without affecting the main worship space.
4. **Fragile Power Recovery:** Power flickers reset the FSR ML-800 to an uncombined/off state with no centralized visibility or digital recall.

---

## 3. Present State (Current Transitional Hybrid System)

The system is currently in **Phase 1 (Hybrid Transitional)**: digital mixing and feedback control are live in the Sacristy via the **Midas M32C** and **DL16**, dedicated **QSC K12.2** mains and **QSC CP8** monitors handle choir sound, and the **FSR ML-800** remains in service for spoken-word ceiling speakers and room combining.

### Current Signal Paths
1. **Spoken Word Path (Ceiling Speakers & Overflow):**
   - Podiums (`SR POD`, `SL POD`), `Chair`, `Altar`, and Wireless Lavaliers (`LAV1`, `LAV2`) connect to the **Sacristy Midas DL16** (`AES50B`).
   - Inside the **M32C**, channels 1–6 pass through high-pass filters (59–82 Hz on wired mics, 124 Hz on lavs), feedback notch PEQs, 100:1 peak limiters, and **AutoMixer Group X** into **Bus 03 (Church Mics)**, which has **FX8 (31-band GEQ)** inserted pre-fader.
   - The heavily compressed **Mono/Center** bus feeds **DL16 Output 8**, which runs via single XLR to the **FSR ML-800** in the Mechanical Room, driving the downward-firing ceiling speakers and combined overflow zones.
2. **Hearing Assistance Path:**
   - **DL16 Output 7** sends the heavily compressed **Mono/Center** bus to the **Williams Sound PPA T35** transmitter so whispered prayers and loud speech are broadcast at a consistent volume.
3. **Choir Mains Path (Mono via XLR Passthrough):**
   - Choir microphones and instruments are mixed locally by the musicians on the **Yamaha MG16** sub-mixer.
   - The MG16 **Main Out** feeds the **Sacristy DL16 Input 15 & 16** → **M32C** (**Bus 04: Church Mains**) → **DL16 Output 6** → **QSC K12.2 (Stage Left)** → *XLR passthrough* → **QSC K12.2 (Stage Right)**.
   - Choir inputs bypass the spoken-word AutoMixer so continuous music never ducks the priest's or reader's microphone.
4. **Choir Monitor Path (Mono via XLR Passthrough with M32C EQ):**
   - The Yamaha MG16 sends a **discrete monitor/aux feed** into the **Sacristy DL16 Input 14**.
   - The **M32C** applies channel PEQ (42 Hz HPF, 100:1 peak limiter, 4-band PEQ) and **Bus 06 (Choir MON)** 6-band parametric EQ to ring out monitor feedback, then routes it out of **DL16 Output 1** → **QSC CP8 #1 (Piano Monitor)** → *XLR passthrough* → **QSC CP8 #2 (Organ Monitor)**.
5. **Isolated Remote-Access Control Bridge:**
   - A 4-NIC **Protectli Vault FW4B** running minimized **Ubuntu Server 26.04.1 LTS** sits in the Sacristy rack behind the unmanaged church NAT (`enp1s0`) and exposes the **M32C** (`enp2s0`, `10.10.20.2`, UDP `10023`) and occasional **Behringer X18 Air** (`enp3s0`, `10.10.30.2`, UDP `10024`) over a zero-trust **Tailscale** bridge (`100.122.9.127`, `tag:audio-bridge`). Both consoles remain physically isolated on routed `/30` subnets with zero internet access and zero lateral visibility (see **Tab 6**).

*(See **Tab 4** for the full-page Current State Physical Wire Diagram.)*

---

## 4. Desired Future State (Phase 2 — Full Digital Zone System)

The goal of Phase 2 is to eliminate the aging FSR ML-800 bottleneck, unlock full stereo/discrete speaker control, add sequenced surge protection, and provide intuitive zero-fee wall controls.

### Planned Upgrades
1. **Mechanical Room Midas DL32 (AES50A):**
   - Install a **Midas DL32** stagebox in the Mechanical Room connected to the Sacristy M32C via shielded Cat5e/Cat6 (`AES50A`).
   - Patch **M32C Matrix Zones Z1–Z7** (Worship Space, Gathering Space, Meeting Rooms A/B/C, Outside, Lunchroom/Cafeteria) directly from DL32 outputs to the **Crown CDi1000** amplifiers, giving every zone independent EQ, delay, and volume control.
   - Retire/bypass the **FSR ML-800** room combiner.
2. **Discrete Stereo Choir Mains & Independent Monitors:**
   - Replace the mono XLR passthroughs with discrete **Left / Right** feeds to **QSC K12.2 (Stage Left)** and **QSC K12.2 (Stage Right)**, and discrete monitor feeds to **QSC CP8 (Piano)** and **QSC CP8 (Organ)** so piano and organ players can have tailored monitor balances.
3. **Retain the Yamaha MG16 Choir Sub-Mixer:**
   - Keep the physical Yamaha MG16 at the choir area so musicians maintain tactile, immediate control over their own mix without touching the M32C.
4. **SurgeX SX-1115-RT Power Conditioning & Sequencing:**
   - Deploy **SurgeX SX-1115-RT** units (manuals archived in `manuals/surgex-sx1115-rt/`) for zero-let-through surge protection and remote sequenced power-up/power-down (mixers/DSP on first, amplifiers/speakers on last; reverse on shutdown) to eliminate turn-on pops and simplify recovery after outages.
5. **Dedicated Local Tech Wi-Fi AP (`enp4s0`):**
   - Add a dedicated local tech-only Wi-Fi AP on spare NIC 4 (`enp4s0`) for in-room iPad mixing without relying on church Wi-Fi or cellular data (see **Tab 6, Section 7**).

### Open Architectural Decision: Replacement Wall Panels

> [!IMPORTANT]
> **Replacement Wall Panel Requirements (When FSR ML-800 Is Retired):**
> - **Required Functions:** Room combining (linking/unlinking Worship Space, Gathering Space, and Meeting Rooms) + overall zone level control.
> - **Cost Constraint:** **Zero ongoing/subscription fees** (no cloud licenses or recurring SaaS control platforms).
> - **Wiring Goal:** **Ideally reuse the existing FSR wallplate wiring** in the Choir and Sacristy walls to avoid costly drywall/conduit pulls.
> - **Next Step — Wiring Audit:** Before selecting replacement hardware, inspect the cable behind the Choir FSR ML-116 and Sacristy Room Combiner panels to document conductor count, gauge, shielding, and whether it is homerun to the Mechanical Room (e.g., 4-conductor/6-conductor low-voltage vs. Cat5e/6). Candidate zero-fee approaches to evaluate after the wiring audit include PoE/Ethernet OSC wall controllers (e.g., dedicated touchscreen/Raspberry Pi + Bitfocus Companion or M32 OSC panel) if Cat5e/6 is present or pullable, or RS-485/contact-closure-to-OSC bridges if legacy low-voltage control wire is reused.

---

## 5. Major System Decisions — "The Why"

| Decision | Why We Chose It |
| :--- | :--- |
| **Rack-mounted Midas M32C + AES50 Stageboxes (DL16 / future DL32)** | A physical console in the sanctuary invites accidental knob changes and takes up space. The 1U M32C stays locked in the Sacristy rack in a "set and forget" state, while AES50 carries up to 48×48 channels over a single shielded Cat5e/6 cable between the Sacristy and Mechanical Room. |
| **"Set and Forget" AutoMixer (Group X) for Spoken Word** | Parishes rely on non-technical volunteers rather than a full-time sound engineer at every Mass. Gain-sharing AutoMixing automatically turns down unused sanctuary mics, dramatically increasing gain-before-feedback with zero human intervention. |
| **Separate Choir Speakers (QSC K12.2) from Spoken-Word Ceiling Speakers** | Downward-firing ceiling speakers optimize speech intelligibility across pews, while directional QSC K12.2 mains deliver musical clarity, fullness, and front-of-room localization for the choir without muddying spoken word. |
| **Keep the Physical Yamaha MG16 for the Choir** | Musicians need instant, tactile fader access during rehearsal and Mass. Giving them a dedicated analog sub-mixer empowers them to balance choir/instruments locally while keeping sanctuary spoken-word channels completely isolated and protected on the M32C. |
| **Route Choir Monitors (CP8) through DL16 → M32C Parametric EQ** | Routing the MG16's discrete monitor send through the DL16 allows the M32C's channel PEQ and Bus 06 6-band parametric EQ (plus peak limiting) to surgically notch out stage feedback frequencies before reaching the Piano and Organ CP8 monitors—something the analog MG16 alone cannot do. |
| **Mono XLR Passthroughs (Interim Phase 1)** | Daisy-chaining Stage Left → Stage Right K12.2s and Piano → Organ CP8s via built-in XLR passthroughs conserved limited DL16 outputs during Phase 1 while immediately upgrading choir sound quality. Phase 2 DL32 unlocks discrete stereo/monitor outputs. |
| **Heavily Compressed Mono Bus for PPA T35 Hearing Assist** | Hard-of-hearing parishioners need consistent, clear speech regardless of whether a reader whispers or projects loudly. Applying 100:1 RMS compression on the Mono bus levels out dynamic swings before feeding the Williams Sound PPA T35. |
| **SurgeX SX-1115-RT Power Sequencing (Phase 2)** | Eliminates speaker thumps on power-up, protects expensive digital audio gear from utility surges, and provides reliable remote turn-on sequencing after power outages. |
| **Zero-Fee Replacement Wall Panels (Phase 2)** | Church infrastructure should remain maintainable for 10+ years without vendor lock-in or annual software subscriptions. Reusing existing wallplate wiring minimizes installation disruption and cost. |
| **Protectli Vault FW4B over Laptop / NUC (Remote Bridge)** | Eliminates lithium-ion battery swelling hazards in a 24/7 rack environment, provides reliable automatic power-on after AC power loss (verified on SeaBIOS/Coreboot), and supplies 4 physical NICs for hardware-level port isolation. |
| **Tailscale over SSH / Cloudflare Tunnels** | M32C and X18 Air OSC require native **UDP** (`10023`/`10024`). Tailscale passes UDP natively across uncontrolled double/symmetric church NAT and falls back automatically to encrypted TCP/443 DERP relays if outbound UDP is blocked. |
| **DNAT + Masquerade over Tailscale Subnet Routing** | Enables **Tailscale Node Sharing** (which does not pass subnet routes), eliminates IP collision risks with remote techs' home LANs, requires zero static routing on the church router, and lets both consoles share `100.122.9.127` cleanly because their OSC ports (`10023` vs `10024`) do not collide. |
| **Minimal Ubuntu Server 26.04.1 LTS over OPNsense** | Smaller attack surface (no WebGUI/PHP stack), 5-year LTS with `unattended-upgrades` and Canonical Livepatch for hands-off reliability in an AV closet, first-class Linux Tailscale support, and a concise, directly auditable `nftables.conf`. |
