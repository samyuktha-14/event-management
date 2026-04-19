import { io } from 'socket.io-client';

const socket = io('http://localhost:5001', {
    autoConnect: false, // Prevents connecting until we explicitly decide to
});

export default socket;
