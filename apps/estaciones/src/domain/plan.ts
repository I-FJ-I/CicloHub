export type Plan = 'BASICO' | 'PREMIUM';

export const LIMITE_ESTACIONES_PLAN_BASICO = 10;

// Servicio de dominio: la regla afecta a varias estaciones del mismo gestor,
// así que no pertenece a un único agregado
export class PoliticaPlan {
  // null = sin límite
  static maximoEstaciones(plan: Plan): number | null {
    return plan === 'PREMIUM' ? null : LIMITE_ESTACIONES_PLAN_BASICO;
  }
}
