// Crea los topics de Kafka a partir de los contratos (idempotente).
// Los *.reply van con 1 partición: una sola réplica de la pasarela (ver README).
// Uso: node scripts/crear-topics.mjs  (lee KAFKA_BROKERS)
import { existsSync } from 'node:fs';
import { Kafka, logLevel } from 'kafkajs';
import { ESTACIONES_PATTERNS } from '../libs/messaging-contracts/src/estaciones.ts';
import { ESTACIONES_EVENTOS } from '../libs/messaging-contracts/src/eventos-estaciones.ts';

if (existsSync('.env')) process.loadEnvFile('.env');

const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(',');

const topics = [
  ...Object.values(ESTACIONES_PATTERNS).flatMap((patron) => [patron, `${patron}.reply`]),
  ...Object.values(ESTACIONES_EVENTOS),
].map((topic) => ({ topic, numPartitions: 1 }));

const admin = new Kafka({
  clientId: 'crear-topics',
  brokers,
  logLevel: logLevel.WARN,
}).admin();
await admin.connect();

// Solo se piden los que faltan: si se pide uno que ya existe, kafkajs lo registra como ERROR.
const existentes = await admin.listTopics();
const nuevos = topics.filter((t) => !existentes.includes(t.topic));
if (nuevos.length > 0) {
  await admin.createTopics({ topics: nuevos, waitForLeaders: true });
}
console.log(
  nuevos.length > 0 ? 'Topics creados:' : 'Los topics ya existían:',
  (nuevos.length > 0 ? nuevos : topics).map((t) => t.topic).join(', '),
);
await admin.disconnect();