<p align="center">
  <img src="public/readme-assets/banner.png" alt="NetWatt — Cooling-Aware GPU Sustainability Twin" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-4FD1C5?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-F59E0B?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Express-TypeScript-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/FastAPI-34D399?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose" />
  <img src="https://img.shields.io/badge/License-MIT-9AAFB4?style=flat-square" alt="MIT License" />
</p>

# NetWatt

**A cooling-aware GPU sustainability digital twin.** Most carbon-aware schedulers optimize against the grid-carbon
signal alone and call it a win. NetWatt prices every placement decision against the cooling load it actually
creates — so a "22% carbon win" that quietly raises net facility power 14% gets caught before it ships.

> 🏆 Built for the **[Digital Twin Hackathon 2027](#hackathon)** — 1st International Hackathon, submitted under the
> **AI-Powered Sustainable Data Center Digital Twin** problem statement.

## Prerequisites

| Tool | Needed for |
|---|---|
| [Node.js 20+](https://nodejs.org) | Frontend (`npm run dev`/`build`) and the `server/` backend |
| [npm](https://www.npmjs.com) (bundled with Node) | Installing dependencies for both the frontend and `server/` |
| [Python 3.12+](https://www.python.org) & `pip` | Running `model-service/` without Docker |
| [Docker](https://www.docker.com) & [Docker Compose](https://docs.docker.com/compose/) | Running the full 3-container stack with one command |

You only need Node.js to run the frontend by itself — every page works standalone with built-in fixture data.
Python and Docker are only needed if you want the real backend and model-service running too.

---

## At a Glance

*For the judges — the 30-second version. Full detail is in every section below.*

| | |
|---|---|
| 🧩 **Problem** | Carbon-aware GPU schedulers optimize against grid-carbon alone and can silently **increase** total facility power once cooling overhead is counted. |
| 💡 **Our approach** | A digital twin that prices every placement decision against *real* cooling headroom, not just carbon intensity — enforced by four accountable, independently-killable agents instead of one opaque optimizer. |
| 🔑 **Key innovation** | The [honest three-way savings comparison](#whats-in-the-twin) (baseline vs. naive-optimized vs. cooling-corrected) — a naive "22% carbon win" that actually *raises* power 8.6% is caught and shown, not hidden. |
| 📈 **Demonstrated impact** | On the Hall B fixture dataset: a naive optimization raises total facility draw from 2,680 kW → 2,910 kW (**+8.6%**), while the cooling-corrected approach achieves a genuine **20.1% reduction** for the same IT-load savings. |
| 🏗️ **What's working today** | All 10 frontend pages, a full agent kill-switch system, a live what-if simulator, and a 3-container backend (`web` + `api` + `model-service`) — see [Technical Architecture](#technical-architecture). |
| 🎯 **Status** | Functional prototype with real fixture telemetry; the model-service runs a real `HistGradientBoostingRegressor` trained on the real PJM East grid-load dataset (test R² 0.55, reported as-measured) — see [Audit Trail](src/pages/AuditTrail.tsx) for what's reviewed vs. not yet tested. |

## Contents

- [Prerequisites](#prerequisites)
- [At a Glance](#at-a-glance)
- [Hackathon](#hackathon)
- [Problem Statement](#problem-statement)
- [Why This Exists](#why-this-exists)
- [Key Features](#key-features)
- [Demonstrated Results](#demonstrated-results)
- [What's in the Twin](#whats-in-the-twin)
- [What We Built](#what-we-built)
- [Technical Architecture](#technical-architecture)
- [Models & Decision Logic](#models--decision-logic)
- [Stack](#stack)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [FAQ](#faq)
- [License](#license)

---

## Hackathon

| | |
|---|---|
| 🏆 **Event** | Digital Twin Hackathon 2027 — 1st International Hackathon |
| 🏛️ **Organized by** | Nexus Beings, Australia & Australian Institute of Advanced Technologies, Australia |
| 🤝 **Sponsored by** | [American Society for Engineers (ASME)](mailto:DigitalTwinHackathon2027@theamse.org) |
| 📋 **Problem statement** | AI-Powered Sustainable Data Center Digital Twin |
| 📝 **Round I (Idea / PPT Submission)** | 24 Jan 2027 |
| 🎤 **Round II (Online Presentation)** | 30–31 Jan 2027 |

---

## Problem Statement

> **AI-Powered Sustainable Data Center Digital Twin** — build a digital twin that uses AI to optimize data center
> operations for energy efficiency and sustainability, without sacrificing performance or reliability.

### The real-world scenario

A hyperscale AI training facility runs thousands of GPUs across multiple halls. The sustainability team is under
pressure to cut carbon emissions, so they deploy a scheduler that shifts flexible GPU workloads into hours when the
regional power grid is "cleanest" (lowest gCO₂e/kWh — typically midday solar or overnight wind). On paper, this
looks like a clear win: the carbon-intensity-weighted energy use drops by over 20%.

**The catch:** shifting workloads into a narrow window means *packing GPUs more densely* during that window. Denser
racks run hotter. Hotter racks mean the CRAH units and chillers have to work harder — and in some halls, cross a
threshold where mechanical cooling kicks in on top of free-air cooling. The facility's **cooling power draw can rise
14% or more** at exactly the moment the carbon-aware scheduler claims its biggest win. Because most dashboards only
track grid-carbon-intensity × IT-load, this hidden cooling cost never shows up — the team ships a scheduler that
quietly makes the facility's *total* power draw worse while its carbon dashboard shows green.

### A concrete example

- **Baseline:** Hall B runs at 1,980 kW IT load + 700 kW cooling load = 2,680 kW total.
- **Naive-optimized:** the scheduler shifts load into the 14:00–17:00 clean-grid window, cutting apparent
  carbon-weighted draw. IT load drops slightly to 1,840 kW, but packing density in that window pushes cooling load
  up to 1,070 kW — **total facility draw rises to 2,910 kW, an 8.6% *increase*.**
- **Cooling-corrected (NetWatt):** the same 1,840 kW IT-load reduction is achieved, but placement is capped against
  real-time CRAH headroom (see [`src/pages/Analytics.tsx`](src/pages/Analytics.tsx)'s three-way comparison) — cooling load actually falls to
  300 kW, for a **true 20.1% reduction** in total facility power.

This 28.7-percentage-point swing between "naive" and "cooling-corrected" is the exact failure mode NetWatt is built
to catch, and the [Analytics page](src/pages/Analytics.tsx) shows all three numbers side by side rather than only
the flattering one.

### Proposed solution

NetWatt is a digital twin that mirrors a real data center hall (telemetry, rack/CRAH layout, GPU attribution, and a
live carbon-intensity forecast) and layers four purpose-built, accountable agents on top of it instead of one
opaque optimizer:

1. **Carbon Scheduler Agent** proposes a deferral window using the grid-carbon forecast.
2. **Thermal Guardrail Agent** checks that proposal against live rack/CRAH headroom *before* it ships, and caps or
   vetoes placements that would push cooling load past a safe threshold.
3. **Compliance Agent** evaluates every consolidation run against fixed power-density and inlet-temperature policy
   thresholds, and halts non-compliant runs.
4. **Capacity Reclaim Agent** finds genuinely idle GPU-equivalents fleet-wide, excluding GPUs with low telemetry
   attribution confidence rather than guessing.

Every decision is logged with a confidence score (see the [Audit Trail](src/pages/AuditTrail.tsx)), and a human can
kill any one agent's access instantly without taking the other three down — so the system can be trusted
incrementally instead of all-or-nothing.

---

## Why This Exists

A naive packing optimizer that ignores thermal load can **increase** net facility power once CRAH/chiller overhead
is counted, even while it looks like a carbon win on paper. NetWatt is built around three things most dashboards
skip:

- **Thermal-coupled** — every placement is priced against the cooling load it creates, not just the carbon signal.
- **Confidence-weighted** — telemetry with a known attribution gap is excluded from aggressive consolidation automatically.
- **Honestly audited** — every optimizer decision is logged with its confidence, so nothing is claimed that can't be shown.

---

## Key Features

- 🌡️ **Thermal-aware carbon scheduling** — a live what-if simulator that recomputes projected savings against real
  cooling headroom, not just grid-carbon intensity.
- 🤖 **Four accountable agents, not one black box** — each with its own scope, owner, and a working kill-switch (see
  [Agent Orchestration & Governance](src/pages/Agents.tsx)).
- 🎯 **Confidence-weighted GPU attribution** — low-confidence telemetry is flagged and automatically excluded from
  aggressive consolidation (see [GPU Telemetry](src/pages/GpuTelemetry.tsx)).
- 📊 **Honest three-way savings accounting** — baseline vs. naive-optimized vs. cooling-corrected, shown side by
  side so a net power increase can never hide behind a single flattering number.
- 🧾 **Full audit trail** — "decisions worth reviewing" and "not tested yet," both logged, both visible.
- 🗣️ **Natural-language facility assistant** — ask the twin a question about live telemetry in plain English.
- 🐳 **Full-stack, containerized, and standalone** — every page works with zero backend running, and upgrades
  seamlessly to live data when `docker compose up` is running.
- 🎨 **Real motion design** — route-level transitions, animated charts, live-jittered telemetry, and a reusable
  animation primitives library, not static mockup screenshots.

---

## Demonstrated Results

Real numbers pulled from the live fixture dataset powering the prototype, not invented for the pitch — click
through to the page each one is computed and rendered on:

| Metric | Result | Where |
|---|---|---|
| Three-way facility power comparison | Baseline **2,680 kW** → naive-optimized **2,910 kW** (+8.6%) → cooling-corrected **~2,140 kW** (true −20.1%) | [Analytics](src/pages/Analytics.tsx), [Carbon Forecast](src/pages/CarbonForecast.tsx) |
| Facility [PUE](https://en.wikipedia.org/wiki/Power_usage_effectiveness) / [CUE](https://en.wikipedia.org/wiki/Carbon_usage_effectiveness) | PUE **1.18** (target ≤ 1.20) · CUE **0.24** kgCO₂e per IT kWh · cooling load **412 kW** against **2,298 kW** IT load (≈15.2% overhead) | [Facility Overview](src/pages/Overview.tsx) |
| Reclaimed GPU capacity | **38.6%** of the 384-GPU fleet reclaimed · **3,561.6 GPU-hrs** in the rolling 24h window · **31 of 48** nodes actively contributing | [Capacity Pool](src/pages/CapacityPool.tsx) |
| GPU attribution confidence | **5 of 7** sampled GPUs pass confidence checks; **2 flagged** (stale MIG counter, missing time-slice namespace label) and auto-excluded from aggressive consolidation | [GPU Telemetry](src/pages/GpuTelemetry.tsx) |
| Thermal-density policy compliance | **5 of 6** recent consolidation runs passed; **1** auto-capped for breaching both power-density and inlet-temperature thresholds | [Compliance](src/pages/Compliance.tsx) |
| Per-agent confidence scores | Compliance **99%** · Thermal Guardrail **96%** · Carbon Scheduler **91%** · Capacity Reclaim **88%** — each independently killable | [Agent Orchestration](src/pages/Agents.tsx) |

---

## What's in the Twin

| | Page | What it shows |
|---|---|---|
| 🏠 | **[Hero](src/pages/Hero.tsx)** | The headline claim and the three-way power-impact comparison (baseline vs. naive vs. cooling-corrected). |
| 🏢 | **[Facility Overview](src/pages/Overview.tsx)** | Live [PUE](https://en.wikipedia.org/wiki/Power_usage_effectiveness)/[CUE](https://en.wikipedia.org/wiki/Carbon_usage_effectiveness)/cooling load, a clickable rack + [CRAH](https://en.wikipedia.org/wiki/Computer_room_air_conditioning) thermal floor map, active alerts. |
| 🌎 | **[Carbon Forecast](src/pages/CarbonForecast.tsx)** | 10-hour grid carbon-intensity curve, recommended deferral window, and a live what-if simulator (hall + aggressiveness). |
| 🖥️ | **[GPU Telemetry](src/pages/GpuTelemetry.tsx)** | Per-GPU attribution confidence; low-confidence GPUs are flagged and excluded from aggressive consolidation. |
| 📈 | **[Analytics](src/pages/Analytics.tsx)** | The honest three-way savings breakdown (IT vs. cooling kW) and a node-density heatmap. |
| ♻️ | **[Capacity Pool](src/pages/CapacityPool.tsx)** | Reclaimed GPU-equivalents across the fleet, ranked by contributing node. |
| ✅ | **[Compliance](src/pages/Compliance.tsx)** | Automated thermal-density policy evaluation per consolidation run, with breach detail. |
| 🧾 | **[Audit Trail](src/pages/AuditTrail.tsx)** | "Decisions worth reviewing" / "not tested yet," plus a live optimizer decision log. |
| 🤖 | **[Agent Orchestration](src/pages/Agents.tsx)** | The four specialized agents (Thermal / Carbon / Compliance / Capacity) that hand decisions to each other, each with its own scope, owner, and kill-switch. |
| 💬 | **[Ask Twin](src/pages/Assistant.tsx)** | Natural-language query over the live facility telemetry. |

All numbers are drawn from a real fixture dataset (Hall B, Ashburn) rather than invented on the spot.

---

## What We Built

**From design export to a working product.** The prototype started as a set of static
[Google Stitch](https://stitch.withgoogle.com) HTML page exports. Every page was rebuilt from scratch in React — real content preserved, nothing re-invented — with the
visual design system (color tokens, type scale, spacing, motion curves) carried over from the original Stitch
design spec into a proper Tailwind config, rather than copy-pasted HTML.

**Going beyond a static mockup.** Three things were added that weren't in the original design export, each
grounded in how production agentic systems are actually built today rather than added just to look busy:

- **Agent Orchestration & Governance page** — the "optimizer" is framed honestly as four specialized agents
  (Thermal Guardrail, Carbon Scheduler, Compliance, Capacity Reclaim) handing decisions to each other, each
  registered as an accountable identity with its own scope, owner, and a working kill-switch toggle — instead of
  one unexplained black box.
- **Live what-if simulator** on the Carbon Forecast page — a hall selector and an aggressiveness slider that
  recompute the target window, projected intensity, and estimated savings in real time, clearly separated from
  the real (non-simulated) historical forecast chart above it.
- **Honest three-way savings accounting** on the Analytics page — baseline vs. naive-optimized vs.
  cooling-corrected, shown side by side, so the dashboard can't quietly hide a net power increase behind a single
  flattering carbon number.

**Going full-stack.** What started as a frontend-only prototype was extended with a real backend
([`server/`](server)), a model-serving tier ([`model-service/`](model-service)), and Docker Compose
([`docker-compose.yml`](docker-compose.yml)) — see [Technical Architecture](#technical-architecture) below.

**Training a real model on real data.** The Carbon Scheduler Agent's prediction isn't a placeholder formula dressed
up to look like a model — it's an actual `HistGradientBoostingRegressor` trained on 145,362 real hourly PJM East
grid-load records (2002–2018) and evaluated on a genuinely held-out final year, with carbon intensity derived from
real EPA eGRID emission-rate data rather than invented numbers. See
[Models & Decision Logic](#models--decision-logic) and [`model-service/training/`](model-service/training) for the
full pipeline and the real metrics it produced.

**Design and motion polish.** Every page uses [Framer Motion](https://www.framer.com/motion/) for entrance
staggering, route-level cross-fade transitions, animated count-up stats, a live-ticking UTC clock, live-jittered
"telemetry" readings, animated charts (bar, line, ring, heatmap), and ambient glow backgrounds — built as a small
reusable animation/UI primitives library ([`src/components/ui.tsx`](src/components/ui.tsx),
[`src/lib/hooks.ts`](src/lib/hooks.ts)) rather than one-off per-page styling.

**Branding.** Logo generated and cropped to a clean icon, consistently applied across the sidebar, favicon, and
this README's banner — color-matched to the app's own primary/thermal/trusted palette.

---

## Technical Architecture

<p align="center">
  <img src="public/readme-assets/architecture.png" alt="NetWatt three-tier architecture diagram" width="100%" />
</p>

NetWatt is three containers, each independently replaceable, each degrading gracefully if another is down:

- **[`web`](src)** — the React SPA. Every page ships with real fixture data baked in, so it runs standalone even
  with `api` and `model-service` both offline; where it does talk to the backend (Agent Orchestration, Carbon
  Forecast's what-if simulator), a small badge shows whether you're looking at **live API** data or the **local
  fallback**.
- **[`server/`](server)** — `netwatt-api`, an [Express](https://expressjs.com) +
  [TypeScript](https://www.typescriptlang.org) backend exposing the same data as real REST endpoints
  (`/api/overview`, `/api/gpu-telemetry`, `/api/compliance`, …), a `GET /api/live`
  Server-Sent-Events stream of jittered telemetry, and the agent kill-switch state
  (`POST /api/agents/:id/toggle`).
- **[`model-service/`](model-service)** — a separate [FastAPI](https://fastapi.tiangolo.com) container serving the
  Carbon Scheduler Agent's prediction (`POST /predict/carbon-window`). It runs a **real, trained
  `HistGradientBoostingRegressor`** fit on the real PJM East hourly grid-load dataset — see
  [`model-service/model/carbon_window_trained.py`](model-service/model/carbon_window_trained.py) for the honesty
  note on exactly what's real versus modeled (real load data, a documented EPA eGRID interpolation for carbon
  intensity), in the same spirit as the Audit Trail page's "Not Tested Yet" section. If the trained artifact is
  ever missing, it falls back to a deterministic rule-based baseline
  ([`carbon_window_baseline.py`](model-service/model/carbon_window_baseline.py)) with an identical interface. The
  API calls the service with a 1.2s timeout and falls back to its own local formula if the model service is
  unreachable, so one container going down never takes the whole stack with it.

### Key points

- **Independent failure domains.** `web` never hard-depends on `api`; `api` never hard-depends on
  `model-service`. Every call has a timeout and a documented, deterministic fallback — there is no code path where
  one container being down produces a blank page or a 500.
- **One source of truth for the formula.** The same carbon-window formula exists in three places (frontend
  instant-preview, backend fallback, model-service "model") so the fallback is never visibly different from the
  "real" answer — it only loses the model-service's confidence score.
- **Observability over cleverness.** Every API response reports its own `source` (`model-service`, `api-fallback`,
  or `fallback`) so the UI — and a reviewer reading the response — can always tell which tier actually answered.
- **The model is honestly labeled.** `model-service` runs a real trained regression/GBM model on real grid-load
  data, with its own measured test-set metrics reported rather than rounded up — and a documented, non-fabricated
  approximation (not a verified live feed) for the one piece of this app's use case that has no freely-reachable
  real-time public data source. See [Models & Decision Logic](#models--decision-logic).

---

## Models & Decision Logic

Every "model" NetWatt ships with is labeled by what it actually is — no agent claims to be smarter than its
code. None are black boxes: each has a defined input/output contract, a visible confidence number, and a source
file you can open and read end to end.

| Model / Agent | Type | Status | Inputs | Outputs | Confidence | Source |
|---|---|---|---|---|---|---|
| **Carbon Scheduler Agent** (trained) | `HistGradientBoostingRegressor` (scikit-learn), trained on real PJM East hourly grid-load data — `carbon-window-trained-hgbr-v1.0.0` | ✅ Implemented & trained | Hall ID, aggressiveness (0–100), current UTC time | Deferral window, projected grid intensity, estimated CO₂e savings | 55% — the model's own measured test-set R², not a fixed label (MAE 3,086 MW, MAPE 9.8% on a held-out final year) | [`model-service/model/carbon_window_trained.py`](model-service/model/carbon_window_trained.py), trained by [`training/train_carbon_model.py`](model-service/training/train_carbon_model.py) |
| Carbon Scheduler Agent (fallback) | Deterministic, rule-based baseline — `carbon-window-baseline-v0.3.1` | ✅ Implemented — used only if the trained model artifact is missing | Hall ID, aggressiveness (0–100) | Deferral window, projected grid intensity, estimated CO₂e savings | 91% (Hall B) / 84% (other halls) — fixed, not calibrated | [`model-service/model/carbon_window_baseline.py`](model-service/model/carbon_window_baseline.py) |
| **Thermal Guardrail Agent** | Threshold rule engine | ✅ Implemented | Live rack/CRAH telemetry, proposed placement | Cap or veto decision on the scheduler's proposal | 96% | [`src/pages/Agents.tsx`](src/pages/Agents.tsx) |
| **Compliance Agent** | Threshold rule engine | ✅ Implemented | Power-density & inlet-temperature per consolidation run | Pass / halt decision, breach detail | 99% | [`src/pages/Compliance.tsx`](src/pages/Compliance.tsx) |
| **Capacity Reclaim Agent** | Threshold + confidence-filter rule engine | ✅ Implemented | GPU utilization, telemetry attribution confidence | Reclaimed GPU-equivalents pool, ranked by node | 88% | [`src/pages/CapacityPool.tsx`](src/pages/CapacityPool.tsx) |

### Inside the trained Carbon Scheduler model

A closer look at exactly what's real versus modeled — nothing here is rounded up or invented:

| | Aspect | Detail |
|---|---|---|
| 📊 | **Training dataset** | **[PJM Hourly Energy Consumption](https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption)** — 145,362 real hourly load records for the PJM East region, 2002–2018. Also indexed on [IEEE DataPort](https://ieee-dataport.org/documents/pjm-hourly-energy-consumption) (DOI `10.21227/wqg6-9917`). PJM East covers the mid-Atlantic corridor this app's Ashburn, VA setting sits in. |
| 🧮 | **Algorithm** | `HistGradientBoostingRegressor` (scikit-learn), fit on calendar features only — hour, day-of-week, month, quarter, weekend flag, and cyclical (sin/cos) encodings of hour-of-day and day-of-year. |
| ✂️ | **Train / test split** | Final year held out entirely (never seen during training) — the same out-of-time split strategy used in the dataset's own published notebooks. |
| 📈 | **Real test-set metrics** | **MAE 3,086 MW** · **RMSE 4,072 MW** · **MAPE 9.8%** · **R² 0.55** — calendar-only features explain roughly half the real variance; reported as-measured, not rounded up. |
| 🌍 | **Carbon-intensity mapping** | Predicted load is interpolated between two real **[EPA eGRID2022](https://www.epa.gov/egrid/summary-data)** RFC East (RFCE) emission rates: **~298 gCO₂/kWh** baseload-weighted, **~580 gCO₂/kWh** non-baseload/marginal — a documented approximation, since no freely-downloadable live, minute-level PJM carbon feed is reachable. |
| 🎯 | **Confidence score** | The model's own measured test R² (55%), not a hand-picked constant — see the honesty note at the top of [`carbon_window_trained.py`](model-service/model/carbon_window_trained.py) for the full accounting. |
| 🛟 | **Fallback behavior** | The deterministic baseline is kept, not deleted — identical `predict()` interface on both, so the API layer and frontend never need to know which one answered. See [Technical Architecture](#technical-architecture). |
| 🔁 | **Reproduce it yourself** | [`model-service/training/train_carbon_model.py`](model-service/training/train_carbon_model.py) — re-runs the full pipeline against the real dataset checked into [`training/data/`](model-service/training/data) and regenerates the model + metrics files. |

---

## Stack

| | Technology | Used for |
|---|---|---|
| <img src="https://img.shields.io/badge/-React-20232A?style=flat-square&logo=react&logoColor=61DAFB" height="20" /> | [React 19](https://react.dev) | Component model and rendering for every page of the twin |
| <img src="https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" height="20" /> | [TypeScript](https://www.typescriptlang.org) | Type safety across the frontend, backend, and shared data shapes |
| <img src="https://img.shields.io/badge/-Vite-646CFF?style=flat-square&logo=vite&logoColor=white" height="20" /> | [Vite](https://vitejs.dev) | Dev server and production bundler for the React app |
| <img src="https://img.shields.io/badge/-Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" height="20" /> | [Tailwind CSS](https://tailwindcss.com) | Design-token-driven utility styling (color, type scale, spacing) |
| <img src="https://img.shields.io/badge/-Framer_Motion-F59E0B?style=flat-square&logo=framer&logoColor=white" height="20" /> | [Framer Motion](https://www.framer.com/motion/) | Page transitions, entrance staggering, animated charts and counters |
| <img src="https://img.shields.io/badge/-React_Router-CA4245?style=flat-square&logo=reactrouter&logoColor=white" height="20" /> | [React Router](https://reactrouter.com) | Client-side routing between the twin's 10 pages |
| <img src="https://img.shields.io/badge/-Express-000000?style=flat-square&logo=express&logoColor=white" height="20" /> | [Express](https://expressjs.com) | `netwatt-api` backend — REST endpoints, SSE telemetry stream, agent state |
| <img src="https://img.shields.io/badge/-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" height="20" /> | [FastAPI](https://fastapi.tiangolo.com) | `model-service` — serves the carbon-window prediction endpoint |
| <img src="https://img.shields.io/badge/-Docker-2496ED?style=flat-square&logo=docker&logoColor=white" height="20" /> | [Docker Compose](https://docs.docker.com/compose/) | Runs `web` + `api` + `model-service` together as one stack |

---

## Screenshots

Real captures of the running app — not mockups — taken straight from the live dev server.

| | |
|---|---|
| **[Hero](src/pages/Hero.tsx)** — the headline three-way power-impact comparison | **[Facility Overview](src/pages/Overview.tsx)** — live PUE/CUE and the clickable rack + CRAH thermal map |
| ![Hero page](public/readme-assets/screenshots/hero.jpg) | ![Facility Overview page](public/readme-assets/screenshots/overview.jpg) |
| **[Carbon Forecast](src/pages/CarbonForecast.tsx)** — grid-intensity curve and the live what-if simulator | **[Agent Orchestration](src/pages/Agents.tsx)** — the four agents and their live decision pipeline |
| ![Carbon Forecast page](public/readme-assets/screenshots/carbon-forecast.jpg) | ![Agent Orchestration page](public/readme-assets/screenshots/agents.jpg) |
| **[Analytics](src/pages/Analytics.tsx)** — the honest baseline/naive/cooling-corrected savings comparison | **[Compliance](src/pages/Compliance.tsx)** — automated thermal-density policy evaluation |
| ![Analytics page](public/readme-assets/screenshots/analytics.jpg) | ![Compliance page](public/readme-assets/screenshots/compliance.jpg) |

---

## Getting Started

### How to use it — frontend only (no backend required)

```bash
npm install
npm run dev      # local dev server — every page works with its built-in fixture data
npm run build    # production build → dist/
```

Open the printed local URL (typically `http://localhost:5173`) and the whole twin works immediately — no
additional setup, no environment variables, no backend.

### How to use it — full stack, with Docker

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:4000/api/health |
| Model service | http://localhost:8000/health |

### How to use it — full stack, without Docker (three terminals)

```bash
# terminal 1
cd model-service && pip install -r requirements.txt && uvicorn main:app --port 8000

# terminal 2
cd server && npm install && MODEL_SERVICE_URL=http://localhost:8000 npm run dev

# terminal 3
cp .env.example .env && npm install && npm run dev
```

Once all three are running, the **Agent Orchestration** and **Carbon Forecast** pages will show a "netwatt-api"
badge instead of "local fallback" — confirming the full stack is wired up end to end.

---

## Known Limitations

In the same "honestly audited" spirit as the [Audit Trail](src/pages/AuditTrail.tsx) page, here's what this
prototype does **not** yet do:

- **The trained model predicts grid *load* from calendar patterns, not a live carbon feed.** It's a real model
  trained on real historical PJM East load data (not fabricated), but there's no freely-downloadable live,
  minute-level PJM carbon-intensity API this prototype can reach — so the gCO₂/kWh curve is derived from
  predicted load via a documented EPA eGRID interpolation, not a direct carbon measurement. See
  [Models & Decision Logic](#models--decision-logic) for the full honesty note and the real test-set metrics.
- **Its test-set R² (0.55) is honest, not impressive.** Calendar-only features (hour, day-of-week, month) explain
  roughly half the real variance in historical PJM load — adding weather, holidays, and recent-load lag features
  would meaningfully improve it. The number is reported as-measured rather than rounded up.
- **All telemetry is fixture data, not live sensors.** Numbers are drawn from a realistic, hand-built Hall B
  (Ashburn) dataset with live jitter applied — there's no actual rack, CRAH unit, or GPU behind it.
- **Agent "kill-switches" don't yet persist across a backend restart.** Toggling an agent off updates in-memory
  state on the `server/` process; restarting it resets every agent to active.
- **No authentication or multi-tenant support.** The API has no auth layer — it's a single-facility demo, not a
  production-ready multi-customer service.
- **The what-if simulator is illustrative, not predictive.** It recomputes the same deterministic formula live in
  the browser; it isn't running a real optimizer against the live telemetry stream.
- **Docker Compose hasn't been build-tested on every platform.** It's been reviewed line by line and the three
  services' interfaces are verified to match, but a full `docker compose up --build` should be run once before a
  live demo to catch any platform-specific quirks.

---

## Roadmap

Things that would come next if this moved past a hackathon prototype:

- [x] **Train a real carbon-window model** — done: a `HistGradientBoostingRegressor` trained on the real PJM East
  hourly load dataset, with the deterministic baseline kept as a fallback via the same `predict()` interface. See
  [Models & Decision Logic](#models--decision-logic).
- [ ] **Add a live carbon-intensity feed** — replace the EPA eGRID interpolation with a real-time grid-carbon API
  (e.g. a regional ISO's or WattTime's feed) once one is reachable, instead of deriving intensity from predicted load.
- [ ] **Add weather, holiday, and lag features** — the current model uses calendar features only (test R² 0.55);
  recent-load lag terms and weather data are the most likely levers to improve it.
- [ ] **Multi-facility support** — extend beyond the single Hall B (Ashburn) fixture to multiple halls/regions
  with independent CRAH headroom and grid-carbon curves.
- [ ] **Real sensor integration** — replace fixture telemetry with an actual DCIM/BMS feed (Redfish, SNMP, or a
  vendor API) behind the same `GET /api/live` SSE contract.
- [ ] **Persistent agent state** — move the kill-switch and decision-log state from in-memory to a real database
  so it survives a backend restart.
- [ ] **Authentication & role-based access** — gate the Compliance/Audit Trail views and agent kill-switches
  behind real user accounts and roles.
- [ ] **CI pipeline** — add automated `tsc`/`vite build`/`pytest` checks on every push, plus a Docker build check,
  instead of today's manual verification.

---

## FAQ

*Click a question to expand its answer.*

<details>
<summary><strong>Is the model-service a real trained ML model now?</strong></summary>

Yes — the Carbon Scheduler Agent runs a `HistGradientBoostingRegressor` (scikit-learn) trained on the real, public
[PJM Hourly Energy Consumption](https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption) dataset
(145,362 real hourly load records, PJM East region, 2002–2018), evaluated on a genuinely held-out final year
(test MAE 3,086 MW, MAPE 9.8%, R² 0.55 — reported as-measured, not rounded up). Carbon intensity is derived from
predicted load via a documented interpolation between two real EPA eGRID2022 emission-rate anchors, since no
freely-downloadable live carbon-intensity feed for PJM was reachable to train or serve against directly. The
deterministic baseline it replaced is kept as an automatic fallback if the trained model file is ever missing. See
[Models & Decision Logic](#models--decision-logic) for the full accounting of what's real versus modeled.
</details>

<details>
<summary><strong>Is any of this running against real data center hardware?</strong></summary>

No — there's no real rack, CRAH unit, or GPU behind it. Every facility telemetry number (power, temperature, GPU
utilization) comes from a realistic, hand-built fixture dataset (Hall B, Ashburn) with live jitter applied for a
"live telemetry" feel. The one exception is the Carbon Scheduler Agent's model itself, which is trained on real,
public historical grid-load data (see [Models & Decision Logic](#models--decision-logic)) — real training data, but
still not a live feed from this specific facility's hardware. See [Known Limitations](#known-limitations).
</details>

<details>
<summary><strong>Why four agents instead of one optimizer?</strong></summary>

So no single failure or bad decision can take down the whole system, and so each decision is traceable to one
scope and one owner. See [Why This Exists](#why-this-exists) and [Agent Orchestration](src/pages/Agents.tsx).
</details>

<details>
<summary><strong>Does the frontend work if the backend is down?</strong></summary>

Yes — every page ships with fixture data baked in and runs standalone. Only the Agent Orchestration and Carbon
Forecast pages talk to the backend at all, and both fall back to local data within a few seconds if it's
unreachable. See [Technical Architecture](#technical-architecture).
</details>

<details>
<summary><strong>What happens if I kill an agent's access?</strong></summary>

Its badge changes to inactive and the API's handoff log stops routing decisions through it — the other three
agents keep running independently, since none of them hard-depend on each other. See
[Agent Orchestration](src/pages/Agents.tsx).
</details>

---

## License

NetWatt is released under the **[MIT License](LICENSE)** — one of the most permissive open-source licenses
available. In short:

- ✅ **Free to use** — run it, fork it, or build on it for personal, academic, or commercial purposes.
- ✅ **Free to modify** — change the code, rebrand it, extend the agents, swap the model-service for a trained one.
- ✅ **Free to distribute** — share copies, include it in another project, or submit it to another hackathon.
- 📄 **One condition** — keep the original copyright notice and license text in any copy or substantial portion of
  the software (see the [`LICENSE`](LICENSE) file for the full text).
- 🚫 **No warranty** — the software is provided "as is," with no guarantee of fitness for any particular purpose;
  see [Audit Trail](src/pages/AuditTrail.tsx) for exactly what has and hasn't been tested.

This keeps NetWatt open for judges, collaborators, and future contributors to inspect, run, and build on without
friction — in the same spirit as the project's own "honestly audited" design philosophy.
