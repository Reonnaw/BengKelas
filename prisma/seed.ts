import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { hashPassword } from "../lib/password.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const password = process.env.SEED_PASSWORD;
if (!password) throw new Error("Isi SEED_PASSWORD di .env sebelum membuat data contoh.");

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const users = [
  { username: "siswa1", name: "Siswa Contoh 1", role: "STUDENT" },
  { username: "siswa2", name: "Siswa Contoh 2", role: "STUDENT" },
  { username: "guru1", name: "Guru Contoh", role: "TEACHER" },
] as const;

// BELUM DIVERIFIKASI: semua ukuran di bawah belum dicek ke buku servis.
const measurements = [
  { component: "INNER_PAD", correctTool: "VERNIER_CALIPER", actualMm: 0.7, limitMm: 1, points: 5 },
  { component: "OUTER_PAD", correctTool: "VERNIER_CALIPER", actualMm: 0.8, limitMm: 1, points: 5 },
  { component: "DISC", correctTool: "MICROMETER", actualMm: 3.42, limitMm: 3, points: 10 },
] as const;

const wornPadsCase = {
  title: "Rem depan bunyi",
  complaint: "Rem depan bunyi dan kurang pakem.",
  correctDiagnosis: "PADS_WORN",
  partsToReplace: ["INNER_PAD", "OUTER_PAD"],
} as const;

async function seed() {
  for (const user of users) {
    const data = { ...user, passwordHash: hashPassword(password!) };
    await db.user.upsert({ where: { username: user.username }, create: data, update: data });
  }

  const caseData = { ...wornPadsCase, partsToReplace: [...wornPadsCase.partsToReplace] };
  const { id: caseId } = await db.case.upsert({
    where: { slug: "kampas-habis" },
    create: { slug: "kampas-habis", ...caseData },
    update: caseData,
  });

  for (const measurement of measurements) {
    await db.caseMeasurement.upsert({
      where: { caseId_component: { caseId, component: measurement.component } },
      create: { caseId, ...measurement },
      update: measurement,
    });
  }
}

await seed();
await db.$disconnect();
console.log("Data contoh siap: siswa1, siswa2, guru1.");
