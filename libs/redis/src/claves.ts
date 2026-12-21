// Claves de Redis compartidas por quien escribe (proyectores) y quien lee (estaciones).
// Formato de la arquitectura de datos: prefijo t:{gestor} = aislamiento por gestor.
export const claveDisponibilidad = (gestorId: string, estacionId: string) =>
  `t:${gestorId}:est:${estacionId}:disp`;
