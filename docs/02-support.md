# Support & Escalation Guide (Who to Call & When)

Use this tab whenever **Tab 1 (Troubleshooting: For Everyone)** does not resolve an issue within 3 minutes, or when equipment requires repair, replacement, or configuration changes.

---

## 1. Escalation Matrix — Who to Call & When

| Urgency / Situation | Who to Call First | Contact Info | When to Call |
| :--- | :--- | :--- | :--- |
| **Tier 1 — Pre-Mass / During Mass Emergency** *(No sound after Tab 1 checks, severe feedback, dead sanctuary mics)* | **{{contacts.audio_lead.name}}** | **Phone:** {{contacts.audio_lead.phone}}<br>**Email:** {{contacts.audio_lead.email}} | Immediately if Tab 1 steps do not fix the issue within 3 minutes |
| **Tier 1 Backup** *(Audio Lead unreachable)* | **{{contacts.backup_tech.name}}** | **Phone:** {{contacts.backup_tech.phone}}<br>**Email:** {{contacts.backup_tech.email}} | If the Parish Audio Lead does not answer within 2 minutes before Mass |
| **Choir / Music Issues** *(Yamaha MG16 mix, K12.2 mains, Piano/Organ CP8 monitors)* | **{{contacts.choir_director.name}}** | **Phone:** {{contacts.choir_director.phone}}<br>**Email:** {{contacts.choir_director.email}} | Music balance, choir mic issues, or rehearsal setup questions |
| **Building Power, Room Access** | **{{contacts.facilities.name}}** | **Phone:** {{contacts.facilities.phone}}<br>**Email:** {{contacts.facilities.email}} | Circuit breakers, mechanical room access, power outages, or church WAN Ethernet uplink |
| **Non-Urgent Parish Coordination** | **{{contacts.parish.name}} Office** | **Phone:** {{contacts.parish.office_phone}}<br>**Hours:** {{contacts.parish.office_hours}} | Scheduling special events (weddings, funerals, visiting musicians) |
| **Tier 3 — Hardware Failure / Wiring Upgrade** | **{{contacts.integrator.name}}** | **Phone:** {{contacts.integrator.phone}} | Failed amplifiers/speakers, physical cable faults, Phase 2 DL32 / wallplate upgrades |

---

## 2. Information to Gather Before Calling

Having these 4 quick facts ready cuts troubleshooting time in half:

1. **What is failing?** *(Everything? Spoken word only? Choir only? One specific mic? Overflow rooms? Hearing assist?)*
2. **Did power flicker or go out recently?** *(Even a 1-second blip resets the FSR wallplates.)*
3. **What color is the DL16 AES50 light in the Sacristy rack?** *(Solid Green, Flashing, Red, or Off?)*
4. **Which Tab 1 steps have you already tried?**

---

## 3. Equipment Manufacturer Technical Support

For Tier 2 Audio Techs and Facilities when diagnosing hardware faults or warranty claims (local manuals are stored in the repository under `manuals/`):

| Equipment | Manufacturer | Support Resource | Local Manual Folder |
| :--- | :--- | :--- | :--- |
| **M32C / DL16 / DL32** | Midas (Music Tribe) | [community.musictribe.com](https://community.musictribe.com) | `manuals/midas-m32c/`, `midas-dl16/`, `midas-dl32/` |
| **X18 Air (Occasional Choir Mixer)** | Behringer (Music Tribe) | [community.musictribe.com](https://community.musictribe.com) | *(Online / Music Tribe)* |
| **Vault FW4B (Remote-Access Bridge)** | Protectli | [kb.protectli.com](https://kb.protectli.com/) | `backup/remote-access/` |
| **K12.2 Mains & CP8 Monitors** | QSC Audio | [qsc.com/support](https://www.qsc.com/support/) &bull; 1-800-772-2834 | *(Online / QSC Support)* |
| **MG16 Choir Sub-Mixer** | Yamaha Pro Audio | [usa.yamaha.com/support](https://usa.yamaha.com/support/) | `manuals/yamaha-mg16/` |
| **ML-800 Room Combiner & ML-116 Wallplate** | FSR Inc. | [fsrinc.com](https://fsrinc.com/) &bull; 1-800-332-3771 | `manuals/fsr-ml-800/` |
| **PPA T35 Hearing Assistance** | Williams AV | [williamsav.com/support](https://williamsav.com/support/) &bull; 1-800-328-6190 | `manuals/ppa-T35/` |
| **SX-1115-RT Power Sequencer** | SurgeX (AMETEK) | [ametekesp.com/surgex](https://www.ametekesp.com/surgex) &bull; 1-800-645-9721 | `manuals/surgex-sx1115-rt/` |
| **CDi1000 Amplifiers** | Crown (Harman) | [crownaudio.com/en-US/support](https://www.crownaudio.com/en-US/support) | *(Online / Harman Pro)* |

---

## 4. Note on Privacy & Updating Contacts

> [!NOTE]
> Personal phone numbers and email addresses are **intentionally excluded** from the public GitHub repository and GitHub Pages website. To print a parish binder containing real phone numbers, create a local `docs/data/contacts.local.json` file (which is gitignored and never uploaded) and rebuild the PDF using the instructions in `README.md`.
