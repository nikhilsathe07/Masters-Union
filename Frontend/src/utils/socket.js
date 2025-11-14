// src/utils/socket.js
// Simple module to store and access the Socket.IO client instance
let socketInstance = null;

export const setSocket = (socket) => {
  socketInstance = socket;
};

export const getSocket = () => {
  return socketInstance;
};
