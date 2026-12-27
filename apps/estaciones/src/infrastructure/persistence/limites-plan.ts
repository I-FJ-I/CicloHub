import { EntityManager } from 'typeorm';

// Filas de limites_plan: una por recurso limitado
export const RECURSO_ESTACIONES = 'estaciones';
export const RECURSO_BICICLETAS = 'bicicletas';

// Lee el máximo del recurso (null = sin límite) y deja la fila bloqueada hasta
// el final de la transacción: las altas de un mismo gestor pasan de una en una.
export const bloquearLimite = async (
  manager: EntityManager,
  recurso: string,
): Promise<number | null> => {
  const filas = await manager.query<{ maximo: number | null }[]>(
    'SELECT maximo FROM limites_plan WHERE recurso = $1 FOR UPDATE',
    [recurso],
  );
  if (filas.length === 0) {
    throw new Error(`Falta el límite de ${recurso} en limites_plan`);
  }
  return filas[0].maximo;
};
