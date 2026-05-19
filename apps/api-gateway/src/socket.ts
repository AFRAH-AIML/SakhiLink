/**
 * Singleton Socket.IO server reference.
 * Exported from a dedicated module to avoid circular imports
 * between index.ts (which creates io) and route files (which use io).
 */
import { Server as SocketServer } from "socket.io";

let _io: SocketServer | null = null;

export function setIo(io: SocketServer) {
  _io = io;
}

export function getIo(): SocketServer | null {
  return _io;
}

/** Safely emit an event — does nothing if io hasn't been initialised yet. */
export function emitEvent(event: string, payload: unknown) {
  if (_io) {
    _io.emit(event, payload);
  }
}

/** Safely emit to a room. */
export function emitToRoom(room: string, event: string, payload: unknown) {
  if (_io) {
    _io.to(room).emit(event, payload);
  }
}
