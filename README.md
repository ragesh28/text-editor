# CollabEdit ✦ 

A high-performance, real-time collaborative text editor built for hackathons and modern team workflows. 

## Problem Statement
Traditional rich-text editors lack native real-time collaboration. Without conflict resolution mechanisms, simultaneous edits from multiple users overwrite each other, causing data loss. The problem is implementing a reliable data structure over WebSockets that permits uncoordinated simultaneous inputs while achieving eventual consistency.

## Tech Stack & Architecture
- **Frontend**: React (Vite) + TipTap
- **Backend API**: Node.js + Express
- **Real-Time Sync**: `y-websocket` (WebSockets)
- **Database**: PostgreSQL (via `pg`)
- **CRDT Engine**: **Yjs**

### How CRDT Conflict Resolution Works
This project uses **Yjs**, a Conflict-free Replicated Data Type (CRDT) library. Instead of a central server deciding which edit "wins," every client's keystroke is cryptographically tracked as an operation in a purely mathematical data structure. 
1. When User A types "Hello", an operation is generated and inserted into their local Yjs document (`Y.Doc`).
2. This operation is immediately serialized into a compact binary vector and broadcasted over WebSockets to all other connected clients.
3. User B receives the binary vector and applies it to their own `Y.Doc`.
4. Even if User A and User B edit the exact same sentence at the exact same millisecond, the mathematical properties of the Yjs CRDT guarantee that both clients will seamlessly merge the changes to reach **the exact same final state** without conflicts.

## Project Structure
This repository is a monorepo setup containing both client and server applications.

```text
.
├── client/          # React + Vite frontend (TipTap Editor, React Router)
├── server/          # Node.js + Express REST API & y-websocket Server
└── package.json     # Monorepo root configuration (concurrently, build scripts)
```

## Running Locally

### 1. Database Setup
1. Create a PostgreSQL database (e.g., via Neon, Supabase, or locally).
2. Copy `server/.env.example` to `server/.env`.
3. Add your PostgreSQL connection string:
   ```ini
   DATABASE_URL=postgresql://user:password@localhost:5432/collabeditor
   ```

### 2. Install Dependencies
In the root directory, run:
```bash
npm run install:all
```

### 3. Run Migrations
Run the initial database migration to create the `documents` table:
```bash
npm run db:migrate
```

### 4. Start the Application
Start the development server (runs Express, WebSockets, and Vite concurrently):
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in two different browser windows to begin real-time collaboration!

## Production Deployment (e.g., Render)
This application is fully production-ready and optimized for single-port deployments. The Express REST API and Yjs WebSocket server have been merged to share the same HTTP server port.

1. **Build Command**: `npm run build` (Builds the Vite frontend to `client/dist/`)
2. **Start Command**: `npm start` (Starts the Node server)
3. Set your production environment variables (`DATABASE_URL`, `NODE_ENV=production`). The Node server will automatically serve the built React files dynamically, and all frontend API/WebSocket requests will resolve correctly to the `origin`.

---
*Built securely. Zero hardcoded secrets.*
