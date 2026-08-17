import { io } from "socket.io-client";

// HARDCODE THIS TEMPORARILY
const SOCKET_URL = "https://real-time-collaborative-project-3p73.onrender.com";

export const socket = io(SOCKET_URL, {
  transports: ["websocket", "polling"],
  autoConnect: true,
});