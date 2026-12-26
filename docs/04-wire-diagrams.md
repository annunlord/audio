# Detailed System Wire Diagrams & Signal Flow

This tab contains the physical wiring schematics for both the **Present (Current) State** and the **Desired (Future) State**, followed by the M32C internal signal-processing flow.

> [!NOTE]
> In the printed binder, the two physical wire diagrams below automatically print on **full-page Landscape sheets** (11" × 8.5") for maximum legibility. On the website, **click any diagram to zoom in**.

<!-- landscape-start -->
## 1. Current State — Physical Wire Diagram (Phase 1 Hybrid)

![Current State Physical Wire Diagram](diagrams/current-state-wiring.svg)

*Key notes: Spoken word runs through DL16 (In 1–6) → M32C → DL16 Out 8 → FSR ML-800 → ceiling speakers & overflow rooms. Choir mains (Yamaha MG16 Main → DL16 In 15–16 → M32C Bus 04 → DL16 Out 6 → QSC K12.2 Stage Left → Stage Right) and choir monitors (Yamaha MG16 Monitor → DL16 In 14 → M32C Bus 06 PEQ → DL16 Out 1 → QSC CP8 Piano → Organ) run via mono XLR passthroughs. Hearing assist (PPA T35) is fed from DL16 Out 7.*
<!-- landscape-end -->

<!-- landscape-start -->
## 2. Desired Future State — Physical Wire Diagram (Phase 2 Full Digital)

![Future State Physical Wire Diagram](diagrams/future-state-wiring.svg)

*Key notes: Adds Mechanical Room Midas DL32 on AES50A feeding Crown CDi1000 amps directly via discrete Matrix zones (Z1–Z7), retires the FSR ML-800, upgrades K12.2 mains and CP8 monitors to discrete outputs, adds SurgeX SX-1115-RT sequenced power, and replaces FSR wallplates with zero-fee wall controllers (wiring type TBD).*
<!-- landscape-end -->

## 3. Internal M32C Signal Processing Flowchart (Current State)

```mermaid
flowchart LR
    subgraph Input["1. Input Stage (Sacristy DL16 - AES50B)"]
        Mics["Spoken Word Mics\n(DL16 In 1-6: Pods, Chair, Altar, Lavs)"]
        MG16Main["Yamaha MG16 Main Out\n(DL16 In 15-16)"]
        MG16Mon["Yamaha MG16 Discrete Monitor Out\n(DL16 In 14)"]
    end

    subgraph Proc["2. Channel Processing & EQ"]
        MicDSP["Channel PEQ (HPF 59-124Hz +\nFeedback Notches)\n+ 100:1 Peak Limiter"]
        ChoirDSP["Choir PEQ\n+ 100:1 Peak Limiter"]
        MonDSP["Ch 14 PEQ (HPF 42Hz)\n+ 100:1 Peak Limiter"]
    end

    subgraph Mix["3. AutoMix & Subgroups"]
        AMix{"AutoMixer\nGroup X"}
        Bus3["Bus 03: Church Mics\nFX8 31-Band GEQ (Pre)"]
        ChoirBus["Bus 04: Church Mains\n(PEQ, Bypasses AutoMixer)"]
        MonBus["Bus 06: Choir MON\n6-Band Feedback PEQ"]
    end

    subgraph Masters["4. Master Buses & Final Processing"]
        MonoBus["Mono/Center Bus\nHeavy RMS Comp (100:1)"]
        MainLR["Main L/R Bus (Church)\n(Phase 2 / DL32)"]
    end

    subgraph PhysOut["5. Physical Outputs (Current Phase 1)"]
        OutFSR["DL16 Out 8 -> FSR ML-800\n-> Ceiling Speakers & Overflow"]
        OutPPA["DL16 Out 7 -> PPA T35\n(Hearing Assistance)"]
        OutK12["DL16 Out 6 -> K12.2 Stage Left\n--XLR Thru--> K12.2 Stage Right"]
        OutCP8["DL16 Out 1 -> CP8 Piano Monitor\n--XLR Thru--> CP8 Organ Monitor"]
    end

    Mics --> MicDSP --> AMix --> Bus3
    Bus3 --> MonoBus & MainLR
    MG16Main --> ChoirDSP --> ChoirBus --> OutK12
    MG16Mon --> MonDSP --> MonBus --> OutCP8
    MonoBus --> OutFSR & OutPPA
```

---

## 4. Remote-Access Bridge Physical Ethernet Wiring (Sacristy Rack)

In addition to the audio signal paths above, control-plane Ethernet for the digital consoles is terminated on the 4-NIC **Protectli Vault FW4B** (`100.122.9.127` via Tailscale) in the Sacristy rack rather than directly on the church LAN:

- **NIC 1 (`enp1s0` — WAN):** Patch cable to unmanaged church LAN/NAT uplink (DHCPv4 outbound only).
- **NIC 2 (`enp2s0` — M32C):** Dedicated point-to-point patch cable to the **Midas M32C** Ethernet port (`10.10.20.1/30` ↔ `10.10.20.2`, OSC UDP `10023`).
- **NIC 3 (`enp3s0` — X18 Air):** Dedicated point-to-point patch cable for the occasional **Behringer X18 Air** (`10.10.30.1/30` ↔ `10.10.30.2`, OSC UDP `10024`; rear switch set to `ETHERNET`).
- **NIC 4 (`enp4s0` — Spare):** Administratively `down`; reserved for a future 3rd console or dedicated local tech Wi-Fi AP.

*(See **Tab 6: Remote-Access Audio Bridge** for the full packet-flow diagram, firewall/DNAT rules, and client connection steps.)*
