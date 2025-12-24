import { createClient } from "redis";

export const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://redis:6379",
});

export const connectRedis = async () => {
  redisClient.on("error", (err) => console.error("Redis Client Error", err));
  await redisClient.connect();
};
