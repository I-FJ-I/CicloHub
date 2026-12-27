import { Email } from './value-objects/email';
import { NombreTransportista } from './value-objects/nombre-transportista';

// Transportista no guardado (sin id).
export interface NuevoTransportista {
  nombre: NombreTransportista;
  email: Email;
  // Hash de bcryptjs. La contraseña en claro no llega nunca hasta aquí.
  hashContrasena: string;
}

// Transportista ya guardado (con id).
export interface Transportista extends NuevoTransportista {
  id: number;
}
