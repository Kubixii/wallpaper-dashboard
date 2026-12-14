import { MQTT_INSTANCE } from '../config/mqtt';
import { env } from 'process';

export const publishCommandMqtt = async (
  command: string,
  callbackUrl: string,
  args: string = '',
): Promise<void> => {
  const topic = env.MQTT_CLIENT_BASE_PAYLOAD;

  const jsonPayload = JSON.stringify({
    command,
    args,
    callbackurl: callbackUrl,
  });

  const payload = `${topic} ${jsonPayload}`;

  await new Promise<void>((resolve, reject) => {
    MQTT_INSTANCE.publish(topic, payload, { qos: 2, retain: false }, (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
};
