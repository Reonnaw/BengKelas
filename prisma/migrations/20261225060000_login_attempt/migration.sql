-- CreateTable
CREATE TABLE "LoginAttempt" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LoginAttempt_username_ip_idx" ON "LoginAttempt"("username", "ip");

-- Tabel baru juga harus ditutup dari Data API Supabase.
ALTER TABLE "LoginAttempt" ENABLE ROW LEVEL SECURITY;
