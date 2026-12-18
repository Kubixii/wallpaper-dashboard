import 'dotenv/config';

import mqtt from 'mqtt';

const MQTT_SERVER_IP = process.env.MQTT_SERVER_IP;
const MQTT_SERVER_PORT = process.env.MQTT_SERVER_PORT;
const MQTT_USERNAME = process.env.MQTT_USERNAME;
const MQTT_PASSWORD = process.env.MQTT_PASSWORD;

if (!MQTT_SERVER_IP || !MQTT_SERVER_PORT || !MQTT_USERNAME || !MQTT_PASSWORD) {
  throw new Error('Missing MQTT configuration in environment variables');
}

const MQTT_SERVER = `mqtt://${MQTT_SERVER_IP}:${MQTT_SERVER_PORT}`;

const clientId = `mqtt_${Math.random().toString(16).slice(3)}`;

export const MQTT_INSTANCE = mqtt.connect(MQTT_SERVER, {
  clientId,
  clean: true,
  connectTimeout: 4000,
  username: MQTT_USERNAME,
  password: MQTT_PASSWORD,
  reconnectPeriod: 1000,
});
