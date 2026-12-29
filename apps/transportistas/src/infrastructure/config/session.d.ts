import 'express-session';

// En la sesión solo se exponen el id y el nombre del usuario
declare module 'express-session' {
  interface SessionData {
    usuario?: { id: number; nombre: string };
  }
}
