import { db } from "@/lib/db";

/** Dipanggil cron-job.org supaya Supabase tidak menghentikan basis data yang seminggu sepi. */
export async function GET(request: Request) {
  // Header dibaca paling dulu, supaya jawabannya tidak ikut dibuat saat build.
  const authorization = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || authorization !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  await db.case.count();
  return Response.json({ ok: true });
}
