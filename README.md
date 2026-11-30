# Kalab Awoke Portfolio

Light editorial portfolio for Kalab Awoke, built with React, Vite, and Supabase integration points.

## Portfolio layout

The public site uses a desktop project gallery: two large featured cards followed by a three-column row, with search by project name, category, or technology. All five projects can be opened directly from the grid. On phones, the gallery becomes a single readable column.

The visual system pairs a warm ivory canvas with navy primary actions and sage, peach, and lilac panels. Project cards have category labels, technology tags, and a visible case-study action. Three capability boxes summarize the existing frontend, full-stack, and interaction work. About and Contact use the same panel and button styles.

The hero pairs an organic portrait cutout with a sand-colored backdrop, construction lines, hand-drawn arrows, and handwritten location notes. The artwork uses responsive SVG; the default cutout is derived from the owner's original photo, which remains intact. CMS photo overrides still appear in the same organic frame.

Work, About, and Contact have dedicated views at `#work`, `#about`, and `#contact`, including browser history and direct links. Project details open in a native dialog with keyboard focus handling and Escape to close. The layout adapts to phones and respects reduced-motion preferences. The public site's styles live in `src/editorial.css`; the admin continues to use `src/styles.css`.

Navigation stays at the top while scrolling, with a subtle background and shadow. In-page links account for the header height on desktop and phones so headings remain visible.

Motion includes a staged introduction, project reveals on scroll, card hover and press feedback, animated search-result rearrangement, page transitions, and dialog entrance/exit animations. A slim scroll-progress line tracks the page. The footer's motion control remembers the visitor's preference; operating-system reduced-motion settings also take priority.

The existing project data, Supabase content loading, custom project images, profile photo, and CV settings are retained. Built-in previews for all five sample projects are illustrative interfaces; a custom image set in the CMS replaces a built-in preview. Add the actual live and source URLs to the project records before publishing; the supplied sample records currently link to the GitHub profile.

With Supabase configured, the contact form saves messages through the existing backend. Without it, the form prepares an email draft for the visitor to send; it does not report an unsent draft as a delivered message.

## Run locally

```bash
npm install
npm run dev
```

The public portfolio runs at `http://localhost:5175`. 
To run the private Admin CMS on a separate, dedicated port:

```bash
npm run dev:admin
```
The Admin Console is served in total isolation at `http://localhost:5176`. Without Supabase environment variables, the dashboard runs in demo mode.

## Supabase setup

1. Create a Supabase project and an email/password user.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
3. Copy `.env.example` to `.env` and add the project URL and anon key.
4. Restart the Vite dev server.

The connected dashboard now loads projects, skills, experience, and messages from Supabase. Public visitors can read published projects and submit contact messages; authenticated users can manage the content. The appearance upload keeps a browser fallback and will use Supabase Storage once a restricted `portfolio-assets` bucket is configured for the signed-in owner.

Required `.env` values:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Supabase Auth owns the admin email/password; no password table should be created in your public database. In Supabase, open Authentication → Users → Add user and create the admin account. The app also accepts `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as a compatibility alias, but Vite-prefixed variables are recommended.

## Production build

```bash
npm run build
```

Deploy the repository to Vercel and add the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables.
