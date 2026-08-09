import { io } from 'socket.io-client';

const getSocketUrl = () => {
  if (import.meta.env.VITE_SERVER_URL) {
    return import.meta.env.VITE_SERVER_URL;
  }
  const { hostname, protocol, port } = window.location;
  if (port === '5173' || port === '3000' || port === '4173') {
    return `${protocol}//${hostname}:5050`;
  }
  return window.location.origin;
};

export const socket = io(getSocketUrl(), {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000
});

