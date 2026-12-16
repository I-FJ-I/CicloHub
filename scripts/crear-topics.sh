#!/bin/sh
# Crea los topics de Kafka que usan los microservicios (idempotente).
# Las respuestas de petición-respuesta van a «<topic>.reply».
set -e
TOPICS="estaciones.health estaciones.health.reply estaciones.alta estaciones.alta.reply"
for t in $TOPICS; do
  docker compose -f docker-compose.dev.yml exec -T kafka \
    /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 \
    --create --if-not-exists --topic "$t" --partitions 1 --replication-factor 1
done