const requiredVars = ['MONGODB_URI'];
const missing = requiredVars.filter((name) => !process.env[name]?.trim());

if (missing.length > 0) {
  console.error(`Missing required environment variable(s): ${missing.join(', ')}`);
  process.exit(1);
}

const rawPort = process.env.PORT?.trim();
const port = rawPort ? Number(rawPort) : 3000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid PORT value: "${process.env.PORT}"`);
  process.exit(1);
}

const config = Object.freeze({
  port,
  nodeEnv: process.env.NODE_ENV?.trim() || 'development',
  mongoUri: process.env.MONGODB_URI.trim(),
});

export default config;
