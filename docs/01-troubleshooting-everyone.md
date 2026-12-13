# Troubleshooting Guide — For Everyone

> [!TIP]
> **No technical background required.** Anyone (ushers, sacristans, clergy, or choir members) can safely follow every step in this tab. You will **never** be asked to change settings inside the digital mixer here.

> [!WARNING]
> **3-Minute Rule:** If the steps below do not restore audio within 3 minutes—especially right before Mass—**stop** and call for help using **Tab 2 (Support & Escalation)**. Do not unplug rack cables or press buttons on the M32C mixer.

---

## 1. Emergency Power Outage Recovery

When the building loses power (even for a brief flicker), the **FSR room-combining system controlled by the panel in the sacristy and the wall plate by the piano defaults to OFF and UNCOMBINED**. Even if the microphones and digital mixer are working perfectly, **no spoken-word sound will reach the ceiling speakers until you reset the two wall panels below.**

### Step A: Check the Wall Plate (Near Choir / Piano Area)

1. Get the key which is on the tabernacle key chain.
2. Go to the **FSR ML-116 wallplate** located near the choir/piano area:
3. Press the **Mixer Control ON** button (the button with the **microphone icon**). Confirm the LED indicator lights up.
4. Press the **LOCAL MIXER ON/OFF** button. This tells the building system to accept audio from the church microphones.
5. Ignore the Music Note button. It does not matter.
6. Make sure the level is at the level indicated.

<div style="break-before: page; page-break-before: always;"></div>

#### FSR ML-116 Wallplate near Choir

![FSR ML-116 Wallplate near Choir/Piano](assets/images/fsr-ml116.png)

#### Make it look like this:

![FSR ML-116 Wallplate near Choir/Piano](assets/images/fsr-ml116-piano-2.jpg)

### Step B: Check the Audio Zone Combiner (In Sacristy)
Verify the Gathering Space and overflow rooms are mixed with the main worship space. 

1. Get the key which is on the tabernacle key chain which is the same as the one for the wallplate near the choir/piano area.
2. Go to the **Sacristy**:
3. Locate the wall panel behind the door labeled FSR / ML-116.
4. Ensure the **Mix** buttons are all lit for Room A, Room B, Room C, and Gathering space. If they are not, press the Mix Buttons.

![Sacristy Church and Hall Room Combiner Wall Panel](assets/images/sacristy-combiner-marked.jpg)

### Step C: Check the Sacristy Rack & Safe Power Cycle
If Steps 1 and 2 are complete and there is still **no spoken-word sound**, check the Sacristy equipment rack:

> [!TIP]
> If you can't get to the rack, locate the power cord just to the right of the equipment cabinet above the countertop.
> Unplug both of them and plug them back in to cycle all of this equipment's power.

1. In the sacristy, above the choir mixer there is a small amount of equipment behind a padlock. That's the equipment for this step.
2. Look at the **Midas DL16** stagebox pictured below. Confirm it is powered on and the green **AES50** light on the front next to "MIDAS" logo is solid **GREEN**.
3. If the AES50 light is **RED**, **flashing**, or **dark**, perform a **Safe System Power Cycle**:
   - Turn **OFF** the power switch on the **Midas M32C** and **Midas DL16** (or the rack power strip).
   - **Wait 15 full seconds.**
   - Turn **ON** the **Midas M32C** and **Midas DL16**.
   - Wait **30 seconds** for the system to boot. Confirm the DL16 **AES50** light turns solid **GREEN**.
   - Re-check Steps 1 and 2 on the FSR wall panels (in case power cycling affected them).

![DL16 AES50 Light Locations](assets/images/AES50LightLocations-marked.jpg)

<div style="break-before: page; page-break-before: always;"></div>

---

## 2. Symptom-Based Decision Tree

