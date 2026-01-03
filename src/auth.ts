import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { z } from "zod"
import authConfig from "./auth.config"

const SUPER_ADMIN_EMAIL = "avestanabizadeh@gmail.com";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          const normalizedEmail = email.toLowerCase();
          const superAdminEmail = SUPER_ADMIN_EMAIL.toLowerCase();
          const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
          if (!user) return null;
          
          const passwordsMatch = await bcrypt.compare(password, user.password || "");
          if (!passwordsMatch) return null;

          if (normalizedEmail === superAdminEmail && (user.role !== "ADMIN" || !user.approved)) {
            const updatedUser = await prisma.user.update({
              where: { id: user.id },
              data: { role: "ADMIN", approved: true },
            });
            return updatedUser;
          }

          if (!user.approved) {
            throw new Error("Account not approved yet.");
          }
          
          return user;
        }
        return null;
      },
    }),
  ],
})
