-- AlterTable
ALTER TABLE "User" ADD COLUMN     "classroomId" TEXT;

-- CreateTable
CREATE TABLE "Classroom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Classroom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_Teachers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_Teachers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_Teachers_B_index" ON "_Teachers"("B");

-- CreateIndex
CREATE INDEX "User_classroomId_idx" ON "User"("classroomId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Teachers" ADD CONSTRAINT "_Teachers_A_fkey" FOREIGN KEY ("A") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Teachers" ADD CONSTRAINT "_Teachers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Tabel baru juga harus ditutup dari Data API Supabase.
ALTER TABLE "Classroom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_Teachers" ENABLE ROW LEVEL SECURITY;

-- Akun yang sudah ada masuk ke satu kelas, supaya guru tetap melihat siswa yang sama seperti sebelumnya.
INSERT INTO "Classroom" ("id", "name")
SELECT 'kelas-contoh', 'Kelas contoh' WHERE EXISTS (SELECT 1 FROM "User");
UPDATE "User" SET "classroomId" = 'kelas-contoh' WHERE "role" = 'STUDENT';
INSERT INTO "_Teachers" ("A", "B") SELECT 'kelas-contoh', "id" FROM "User" WHERE "role" = 'TEACHER';
