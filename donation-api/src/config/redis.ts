import Redis from "ioredis";
import { getEnv } from "./env";

let client: Redis | undefined;

export function getRedis(): Redis {
  if (!client) {
    const { REDIS_URL } = getEnv();
    client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }
  return client;
}

export async function closeRedis(): Promise<void> {
  if (client) {
    await client.quit();
    client = undefined;
  }
}
