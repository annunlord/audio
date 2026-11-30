# Advanced / Expert Troubleshooting & M32C Reference

> [!CAUTION]
> **AUDIO TECHS / EXPERTS ONLY:** The procedures in this tab modify live console state, routing, or saved scenes/show files. Non-technical volunteers should use **Tab 1** and escalate via **Tab 2** instead of making changes here.

---

## 1. Connecting to Mixing Station (iPad / Laptop)

Under normal operation, the M32C runs unattended. Connect only when diagnosing a technical fault, making a special-event override, or restoring a baseline scene.

### Network Connection
- **Wireless (iPad/Tablet):** {{contacts.network.iot_vlan_note}}
- **Wired (Laptop):** Connect via Ethernet directly to the audio network jack in the Sacristy equipment rack.

### Launching Mixing Station
1. Open the **Mixing Station** app.
2. Select the **X32 / M32** console family.
3. Tap **Connect** (auto-discovery).
4. If the console does not appear automatically, connect manually using hostname: `{{contacts.network.m32_hostname}}`.

---

## 2. Restoring the Baseline System State (Experts Only)

If routing, EQ, or fader levels were altered for a special event or accidentally corrupted, restore the known-good baseline using one of the two methods below.

### Method A: Restore Scene / Show via Mixing Station (Preferred)
1. Tap the **Folder / Menu** icon in the top-right corner of Mixing Station.
2. Navigate to **Scenes** (or **Shows** if restoring a full show file).
3. Select the current verified baseline scene (e.g., `Annunlord2026-03-15` [VERIFY: latest baseline scene name]).
4. Tap **Load** and confirm.
5. Verify spoken-word mics, choir mains (K12.2 Stage L/R), choir monitors (CP8 Piano/Organ), and PPA T35 hearing assist all pass clean audio.

### Method B: Hardware USB Fallback (Direct on M32C Front Panel)
Use this only if Mixing Station / network control is unavailable:

> [!WARNING]
> **Historical Backup Notice:** The `backup/usb/M32C_1970-01-01_00h00/console.bak` currently stored in this repository is dated **2023-12-02** (predating LAV1/LAV2 and the CP8 monitor GEQ routing). **Export a fresh `console.bak` / `.shw` from the live M32C and commit it to `backup/usb/` before relying on Method B.** [VERIFY: refresh USB backup]

1. Copy the verified current `console.bak` (or `.shw` file) to the root directory of a **FAT32-formatted** USB flash drive.
2. Insert the USB drive into the front USB port on the **Midas M32C** in the Sacristy rack.
3. Using the M32C front-panel rotary encoder, navigate to **Setup → Global**.
4. Select **Import** and choose the backup file from the USB drive.
5. Wait for the console to reload and confirm the DL16 **AES50** sync LED returns to solid **GREEN**.

---

## 3. Manual Mix Overrides (Mixing Station)

- **Choir Balance (Yamaha MG16 first):** Always check the physical **Yamaha MG16** in the choir area before adjusting choir levels on the M32C.
- **Individual Sanctuary Mics:** Channels `1–6` (`SR POD`, `Chair`, `Altar`, `SL POD`, `LAV1`, `LAV2`) handle individual spoken-word adjustments.
- **Church Mics Subgroup (`Bus 03`):** Master subgroup for all spoken-word mics. Adjust this single fader if all readers/clergy are universally too loud or quiet.
- **Main LR:** Master fader for the worship space—keep unmuted near unity (`0 dB`).

---

## 4. Expert Diagnostics Checklist

