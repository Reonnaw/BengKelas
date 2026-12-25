import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { clearLoginAttempts, recordLoginAttempt } from "@/lib/login-limit";
import { hashPassword, verifyPassword } from "@/lib/password";

// Dipakai saat username tidak ada, supaya lama prosesnya sama dan username tidak bisa ditebak.
const UNKNOWN_USER_HASH = hashPassword("username-tidak-ada");

export const { auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/masuk" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize({ username, password }, request) {
        if (typeof username !== "string" || typeof password !== "string") return null;

        const attempt = {
          username: username.trim().toLowerCase(),
          // Vercel selalu menimpa header ini dengan alamat pengunjung, jadi tidak bisa dipalsukan.
          ip: request.headers.get("x-forwarded-for") ?? "",
        };
        await recordLoginAttempt(attempt);

        const user = await db.user.findUnique({ where: { username: attempt.username } });
        const isValid = verifyPassword(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
        if (!user || !isValid) return null;

        await clearLoginAttempts(attempt);
        return { id: user.id };
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
