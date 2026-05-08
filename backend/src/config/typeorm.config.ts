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
    extra: {
      charset: 'utf8mb4',
      connectionLimit: 10,
    },
  };
}