| Fault | Diagnostic Steps |
| :--- | :--- |
| **DL16 AES50 LED is Red or Flashing** | 1. Verify M32C clock source is set to **Internal (48 kHz)** (`Setup → Config`).<br>2. Confirm the shielded Cat5e/6 cable with etherCON shells is seated in **M32C AES50-B** ↔ **DL16 AES50-A**.<br>3. Inspect cable for bent pins or unshielded patch cords (AES50 requires shielded STP cable with grounded shells to prevent ESD drops). |
| **CP8 Monitors Feeding Back** | Open the assigned **Graphic EQ (GEQ)** insert on the CP8 monitor path in Mixing Station, identify the ringing frequency via RTA, and notch carefully without cutting more than needed. |
| **Spoken Word Ducking Unexpectedly** | Check **AutoMixer Group X** assignments—verify that **only** spoken-word mics (Ch 1–6) are in Group X and that choir/music inputs are **excluded**. |
| **Hearing Assist (PPA T35) Distorted or Quiet** | Check **Mono/Center** bus RMS compressor (`100:1` ratio, `-35.0 dB` threshold) and verify the input level trim on the front of the PPA T35 is not clipping. |

---

## 5. M32C Routing & Configuration Reference

> [!IMPORTANT]
> The tables and screenshots below were migrated from the previous `CONFIGURING.md` and should be audited against the live M32C scene to confirm exact channel/output assignments for the K12.2 choir mains and CP8 monitor GEQ path. [VERIFY: audit live M32C routing]

### AES50 Stagebox Topology
- **AES50-B (Current — Sacristy DL16):** Handles sanctuary wireless/wired inputs, Yamaha MG16 choir main & monitor inputs, PPA T35 output, FSR ML-800 mono output, K12.2 mono main output, and CP8 mono monitor output.
- **AES50-A (Future — Mechanical Room DL32):** Reserved for `Aux In 1–6`, `User In 17–32`, and `User Out 1–16` for discrete Crown amplifier zone feeds (Z1–Z7).

### Routing Blocks
- **Input Blocks:** `InGrp` mapped to `User In` blocks (`Aux Ins` → `AES50A 1–6`) for channel-by-channel patching. *Play* matches *Record*.
- **Output Blocks:** `AES50A Out 1–16` → `User Out 1–16`; `AES50B Out 1–8` → `User Out 17–24`.

![M32C Input Block Routing](assets/images/input-block-routing.png)

![AES50A Output Block Routing (Future DL32)](assets/images/aes50-a-output-block-routing.png)

![AES50B Output Block Routing (Current DL16)](assets/images/aes50-b-output-block-routing.png)

### Channel Assignment Reference

| Channel | Name | Source | Color | Notes |
| ---: | :--- | :--- | :--- | :--- |
| CH01 | SR POD | DL16 (AES50B-01) | White | AutoMixer Group X → Bus 03 |
| CH02 | Chair | DL16 (AES50B-02) | White | AutoMixer Group X → Bus 03 |
| CH03 | Altar | DL16 (AES50B-03) | White | AutoMixer Group X → Bus 03 (deep notches -12.2 dB @ 306 Hz & 990 Hz) |
| CH04 | SL POD | DL16 (AES50B-04) | White | AutoMixer Group X → Bus 03 |
| CH05 | LAV1 | DL16 (AES50B-05) | Yellow | AutoMixer Group X → Bus 03 |
| CH06 | LAV2 | DL16 (AES50B-06) | Yellow | AutoMixer Group X → Bus 03 |
| CH07–13 | *(Spare)* | DL16 (AES50B-07–13) | Yellow | Available |
| CH14 | Choir Monitor | DL16 (AES50B-14) | Yellow | Discrete Monitor/Aux Out from Yamaha MG16 → GEQ → DL16 Out 1 (CP8 Piano/Organ) |
| CH15 | Choir L | DL16 (AES50B-15) | White | From Yamaha MG16 Main Out (bypasses AutoMixer → DL16 Out 6 to K12.2 Stage L/R) |
| CH16 | Choir R | DL16 (AES50B-16) | White | From Yamaha MG16 Main Out (bypasses AutoMixer → DL16 Out 6 to K12.2 Stage L/R) |
| CH17–32 | *(Future DL32)* | DL32 (AES50A-17–32) | Yellow | Reserved for Mechanical Room DL32 |
| Aux 1–6 | *(Future DL32)* | DL32 (AES50A-01–06) | Green | Reserved for Mechanical Room DL32 |
| Aux 7–8 | USB L / R | USB Return | Yellow | Local USB playback |

