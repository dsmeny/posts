# Posts

A small full-stack app for writing, editing and deleting posts.

- **Client:** React 19, Vite, TanStack Query, TanStack Router, Tailwind CSS
- **API:** Express 5 on Node, storing posts in a [Turso](https://turso.tech) (libSQL) database
- **Shared:** one zod schema validates posts on both sides

## Requirements

- Node.js 24 or newer. The API runs its TypeScript files directly, with no build step.
- A Turso database, or a local SQLite file if you'd rather not create an account (see step 3).

## Setup

### 1. Clone the repository

```sh
git clone https://github.com/dsmeny/posts.git
cd posts
```

### 2. Install dependencies

The client and the API have separate `package.json` files, so install both:

```sh
npm install
npm install --prefix api
```

### 3. Create a database

Pick one of the two options.

**Option A: Turso**

With the [Turso CLI](https://docs.turso.tech/cli/introduction) installed and logged in:

```sh
turso db create posts
turso db show posts --url      # the database URL
turso db tokens create posts   # the auth token
```

You can also create the database and token in the Turso dashboard.

**Option B: a local SQLite file**

No account needed. Use a `file:` URL in the next step and any non-empty value for the token.

### 4. Add your credentials

Create `api/.env`. This file is ignored by git; never commit it.

For Turso:

```sh
TURSO_DATABASE_URL=libsql://your-database-name.turso.io
TURSO_AUTH_TOKEN=your-token
```

For a local file:

```sh
TURSO_DATABASE_URL=file:local.db
TURSO_AUTH_TOKEN=local
```

The local file is created in `api/` the first time the API starts.

Both variables are required. Without them the API stops at startup with
`Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in api/.env`.

### 5. Start the app

```sh
npm run dev
```

This starts both servers and opens the app in your browser:

- the client at http://localhost:5173
- the API at http://localhost:3001

The `posts` table is created automatically on first start, so there is nothing to migrate.
The client calls `/api/...` on its own origin and Vite forwards those requests to the API.

## Scripts

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the client and the API together |
| `npm run dev:client` | Start only the Vite dev server |
| `npm run dev:api` | Start only the API, restarting on changes |
| `npm run typecheck` | Type-check the client, the API and the shared code |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check, then build the client into `dist/` |
| `npm run preview` | Serve the built client locally |

## Project layout

```
api/      Express API and database access
shared/   The post schema and types used by both the client and the API
src/      React client: routes, components, hooks
```

## API

All routes are under `/api/posts`.

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/api/posts?page=1&limit=5` | List posts, newest first |
| `GET` | `/api/posts/:id` | Get one post |
| `POST` | `/api/posts` | Create a post from `{ "title", "body" }` |
| `PUT` | `/api/posts/:id` | Replace a post's title and body |
| `DELETE` | `/api/posts/:id` | Delete a post |
