# 08 — NoteHub (SEO and Zustand)

🔗 [Live demo](https://react-nextjs-08-zustand.vercel.app)

A note-taking app: browse your notes, filter them by tag, search them, create
new ones, delete the ones you no longer need, and open the details of a single
note. Notes are stored on a remote backend.

The NoteHub from the previous module with SEO improvements, a dedicated page for
creating a note, and a draft that is automatically saved with Zustand, so it
survives a page reload.

## Features

- Pages: home (`/`), notes filtered by tag (`/notes/filter/[...slug]`), note
  details (`/notes/[id]`), and note creation (`/notes/action/create`)
- Sidebar with tag links (All notes, Todo, Work, Personal, Meeting, Shopping);
  the notes area changes without reloading the whole page
- Note preview in a modal over the list; opening the same link directly shows
  the full details page
- Custom 404 page for unknown routes
- Notes list prefetched on the server and hydrated on the client
- Debounced search and pagination (shown only when there is more than one page)
- Create-note form on its own page, with validation: title (3–50 characters,
  required), content (up to 500 characters), tag (one of five values, required)
- The draft of a new note is saved in a Zustand store on every change and
  persisted to `localStorage`; coming back to the form restores the last state
- After a successful creation the draft is cleared, the notes cache is
  invalidated, and the user is taken to `/notes/filter/all`; Cancel goes back to
  the previous route and keeps the draft
- Delete a note with an instant refresh of the list
- Loading and error states for the routes
- Per-page SEO metadata with Open Graph tags for the layout, 404, filter,
  note-details, and create pages
- Roboto loaded globally with `next/font/google`

## Tech stack

- Next.js (App Router) + TypeScript
- TanStack Query
- Zustand (`persist` middleware)
- Yup
- React Paginate
- use-debounce
- Axios
- CSS Modules
- modern-normalize
- next/font (Roboto)

## Project structure

```text
app/
├── @modal/
├── layout.tsx
├── loading.tsx
├── not-found.tsx
├── page.tsx
└── notes/
    ├── [id]/
    ├── action/
    │   └── create/
    │       ├── CreateNote.module.css
    │       └── page.tsx
    └── filter/
        ├── @sidebar/
        ├── [...slug]/
        └── layout.tsx
components/
├── ApiError/
├── EmptyState/
├── Footer/
├── Header/
├── Loader/
├── Modal/
├── NoteForm/
├── NoteList/
├── Pagination/
├── SearchBox/
└── TanStackProvider/
lib/
├── api/
└── store/
    └── noteStore.ts
types/
└── note.ts
```

Each component folder contains the component (`.tsx`) and its styles
(`.module.css`). The shared `Note`, `NoteTag`, and `NoteFormValues` types live
in `types/note.ts`. The HTTP functions are split into separate modules under
`lib/api/`, and the Zustand store lives in `lib/store/noteStore.ts`.

## Getting started

Get an access token in the
[NoteHub API docs](https://notehub-public.goit.study/api/docs) and put it in a
local `.env` file (never commit it):

```bash
cp .env.example .env   # then set NEXT_PUBLIC_NOTEHUB_TOKEN
npm install
npm run dev
```

## Concepts covered

| Concept                       | Where                                 |
| ----------------------------- | ------------------------------------- |
| Static metadata               | `app/layout.tsx`, `app/not-found.tsx` |
| Dynamic metadata              | `generateMetadata` (filter, details)  |
| Open Graph tags               | `openGraph` on every page             |
| Custom font                   | Roboto via `next/font/google`         |
| Client-side navigation        | `Link` to create; `router.push`       |
| Native form handling          | `<form action>` in `NoteForm`         |
| Global client state           | Zustand (`lib/store/noteStore.ts`)    |
| State persistence             | `persist` + `partialize`              |
| Draft autosave                | `onChange` → `setDraft`               |
| Parallel routes               | `@sidebar`, `@modal`                  |
| Catch-all routes              | `app/notes/filter/[...slug]`          |
| Intercepting routes           | note preview in `@modal`              |
| Server prefetch and hydration | `HydrationBoundary` in `page.tsx`     |
| Server state and caching      | TanStack Query, `TanStackProvider`    |
| Loading and error states      | `loading.tsx`, `error.tsx`            |
| Environment variables         | `NEXT_PUBLIC_NOTEHUB_TOKEN`           |
