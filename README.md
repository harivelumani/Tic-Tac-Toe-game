# Real-Time Multiplayer Tic-Tac-Toe

A production-ready, server-authoritative multiplayer Tic-Tac-Toe game using Nakama for the real-time backend and React (Vite) for the frontend.

## Architecture Overview

This project uses a client-server model where **Nakama** serves as the authoritative backend. 

*   **Backend (`/backend`)**: Uses Nakama's embedded JavaScript runtime to execute custom Match logic. The backend logic is written in TypeScript and handled via an `esbuild` process to bundle it into `data/modules/index.js` which Nakama runs natively. The server coordinates players, validates every move, updates the board, and evaluates win conditions. Clients are merely "dumb" renderers sending intent (moves) to the server.
*   **Frontend (`/frontend`)**: A React application powered by Vite, utilizing TailwindCSS for a modern, sleek aesthetic. It uses the official `@heroiclabs/nakama-js` client SDK to maintain a WebSocket (`Socket`) connection to the remote backend.

## Deployment Instructions

### Backend (Nakama Server)

#### Local Deployment
1. **Prerequisite**: Ensure **Docker Desktop** or the Docker Engine is running.
2. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
3. Boot up the Nakama instance and CockroachDB:
   ```bash
   docker-compose up -d
   ```
   *Nakama will bind to ports 7349, 7350, and 7351. You can visit the Nakama Console at `http://127.0.0.1:7351` (admin/password).*

#### Cloud Deployment (AWS / DigitalOcean)
To deploy this remotely:
1. Provision a Linux VM (e.g., Ubuntu) and install Docker.
2. Transfer the `backend` folder to the remote VM.
3. Depending on your cloud, modify `local.yml` and `docker-compose.yml` `ports` configuration to ensure port `7350` and `7351` are explicitly open to your server firewall.
4. Run `docker-compose up -d` on the remote instance.
5. In the frontend, update `services/nakamaClient.ts` to point `NAKAMA_URL` to your remote server's IP/Domain, and enable `USE_SSL=true`. You must also place SSL certificates in front (e.g., via NGINX or an AWS ALB).

---

### Frontend (React Application)

#### Local Development
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the frontend locally at `http://127.0.0.1:5173`. Open two distinct browser profiles or instances to play against yourself!

#### Cloud Deployment (Vercel / Netlify)
To deploy the frontend to the cloud:
1. Connect your GitHub repository to Vercel/Netlify.
2. Select the `frontend` directory as the Root Directory.
3. The build command will automatically be detected as `npm run build` and the output directory as `dist`.
4. Ensure your hosted frontend has the remote Nakama backend address specified in `nakamaClient.ts`.

## How to Test Multiplayer

1. **Start the localized Backend** using `docker-compose up -d` from the `/backend` folder.
2. **Start the Frontend Viewer** using `npm run dev` in the `/frontend` folder.
3. Open a Web Browser to the local frontend URL on your left monitor.
4. Open an **Incognito Window** to the same URL on your right monitor.
5. Enter a unique username on both clients.
6. Click **Find Match** simultaneously on both clients. Nakama will immediately matchmake you into the exact same server-authoritative room.
7. Attempt making moves. The server will reject overlapping moves, validate turns, and evaluate Tic-Tac-Toe Win outcomes accurately.
