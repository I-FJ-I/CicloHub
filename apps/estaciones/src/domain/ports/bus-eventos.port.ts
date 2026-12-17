// Puerto de salida para publicar eventos de integración. No sabe qué broker hay detrás.
// No hace falta subscribe() porque los consumidores se suscriben con @EventPattern de NestJS.
export abstract class BusEventosPort {
  abstract publish(eventName: string, payload: object): Promise<void>;
}
