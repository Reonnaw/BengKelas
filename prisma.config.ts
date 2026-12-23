import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.ts",
  },
  // Boleh kosong saat `prisma generate`, misalnya ketika memasang paket tanpa .env.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
