# Men's Style Blueprint — Color, Layering & Fits for Men

An interactive editorial web application for mastering real-world menswear color theory, layering, patterns, accessories, fits, proportions, garment care, and capsule wardrobe building.

Live site: [fashion.blakepember.net](https://fashion.blakepember.net/)

## Key Features
- **Interactive Outfit Sandbox:** 100+ authentic menswear shades, Denim Washes collection, full HSL custom picker, patterns, fabrics, fits, interactive trouser breaks, customizable Mannequin (skin tone, hair, facial hair, eye color, body shape), real-time Match Analyzer, Lock & Randomize, Shareable URLs, and PNG Fit Card export.
- **Personal Wardrobe Tools:** Saved Outfits (edit/share/filter), My Closet with photo/eyedropper & store-link import, Closet Gap Analyzer (*"What Should I Buy Next?"*), and Trip Packing Planner with deduplicated checklists.
- **Style Guide & Global Quick Search (`⌘K` / `Ctrl+K`):** 16 structured guides across Foundations, Tailoring & Details (Dress Codes, Fitting Room & Tailor's Checklist, Watches & Straps, Accessories, Tie Knots), Personal Style (Undertones, Eye Color & Eyewear, Fragrances, Hair & Grooming), and Care (Laundry & Stain Triage, Folding/Ironing & Travel Suit Packing).
- **Train Your Eye Quiz:** Persistent multi-topic practice with live SVG previews, explanations, and streak tracking.
- **Local-First + Optional Cloud Sync:** Works 100% offline in browser `localStorage` by default, with optional Google Sign-In and cross-device Supabase sync.

## Local Development

```bash
npm install
npm run dev
```

Build & typecheck:

```bash
npm run typecheck
npm run build
```

## Cloud Sync Setup (Optional — Supabase + Google Sign-In)

Men's Style Blueprint runs completely locally in the browser if Supabase environment variables are omitted. To enable Google Sign-In and automatic cross-device cloud sync:

1. **Create a Supabase project** at [supabase.com](https://supabase.com/).
2. **Run the database & storage schema:** Open **SQL Editor** in your Supabase Dashboard and execute the full contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates:
   - `public.user_wardrobe_state` with strict Row Level Security (`auth.uid() = user_id`)
   - The optional private `closet-photos` storage bucket with per-user folder RLS (`<user_id>/*`)
3. **Enable Google OAuth:** In Supabase **Authentication → Providers → Google**, enter your Google OAuth Client ID and Secret, and add your redirect URLs under **Authentication → URL Configuration**:
   - Local dev: `http://localhost:5173`
   - Production: `https://fashion.blakepember.net`
4. **Configure environment variables:** Copy `.env.example` to `.env.local` (ignored by Git) and fill in your public project URL and anon key:

   ```bash
   cp .env.example .env.local
   ```

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

   For production builds (Cloudflare Workers), supply `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your build environment before running `npm run build` and `npx cf deploy --prebuilt --mode production`.
