# Bookmark Vault MVP

> A fast, elegant personal bookmark manager to save links, tag them, find them instantly, and manage your web collection effortlessly.

---

## Product Requirement Document (PRD)

### Job to be Done
Help users capture, organize, and retrieve web links quickly without friction or context switching.

### Scope & Roadmap

#### Phase 1 (Core MVP - Active)
- [x] **Add Bookmark**: Input URL, title, notes, and comma-separated tags with inline Zod validation.
- [x] **Vault List View**: Filterable cards showing titles, domain favicons, tags, notes, creation dates, and action buttons.
- [x] **Search & Filter**: Real-time query search across titles, notes, and tags + single-click tag chip filter.
- [x] **Favorite / Archive Toggles**: Quick star to favorite, flag to archive, and dedicated view tabs.
- [x] **Edit & Delete**: Full edit modal/drawer to update bookmark metadata and quick delete confirmation.

#### Phase 2 (Upcoming Enhancements)
- [ ] Auto-fetch page title, favicon, and meta description via link scraper.
- [ ] Folder & collection hierarchies.
- [ ] Duplicate URL detection alert.
- [ ] Global keyboard shortcuts (`Ctrl+K` search, `N` new bookmark).
- [ ] Import bookmarks from browser HTML exports (Chrome/Firefox/Safari).

---

## Tech Stack
- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Components & Client Hooks)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (Custom Dark Glassmorphic Design System)
- **Database**: [SQLite](https://sqlite.org/) via [Prisma ORM](https://www.prisma.io/)
- **Validation**: [Zod](https://zod.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## Project Structure
```text
bookmark-vault/
├─ app/
│  ├─ page.tsx             # Dashboard view with stats & quick actions
│  ├─ bookmarks/
│  │  ├─ page.tsx          # Full Vault view with search & filters
│  │  └─ [id]/page.tsx     # Single Bookmark details & editing
│  ├─ api/
│  │  └─ bookmarks/
│  │     ├─ route.ts       # GET (list/search) & POST (create)
│  │     └─ [id]/
│  │        ├─ route.ts    # GET (details), PATCH (edit), DELETE
│  │        └─ toggle/
│  │           └─ route.ts # POST (favorite/archive toggle)
│  └─ layout.tsx           # Main application root layout & navbar
├─ components/
│  ├─ navbar.tsx           # Glassmorphic top navigation bar
│  ├─ bookmark-form.tsx    # Modal/panel form with Zod validation
│  ├─ bookmark-card.tsx    # Responsive bookmark card item
│  ├─ search-bar.tsx       # Live search & active tag filters
│  └─ tag-chip.tsx         # Tag badge component with quick filter
├─ lib/
│  ├─ prisma.ts            # Global Prisma Client instance
│  ├─ validators.ts        # Zod validation schemas
│  └─ metadata.ts          # Favicon & URL metadata helpers
├─ prisma/
│  └─ schema.prisma        # Prisma SQLite data model
└─ README.md               # Project documentation & PRD
```

---

## Data Schema (`schema.prisma`)

```prisma
model Bookmark {
  id          String   @id @default(cuid())
  url         String   @unique
  title       String
  description String?
  notes       String?
  tags        String   // Comma-separated tags (e.g. "tech,nextjs,design")
  favorite    Boolean  @default(false)
  archived    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Push database schema to local SQLite
npx prisma db push

# 3. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
