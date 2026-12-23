import { GestorId } from '../../domain/value-objects/gestor-id';

// Único lugar donde se construye el nombre del esquema de un gestor: g_ + UUID
// sin guiones, entrecomillado.
export const nombreEsquema = (gestorId: GestorId): string =>
  `"g_${gestorId.valor.replaceAll('-', '')}"`;
