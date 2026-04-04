# CollabEdit: Real-Time Collaborative Text Editor

A high-performance, real-time collaborative text editor designed for seamless multi-user document creation. Built as part of the HCL/GUVI Hackathon, this application allows users to edit documents concurrently without conflicts.

---

## 🚀 Live Demo & Video Links

- **Live Application:** [https://text-editor-faw5.onrender.com](https://text-editor-faw5.onrender.com/)
- **Demo Video:** [https://www.loom.com/share/5da90256f1e84135b36d18b4baa81449](https://www.loom.com/share/5da90256f1e84135b36d18b4baa81449)

---

## ✨ Key Features

- **Real-Time Synchronization:** Sub-millisecond latency for real-time document editing across multiple users.
- **Conflict Resolution CRDTs:** Uses Yjs, removing the need for a complex central operational transformation (OT) server.
- **Live Colored Cursors:** Visual indicators showing exactly where collaborators are typing.
- **Rich Text Formatting:** Powered by TipTap, supporting bold, italics, underline, headers, and more.
- **Persistent Storage:** All documents are persistently stored into a PostgreSQL database upon modification.

---

## 🛠 Tech Stack

- **Frontend:** React, TipTap Editor
- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Neon)
- **Collaboration Engine:** Yjs, y-websocket

---

## 🏗 Architecture Overview

CollabEdit utilizes a modern Conflict-Free Replicated Data Type (CRDT) architecture via **Yjs**. 

Unlike traditional Operational Transformation (OT) systems which require a heavy central server to dictate an absolute order of operations (like Google Docs), CRDTs guarantee that all clients end up in the exact same state as long as they receive the same set of updates, regardless of the order they arrive in. 

Our architecture leverages **y-websocket** to relay these lightweight binary updates between clients. The Express Node.js server attaches an in-memory WebSocket server and debounces database writes. When the server detects that the document state has changed, it encodes the final Yjs document state as a binary `Uint8Array` and flushes it seamlessly for persistent storage into the PostgreSQL database.

---

## 💻 Local Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ragesh28/text-editor.git
   cd text-editor
   ```

2. **Install Dependencies:**
   The project is a monorepo setup using npm workspaces. Run the following command in the root directory:
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   You will need to create two `.env` files. Ensure you have a PostgreSQL database ready (e.g., via Neon).

   **`server/.env`**:
   ```env
   # PostgreSQL connection string
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
   PORT=4000
   WS_PORT=1234
   CLIENT_ORIGIN=http://localhost:5173
   ```

   **`client/.env`**:
   ```env
   VITE_API_URL=http://localhost:4000
   VITE_WS_URL=ws://localhost:4000
   ```

4. **Initialize the Database:**
   Run the migration script to create the required tables:
   ```bash
   npm run db:migrate --workspace=server
   ```

5. **Start the Development Servers:**
   Use concurrently to start both the Vite React app and the Express Node.js backend:
   ```bash
   npm run dev
   ```

6. **Open in Browser:**
   Navigate to `http://localhost:5173` to start collaborating!

---

## ⚠️ Known Limitations

- **No Strict User Authentication:** Presence is currently anonymous or randomly generated. There is no session-based authentication or login system (e.g., JWT, OAuth).
- **Simple Presence Logic:** Collaborator names and colors are dynamically assigned without persistent user profiles.
- **Lack of Granular Authorization:** Any user with the document ID URL can view and edit the document.

---

## 🤖 AI Tools Used

Google Antigravity: Used as an agentic IDE to assist with scaffolding the Node.js and React monorepo, generating the Boilerplate for the Yjs CRDT WebSocket implementation, and writing the deployment configuration. Note: All architecture decisions, database provisioning (Neon PostgreSQL), and final testing were done manually.
