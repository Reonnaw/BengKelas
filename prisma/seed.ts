import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import type { Role } from "../generated/prisma/enums.ts";
import { hashPassword } from "../lib/password.ts";
import { calculateScore } from "../lib/scoring.ts";
import { CASES } from "./cases.ts";
import { EXAMPLES, workOn } from "./examples.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const { SEED_PASSWORD, JUDGE_PASSWORD } = process.env;
if (!SEED_PASSWORD) throw new Error("Isi SEED_PASSWORD di .env sebelum membuat data contoh.");

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type Account = { username: string; name: string; role: Role };

const student = (username: string, name: string): Account => ({ username, name, role: "STUDENT" });
const teacher = (username: string, name: string): Account => ({ username, name, role: "TEACHER" });

const CLASS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((number) => student(`siswa${number}`, `Siswa Contoh ${number}`)),
  teacher("guru1", "Guru Contoh"),
];
/** Tiap juri mendapat akun siswa sendiri, supaya pekerjaannya tidak tercampur. */
const JUDGES = [
  ...[1, 2, 3].map((number) => student(`juri${number}`, `Juri ${number}`)),
  teacher("juri-guru", "Juri sebagai guru"),
];

async function seed() {
  await saveClassroom({ id: "kelas-contoh", name: "Kelas contoh" }, CLASS, SEED_PASSWORD!);
  if (JUDGE_PASSWORD) {
    await saveClassroom({ id: "kelas-juri", name: "Kelas juri" }, JUDGES, JUDGE_PASSWORD);
    // Guru juri juga melihat pekerjaan siswa contoh, supaya ringkasan kelasnya tidak kosong.
    await db.user.update({
      where: { username: "juri-guru" },
      data: { teaches: { connect: { id: "kelas-contoh" } } },
    });
  }
  await saveCases();
  await saveExamples();
}

async function saveClassroom({ id, name }: { id: string; name: string }, accounts: readonly Account[], password: string) {
  await db.classroom.upsert({ where: { id }, create: { id, name }, update: { name } });
  for (const account of accounts) {
    const place = account.role === "STUDENT" ? { classroomId: id } : { teaches: { connect: { id } } };
    const data = { ...account, ...place, passwordHash: hashPassword(password) };
    await db.user.upsert({ where: { username: account.username }, create: data, update: data });
  }
}

async function saveCases() {
  for (const { measurements, ...data } of CASES) {
    const { id: caseId } = await db.case.upsert({
      where: { slug: data.slug },
      create: data,
      update: data,
    });
    for (const measurement of measurements) {
      await db.caseMeasurement.upsert({
        where: { caseId_component: { caseId, component: measurement.component } },
        create: { caseId, ...measurement },
        update: measurement,
      });
    }
  }
}

/** Catatan langkah tidak bisa diubah, jadi siswa yang sudah punya pekerjaan di kasus itu dilewati. */
async function saveExamples() {
  for (const serviceCase of CASES) {
    const { id: caseId } = await db.case.findUniqueOrThrow({ where: { slug: serviceCase.slug } });
    for (const [username, works] of Object.entries(EXAMPLES)) {
      const slips = works[serviceCase.slug];
      const student = await db.user.findUnique({ where: { username } });
      if (!slips || !student) continue;
      const owner = { studentId: student.id, caseId };
      if (await db.attempt.findFirst({ where: owner })) continue;

      const steps = workOn(serviceCase, slips);
      const score = calculateScore(steps, serviceCase);
      const isFinished = steps.at(-1)?.type === "FINISH";
      // Id-nya dibiarkan acak. Id tampil di alamat halaman, jadi nama kasus di dalamnya membocorkan jawaban.
      await db.attempt.create({
        data: {
          ...owner,
          steps: { createMany: { data: steps } },
          ...(isFinished && {
            finishedAt: new Date(),
            diagnosisScore: score.diagnosis,
            orderScore: score.order,
            measurementScore: score.measurement,
            partsScore: score.parts,
          }),
        },
      });
    }
  }
}

await seed();
await db.$disconnect();
console.log(`Data contoh siap: ${CLASS.length} akun dan ${CASES.length} kasus.`);
console.log(
  JUDGE_PASSWORD
    ? `Akun juri siap: ${JUDGES.map(({ username }) => username).join(", ")}.`
    : "Akun juri dilewati karena JUDGE_PASSWORD kosong.",
);
