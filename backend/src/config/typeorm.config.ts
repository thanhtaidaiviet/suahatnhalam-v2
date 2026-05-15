import { DataSourceOptions } from 'typeorm';

function mustGetEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export function buildTypeOrmOptions(): DataSourceOptions {
  const databaseUrl = process.env.DATABASE_URL;
  return {
    type: 'postgres',
    url: databaseUrl || mustGetEnv('DATABASE_URL'),
    // In dev, we use `synchronize` to unblock quickly.
    // For production, switch to migrations.
    synchronize: true,
    logging: process.env.NODE_ENV !== 'production' ? ['error', 'warn'] : ['error'],
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    // PostgreSQL UTF-8 encoding for Vietnamese text support
    extra: {
      charset: 'utf8',
      connectionLimit: 10,
      // Ensure UTF-8 is used for all connections
      application_name: 'ecommerce-app',
      statement_timeout: 30000,
    },
  };
}

