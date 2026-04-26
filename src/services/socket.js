import { io } from 'socket.io-client';

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001', {
    autoConnect: false, // Prevents connecting until we explicitly decide to
});

export default socket;
