-- Supabase bisa membuka tabel di skema public lewat Data API.
-- RLS tanpa policy menolak semua akses dari sana. Aplikasi tetap bisa
-- membaca dan menulis karena terhubung sebagai pemilik tabel.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Case" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CaseMeasurement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Attempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Step" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
