import io from 'socket.io-client';

// ⚠️ IMPORTANT: Apne PC ka local IP address yahan daalein (e.g., 192.168.x.x)
// Emulator use kar rahe hain toh 'http://10.0.2.2:3001' best hai
const SOCKET_URL = 'http://localhost:3001'; 

const socket = io(SOCKET_URL, {
  transports: ['websocket'],
});

export const emitBooking = (data) => {
  // Hum API call ke saath sath socket emit bhi kar sakte hain
  console.log("Emitting booking to server...", data);
  // Backend par humne 'MOBILE_BOOKING_PUSH' event banaya hai
};

export default socket;