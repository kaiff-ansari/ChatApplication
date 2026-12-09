# ChatApp – Real-Time WebSocket Chat Application

A real-time, room-based chat application built using Node.js, TypeScript, WebSockets, React 19, and Tailwind CSS.

ChatApp allows users to communicate instantly through WebSocket connections, join different chat rooms, and exchange messages in real time.

## Live Demo

🌐 **Production:** [View Live Application](https://chat-application-five-tan.vercel.app/)

## Features

- Real-Time Messaging – Instant two-way communication using WebSockets (`ws`).
- Room-Based Chat – Join the default `#red` room or switch to custom chat rooms.
- Multiple Users – Multiple clients can communicate in the same room.
- Connection Status – Displays Connected, Connecting, and Disconnected states.
- Auto Reconnection – Automatically attempts to reconnect every 3 seconds if the connection is lost.
- Responsive UI – Modern dark-themed interface built with React and Tailwind CSS.
- Auto Scrolling – Automatically scrolls to the latest messages.
- Timestamps – Displays message timestamps.
- Environment Configuration – Supports environment variables for backend and frontend URLs.

## Tech Stack

### Backend
- Node.js
- TypeScript
- WebSocket (`ws`)
- JavaScript ES Modules

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Oxlint

## Project Structure

```text
ChatApp/
├── backend/
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── chat-frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── vite-env.d.ts
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js (v18 or later)
- npm

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ChatApp
```

### 2. Setup Backend

```bash
cd backend
npm install
npm run dev
```

The WebSocket server runs on port `8080` by default.

You can also configure the port using the `PORT` environment variable.

### 3. Setup Frontend

Open another terminal:

```bash
cd chat-frontend
npm install
```

Create a `.env` file inside the `chat-frontend` directory.

```env
VITE_BACKEND_URL=ws://localhost:8080
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

Open the application in multiple browser tabs to test real-time communication between users.

## WebSocket Communication

The application uses JSON messages to communicate between the frontend and backend.

### Join a Room

When a client joins a room, it sends:

```json
{
  "type": "join",
  "payload": {
    "roomId": "red"
  }
}
```

### Send a Message

To send a chat message:

```json
{
  "type": "chat",
  "payload": {
    "message": "Hello everyone!"
  }
}
```

The backend receives the message and broadcasts it to all connected clients in the sender's room.

## Deployment

The application is deployed using Render and Vercel.

### Backend – Render

1. Create a new Web Service on [Render](https://dashboard.render.com/).
2. Connect your GitHub repository.
3. Set the root directory to `backend`.
4. Configure the following commands:

Build Command:
```bash
npm install && npx tsc -b
```

Start Command:
```bash
npm start
```

5. Deploy the backend and copy the generated public URL.

### Frontend – Vercel

1. Import your GitHub repository into [Vercel](https://vercel.com/).
2. Set the root directory to `chat-frontend`.
3. Select Vite as the framework preset.
4. Configure the build settings:

Build Command:
```bash
npm run build
```

Output Directory:
```text
dist
```

5. Add the following environment variable:

```env
VITE_BACKEND_URL=wss://your-chat-backend.onrender.com
```

6. Deploy the frontend.

Note: The frontend also supports an HTTPS backend URL and automatically converts the protocol to the corresponding WebSocket protocol.

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Compile TypeScript and start the development server |
| `npm start` | Start the compiled backend server |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build |

## What I Learned

While building this project, I gained practical experience with:

- Implementing real-time communication using WebSockets.
- Working with WebSocket events and connection management.
- Building a WebSocket server using Node.js and TypeScript.
- Managing chat rooms and broadcasting messages.
- Integrating a React frontend with a WebSocket backend.
- Handling connection status and automatic reconnection.
- Deploying a full-stack application using Render and Vercel.

## Author

Developed with ❤️ using Node.js, TypeScript, React, and WebSockets.
