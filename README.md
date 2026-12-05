# Booqly Admin Panel (Next.js)

The Booqly admin panel designs, built as a Next.js 15 App Router project. All 10 desktop screens and the full phone version are included, with every interaction from the designs working.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

Requires Node.js 18.18 or newer (20+ recommended).

## Pages

| Route | Screen |
|---|---|
| `/` | Overview |
| `/users` | Users & plans (filters, user detail, suspend / delete with confirm + undo) |
| `/bookings` | Bookings (search, status filters, booking detail, issues, refunds, notes) |
| `/verification` | Verification queue and document review |
| `/moderation` | Moderation (reports, reviews, content) |
| `/payments` | Payments, Booqly fee, failed payments, payouts |
| `/subscriptions` | Subscriptions, plans, activity log |
| `/support` | Support tickets and replies |
| `/admin-log` | Admin activity log and roles & access |
| `/states` | Loading, empty, error, offline and no-access states (reference) |
| `/more` | Phone "More" menu |

From 768 px up the desktop design shows (the sidebar collapses to icons under 1200 px).
Below 768 px the phone design shows, with its bottom navigation.

## Project structure

```
app/
  layout.tsx          fonts (Outfit + Playfair Display, self-hosted) and metadata
  globals.css         focus ring, sidebar collapse, desktop/phone switch
  <route>/page.tsx    one page per screen
components/
  Responsive.tsx      renders the desktop or phone design by screen width
  screens/*.jsx       one component per designed screen (desktop + Phone*)
lib/
  dc.js               small state helper: each screen's Logic class + useLogic()
```

Each screen file has two parts:

1. **`class Logic`**: the screen's sample data, state and actions (filters, confirm dialogs, toasts, undo).
2. **The component**: the markup, using the values `Logic.renderVals()` returns.

## Connecting your backend

The sample data lives inside each screen's `Logic` class (for example the `users`, `bookings` or `tickets` arrays).
To go live:

- Replace those arrays with data from your API (fetch in the page, or inside `Logic` and call `this.setState`).
- Replace the action handlers (refund, suspend, approve, reply, etc.), which currently update local state and show a toast, with API calls.
- Add authentication (for example NextAuth or your own session) in `app/layout.tsx` or with middleware, and use the admin's role to hide screens they can't access (see the "No access" state on `/states`).

## Notes

- Desktop and phone designs are both rendered and switched with CSS, so each keeps its own state. If you want them to share state, move the data into a shared store (React context, Zustand, or server data).
- Colours and fonts follow the Booqly brand: blues #759CC9 / #3D6698 / #2F5A8A, pinks #EDCAD7 / #E0A3BD / #FBE1EC, text #141B2D / #4A5468.
