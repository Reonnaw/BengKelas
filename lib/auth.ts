import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

// Dipakai saat username tidak ada, supaya lama prosesnya sama dan username tidak bisa ditebak.
const UNKNOWN_USER_HASH = hashPassword("username-tidak-ada");

// shortcut: percobaan login belum dibatasi, tambahkan batas sebelum dipakai di luar lomba.
export const { auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/masuk" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize({ username, password }) {
        if (typeof username !== "string" || typeof password !== "string") return null;

        const user = await db.user.findUnique({
          where: { username: username.trim().toLowerCase() },
        });
        const isValid = verifyPassword(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
        return user && isValid ? { id: user.id } : null;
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
