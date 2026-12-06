# PipDay — Daily To-Do & Consistency Tracker

A mobile-first, personal Daily To-Do & Consistency Tracker PWA built with Next.js (App Router), Tailwind CSS, Lucide Icons, Recharts, and Supabase (Auth + PostgreSQL).

## Features

- **Mobile-First PWA:** Designed for 375px–430px screens with a fixed bottom navigation bar (`Tasks`, `Analytics`, `Profile`), standalone home-screen installability (`public/manifest.json` + icons), and touch-friendly targets.
- **Core Task Management:** Add, edit, and delete tasks via a bottom sheet modal with priority color coding (`High`, `Medium`, `Low`), optional notes, due dates, filters, and optimistic completion toggles with strike-through animations and confetti on 100% completion.
- **Interactive Mood Mascot & Dynamic Motivation:** Duolingo-inspired animated SVG companion (`Pip`) with *Ecstatic*, *Focused*, and *Worried* mood states driven by daily completion progress and streaks.
- **Consistency & Analytics:** Mon–Sun completed vs. total Recharts bar chart, GitHub-style monthly consistency heatmap calendar, active/longest streak counters, and priority completion breakdown.
- **Supabase Auth & RLS:** Email/password authentication with Row Level Security policies ensuring users only access their own profile and tasks.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create Supabase tables & RLS policies:**
   Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase **SQL Editor**.

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase Project URL and Publishable/Anon Key:
   ```bash
   cp .env.example .env.local
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## Deploy on Vercel

Import the repository in Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**, and deploy.