Start at the top and follow the arrow that matches what you hear (or don't hear):

```mermaid
flowchart TD
    Start(["Audio Problem Detected"]) --> Q1{"Is there ANY sound\nanywhere in the church?"}

    Q1 -->|No sound at all| A1["1. Do Power Outage Recovery\n(Choir FSR + Sacristy Combiner)\n2. Check DL16 AES50 light is GREEN\n3. Check Choir K12.2 power switches"]
    A1 --> A1Done{"Sound restored?"}
    A1Done -->|Yes| OK(["System Ready"])
    A1Done -->|No| Call["STOP: Call Parish Audio Lead\n(See Tab 2)"]

    Q1 -->|Some sound works| Q2{"Which part is\nhaving a problem?"}

    Q2 -->|Spoken word dead,\nChoir works| S1["Check FSR Wallplate (Choir)\n+ Sacristy Combiner LEDs\n+ DL16 GREEN light"]
    Q2 -->|Choir mains or\nPiano/Organ monitors dead| S2["Check Yamaha MG16 power/mutes\nCheck K12.2 Stage L & R power\nCheck CP8 Piano & Organ power"]
    Q2 -->|One mic dead or\nsquealing/feedback| S3["Check mic mute switch & battery\nConfirm mic is not pointed at speaker\nMove speaker closer to mic"]
    Q2 -->|Overflow rooms or\nhall have no sound| S4["Go to Sacristy Room Combiner\nPress Mix buttons until LEDs light"]
    Q2 -->|Hearing Assist\nnot working| S5["Check PPA T35 power & audio LED\nTest with fresh receiver batteries"]

    S1 & S2 & S3 & S4 & S5 --> Fixed{"Resolved?"}
    Fixed -->|Yes| OK
    Fixed -->|No| Call
```

---

## 3. Step-by-Step Symptom Playbooks

### Symptom A: No Sound Anywhere in the Church
1. Perform **Section 1 (Emergency Power Outage Recovery)** — both the Choir FSR wallplate and the Sacristy Room Combiner.
2. Check the Sacristy rack: verify the **M32C** and **DL16** are powered on and the DL16 **AES50** LED is solid **GREEN**.
3. If the AES50 LED is not green, perform the **Safe System Power Cycle** (Step C above).
4. If still silent, call the **Parish Audio Lead** (Tab 2).

### Symptom B: Spoken Word Mics Are Dead, But Choir Music Works
*Why this happens:* Choir music plays through the **QSC K12.2** speakers, while spoken word plays through the **downward-firing ceiling speakers** via the **FSR ML-800**. That means the FSR system is almost certainly turned off or uncombined.
1. Go to the **Choir/Piano FSR ML-116 wallplate** and press **Mixer Control ON** (mic icon) and **LOCAL MIXER ON/OFF**.
2. Go to the **Sacristy Room Combiner** and verify the room LEDs are lit.
3. Test the **Altar** or **Ambo (Podium)** mic (these are wired and have no batteries). If wired mics work but only a wireless mic is silent, go to **Symptom D**.

### Symptom C: Choir Mains (K12.2) or Piano/Organ Monitors (CP8) Are Dead
*How they are wired:* The two **QSC K12.2** mains (**Stage Left** → passthrough → **Stage Right**) and two **QSC CP8** monitors (**Piano** → passthrough → **Organ**) are daisy-chained in pairs. **If the first speaker in a pair is turned off or unplugged, the second speaker may still pass audio—or if power is out to that circuit, both go silent.**
1. **Check the Yamaha MG16** choir mixer:
   - Is the power switch on and the power LED lit?
   - Are the **Main Stereo** faders raised to their normal marked position and **not muted**?
   - Are individual choir/instrument channel **ON** buttons illuminated?
2. **Check the QSC K12.2 Mains (Stage Left & Stage Right)**:
   - Look at the power LED on the front/rear of both speakers. Ensure the rear power switch is **ON** and the power cord is firmly seated.
   - Check that the XLR cable from Stage Left to Stage Right is firmly clicked in.
3. **Check the QSC CP8 Monitors (Piano & Organ)**:
   - Confirm both rear power switches are **ON** and gain knobs are at their normal marked position.
   - Confirm the MG16 **Aux / Monitor** send knobs are turned up.
   - Remember: the CP8 monitor signal passes through the Sacristy **DL16** for feedback EQ, so verify the DL16 is powered on with a solid **GREEN** AES50 light.

### Symptom D: One Microphone Is Dead or Squealing (Feedback)
1. **If it is a Wireless Lavalier (LAV1 / LAV2):**
   - Check that the bodypack power switch is **ON** and **Mute** is **OFF**.
   - Check the battery meter on the pack; if low or flashing, replace with fresh alkaline AA batteries immediately.
   - Make sure the lavalier clip is positioned on the lapel/chest (not buried under vestments or rubbing against fabric).
2. **If it is a Wired Podium / Altar / Chair Mic:**
   - Check whether the microphone base has a local mute button/LED and ensure it is unmuted.
   - Confirm the XLR cable is clicked firmly into the mic base and floor/wall jack.
3. **If a Microphone Is Squealing (Feedback):**
   - Ask the speaker to step **closer** to the microphone (4–6 inches away) and speak clearly, rather than backing away.
   - Make sure no handheld or choir mic is pointed directly toward the **K12.2** speakers or **CP8** monitors.
   - If feedback persists during a service, mute only that individual channel on the **Yamaha MG16** (if it is a choir mic) or contact the **Parish Audio Lead** (if it is a sanctuary mic).

### Symptom E: Overflow Rooms or Hall Have No Sound
1. Go to the **Sacristy** wall panel labeled **CHURCH & HALL ROOM COMBINER**.
2. Press the **Mix** buttons (e.g., **Mix 1-2**, **Mix 2-3**, **Mix 3-4**) corresponding to the rooms that need audio.
3. Confirm the LEDs next to the pressed buttons stay lit.
4. Check local volume knobs in the overflow room (if equipped) to ensure someone did not turn the room volume all the way down.

### Symptom F: Hearing Assistance (Williams Sound PPA T35) Is Not Working
1. Check the **PPA T35** transmitter in the Sacristy rack: confirm the power light is **ON** and the audio level indicator responds when someone speaks into a sanctuary microphone.
2. On the parishioner's pocket receiver:
   - Confirm it is tuned to the **same channel** as the PPA T35 transmitter.
   - Check the volume wheel and replace the AA batteries.
   - Confirm the earpiece/neckloop is pushed all the way into the headphone jack.

---

## 4. What NOT to Do (For Non-Technical Users)

> [!CAUTION]
> - **Do NOT** press buttons or turn knobs on the **Midas M32C** front panel.
> - **Do NOT** unplug or swap cables on the back of the **DL16**, **M32C**, or **FSR ML-800**.
> - **Do NOT** open **Mixing Station** to adjust EQ, routing, or scenes unless you are a designated Audio Tech (see **Tab 5**).
