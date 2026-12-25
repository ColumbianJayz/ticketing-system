function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parsePort(value: string): number {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got: ${value}`);
  }
  return port;
}

export const config = {
  port: parsePort(requireEnv("PORT")),
  databaseUrl: requireEnv("DATABASE_URL"),
};
