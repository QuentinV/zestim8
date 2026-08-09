# ZestiM8 🍋

_**Estimate with Zest** – A snappy serverless and secured tool for agile teams to plan smarter and sprint sharper._

## 🧠 What is ZestiM8?

**ZestiM8** is a lightweight, collaborative estimation app for Scrum and Agile workflows. Whether you're using story points, time-based estimates, or t-shirt sizing, ZestiM8 makes it fast, visual, and a little bit fun.

## ⚡ Features

- 🎯 Create estimation sessions with your team
- 🃏 Support for planning poker and blind voting
- 📊 Real-time vote results and statistics (average + median)
- 🔐 Secure by design — powered by WebRTC and a serverless architecture for peer-to-peer communication and zero data retention
- 💸 100% free — no subscriptions, no hidden fees, just frictionless planning
- ✨ Clean UI with a sprinkle of personality

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` — create a session as **Product Owner** or join one as a **Developer** via the QR code / link.

## 🏗️ Tech Stack

| Concern          | Choice                                                 |
| ---------------- | ------------------------------------------------------ |
| UI framework     | React 18 + TypeScript + Vite                           |
| State management | Effector                                               |
| P2P state sync   | [@quentinv/chorus](https://github.com/QuentinV/chorus) |
| UI library       | Material UI (purple & black theme)                     |
| Routing          | React Router (hash)                                    |
| Tests            | Vitest + React Testing Library                         |

## 🎮 How It Works

1. **PO creates a session** → a QR code + join link appear in the header.
2. **Developers join** via QR / link → they appear in the live roster.
3. **PO adds tickets** in the sidebar and selects one to display.
4. **PO starts a round** → developers pick a card (blind).
5. **Auto-reveal** — when all developers have voted, cards flip open with a staggered animation and the **average + median** are shown.
6. **PO can kick** a participant at any time.

### Blind voting

Votes are stored in plaintext in the synced state but **hidden in the UI** until reveal. Everyone sees only their own card and a live "✓ voted / ⏳ waiting" status strip. The PO sees counts, never values, until reveal.

> **Note:** Because this is a casual P2P tool, a curious participant could inspect browser devtools to see vote values before reveal. This is an accepted trade-off for a frictionless, serverless planning poker app.

## 🗂️ Project Structure

```
src/
  lib/          # types, card suites, stats, identity
  session.ts    # Chorus turn-session model + auto-reveal workflow
  pages/        # HomePage, SessionPage
  components/   # SessionLayout, Header, Roster, TicketSidebar, TicketStage, Deck, Card, RevealPanel
  theme.ts      # MUI purple & black theme
```

## 🧪 Tests

```bash
npm test
```

Covers vote statistics (average/median) and the auto-reveal logic (`allDevelopersVoted`).

## 🌐 Deployment

GitHub Actions deploys the `main` branch to GitHub Pages at `https://quentinv.github.io/zestim8/` (see `.github/workflows/deploy.yml`).

## 📄 License

MIT
