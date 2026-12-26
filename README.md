# Annunciation of the Lord — Audio System Documentation

Public audio system documentation, non-technical troubleshooting binder, and physical wiring reference for **Annunciation of the Lord Catholic Church (Decatur, AL)**.

- **Online Documentation (GitHub Pages):** `https://annunlord.github.io/audio/` *(enable under Settings → Pages → Source: GitHub Actions)*
- **Printable 3-Ring Binder PDF:** Generated automatically from the same Markdown source (`dist/binder/Annunciation-Audio-System-Binder.pdf`) and published as both a GitHub Actions artifact and a direct download on the GitHub Pages site.

---

## Binder Structure (`docs/`)

| Tab | File | Audience | Contents |
| :--- | :--- | :--- | :--- |
| **Tab 0** | `docs/00-quick-start.md` | For Everyone | 1-page Pre-Service 60-Second Readiness Checklist (laminate for front of binder) |
| **Tab 1** | `docs/01-troubleshooting-everyone.md` | For Everyone | Power outage recovery, visual symptom decision tree, choir/mic quick-checks |
| **Tab 2** | `docs/02-support.md` | Everyone | Who to call and when (escalation matrix + manufacturer support) |
| **Tab 3** | `docs/03-system-states.md` | Staff / Techs | Past, Present, and Desired Future states + architectural "Why" decisions |
| **Tab 4** | `docs/04-wire-diagrams.md` | Techs / Facilities | Full-page landscape SVG wire diagrams (`docs/diagrams/`) & signal flow |
| **Tab 5** | `docs/05-expert-guide.md` | **Audio Techs Only** | Mixing Station, Scene/Show restore, USB fallback, M32C routing & manual index |
| **Tab 6** | `docs/06-remote-access.md` | **Audio Techs Only** | Isolated Protectli + Tailscale remote-access bridge, security model & admin runbook |

---

## Regenerating the Printable Binder PDF Locally

The build environment is packaged in a reproducible, digest-pinned `Dockerfile` and VS Code Dev Container (`.devcontainer/devcontainer.json`) so you do not need to install Node.js or Chromium on your host machine.

### Option 1: One-Command Docker Compose Build (Recommended)
```bash
# Build local binder PDF + static HTML site (injects docs/data/contacts.local.json if present)
docker compose run --rm build

# Build public-safe edition identical to GitHub Pages (never reads contacts.local.json)
docker compose run --rm build-public

# Run automated verification checks
docker compose run --rm verify
```

Outputs are written to:
- **Printable Binder PDF:** `dist/binder/Annunciation-Audio-System-Binder.pdf`
- **Static HTML Site:** `dist/site/index.html`

### Option 2: VS Code Dev Container
Open this repository in VS Code and select **Reopen in Container**. Inside the container terminal, run:
```bash
npm run build
```

---

## Adding Private Support Phone Numbers (For the Printed Parish Binder)

Personal phone numbers and emails are kept **out of git** so they never appear on the public GitHub Pages site.

1. Copy `docs/data/contacts.example.json` to `docs/data/contacts.local.json` (this file is listed in `.gitignore` and will never be committed).
2. Fill in the real parish phone numbers and email addresses in `docs/data/contacts.local.json`.
3. Run `docker compose run --rm build`.
4. Print `dist/binder/Annunciation-Audio-System-Binder.pdf` (US Letter, 3-ring binder margins and landscape diagram pages are already configured).

---

## Hardware Manuals & Backups

- `manuals/` — Archived PDF manuals, CAD drawings, and firmware for Midas M32C, DL16, DL32, Yamaha MG16, FSR ML-800, Williams Sound PPA T35, and SurgeX SX-1115-RT.
- `backup/usb/` — Current deployed M32C USB console backup (dated 2026-12-24).
- `backup/remote-access/` — Provisioning script (`setup-audio-bridge.sh`) and backed-up Netplan, `dnsmasq`, and `nftables` configs for the Protectli Vault FW4B remote-access bridge.
