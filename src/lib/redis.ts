import Redis from "ioredis";
import { env } from "@/env";

let redis: Redis | null = null;

export function getRedis(): Redis {
  if (!redis) {
    redis = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      enableOfflineQueue: false,
    });
    redis.on("error", (err) => {
      console.warn("Redis connection error (non-fatal):", err.message);
    });
  }
  return redis;
}