### Zone & Matrix Map (7 Configured Zones)

| Zone | Location | Console Source | Phase 1 (Current) | Phase 2 (Future DL32) |
| :---: | :--- | :--- | :--- | :--- |
| **Z1** | Worship Space | Main LR / Mono | Ceiling speakers via FSR ML-800 + K12.2 Choir Mains | Discrete Crown amps + Stereo K12.2s |
| **Z2** | Gathering Space | Matrix 1 | Combined via FSR ML-800 | Dedicated DL32 Out → Crown amp |
| **Z3** | Meeting Room A | Matrix 2 | Combined via FSR ML-800 | Dedicated DL32 Out → Crown amp |
| **Z4** | Meeting Room B | Matrix 3 | Combined via FSR ML-800 | Dedicated DL32 Out → Crown amp |
| **Z5** | Meeting Room C | Matrix 4 | Combined via FSR ML-800 | Dedicated DL32 Out → Crown amp |
| **Z6** | Outside | Matrix 5 | Not discrete | Dedicated DL32 Out 1 |
| **Z7** | Lunchroom / Cafeteria | Matrix 6 | Not discrete | Dedicated DL32 Out 2 |

### Signal Processing Summary
- **Channel HPF:** ~124 Hz on spoken-word and choir channels to remove HVAC rumble and proximity boom.
- **Channel Dynamics:** Brickwall peak limiting (`100:1` ratio) on spoken-word and choir channels to catch mic taps and transients.
- **Main L/R Insert:** `FX8 (Dual GEQ)` Post-Fader for worship space feedback rejection (cuts up to -15 dB in low/low-mid build-up).
- **Matrix 1–4 Inserts:** `FX6` & `FX7 (Dual GEQs)` Pre-Fader for independent overflow room ringing-out.
- **CP8 Monitor GEQ:** Dedicated GEQ on the discrete monitor feed from Yamaha MG16 → DL16 → CP8 Piano/Organ [VERIFY: confirm FX slot number].
- **Mono/Center Bus:** Heavy RMS Compression (`100:1` ratio, `-35.0 dB` threshold) feeding FSR ML-800 and Williams Sound PPA T35.

---

## 6. Local Hardware Manuals & Firmware Archive

All manufacturer manuals, CAD drawings, and archived firmware are stored in the repository's `manuals/` directory:

| Device | Repository Path | Key Files |
| :--- | :--- | :--- |
| **Midas M32C** | `manuals/midas-m32c/` | `M32C_QSG_WW.pdf`, Firmware 4.09, M32-Edit 4.3, USB Drivers |
| **Midas DL16** | `manuals/midas-dl16/` | `DL16_M_EN.pdf`, `QSG_MI_0606-ACJ_DL16_WW.pdf`, Firmware 2.7 |
| **Midas DL32** | `manuals/midas-dl32/` | `QSG_MI_0606-ACR_DL32_WW.pdf`, Firmware 1.8 |
| **Yamaha MG16** | `manuals/yamaha-mg16/` | `mg16x_en_om_a0.pdf` |
| **FSR ML-800** | `manuals/fsr-ml-800/` | `ML-800.pdf`, `ML-800.dxf` |
| **Williams Sound PPA T35** | `manuals/ppa-T35/` | `ppa_t35_manual_en.pdf` |
| **SurgeX SX-1115-RT** | `manuals/surgex-sx1115-rt/` | `install_sx1115_20rt.pdf`, `surgex-ametek_data-sheet_sx-1115-rt.pdf`, Remote Turn-On sheet |
