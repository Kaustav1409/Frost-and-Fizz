import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  VERCEL_ENV: z.enum(["development", "preview", "production"]).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1).optional(),
  AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
  AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  AWS_ENDPOINT_URL_S3: z.string().url().optional(),
  AWS_REGION: z.string().min(1).default("ap-southeast-1"),
  NEON_STORAGE_BUCKET: z.string().min(1).default("gift-media"),
  GIFT_ACCESS_TOKEN_SECRET: z.string().min(32).optional(),
  CRON_SECRET: z.string().min(24).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must never be called on the client.");
  }

  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function resetEnvCacheForTesting(): void {
  cachedEnv = null;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}

export function isObjectStorageConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(
    env.AWS_ACCESS_KEY_ID &&
      env.AWS_SECRET_ACCESS_KEY &&
      env.AWS_ENDPOINT_URL_S3 &&
      env.NEON_STORAGE_BUCKET,
  );
}

/**
 * Returns the deployment environment label (never exposes secrets).
 */
export function getRuntimeEnvironment(): "production" | "preview" | "development" {
  const env = getServerEnv();
  if (env.VERCEL_ENV) return env.VERCEL_ENV;
  return env.NODE_ENV === "production" ? "production" : "development";
}

/**
 * Returns ONLY the Object Storage hostname (no credentials, paths, or query params)
 * so health checks can prove environment isolation safely.
 */
export function getStorageEndpointHost(): string | null {
  const endpoint = getServerEnv().AWS_ENDPOINT_URL_S3;
  if (!endpoint) return null;
  try {
    return new URL(endpoint).host;
  } catch {
    return null;
  }
}
