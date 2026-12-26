import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  "https://cafe-management-of7x.onrender.com";

const socket = io(SOCKET_URL, {
  path: "/socket.io",
  autoConnect: true,
  transports: ["websocket", "polling"],
});

export default socket;