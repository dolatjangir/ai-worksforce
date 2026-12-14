
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import bcrypt from "bcryptjs";

import { authConfig } from "@/auth.config";
import { prisma } from "../lib/prisma";

type AccountRole = "ADMIN" | "COMPANY" | "JOBSEEKER";

type LoginAccount = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
  role: AccountRole;
};

// Find an account in the three account tables.
async function findAccountByEmail(
  email: string
): Promise<LoginAccount | null> {
   email = email.trim().toLowerCase();
  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: {
      id: true,
      fullName: true,
      email: true,
      passwordHash: true,
      isActive: true,
      role: true,
    },
  });

  if (admin) {
      if (!admin.passwordHash) {
    return null;
  }
    return {
      id: admin.id,
      name: admin.fullName,
      email: admin.email,
      passwordHash: admin.passwordHash,
      isActive: admin.isActive,
      role: "ADMIN",
    };
  }

  const company = await prisma.company.findUnique({
    where: { email },
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      email: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (company) {
    return {
      id: company.id,
      name: company.contactPerson || company.companyName,
      email: company.email,
      passwordHash: company.passwordHash,
      isActive: company.isActive,
      role: "COMPANY",
    };
  }

  const jobseeker = await prisma.jobseeker.findUnique({
    where: { email },
    select: {
      id: true,
      fullName: true,
      email: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (jobseeker) {
    return {
      id: jobseeker.id,
      name: jobseeker.fullName,
      email: jobseeker.email,
      passwordHash: jobseeker.passwordHash,
      isActive: jobseeker.isActive,
      role: "JOBSEEKER",
    };
  }

  return null;
}

const providers = [
  Credentials({
    name: "Credentials",

    credentials: {
      email: {
        label: "Email",
        type: "email",
      },
      password: {
        label: "Password",
        type: "password",
      },
    },

    async authorize(credentials) {
      const email = String(credentials?.email ?? "")
        .trim()
        .toLowerCase();

      const password = String(credentials?.password ?? "");

      if (!email || !password) {
        return null;
      }

      const account = await findAccountByEmail(email);

      if (!account || !account.isActive) {
        return null;
      }

      const passwordMatches = await bcrypt.compare(
        password,
        account.passwordHash
      );

      if (!passwordMatches) {
        return null;
      }

      if (account.role === "ADMIN") {
        await prisma.adminUser.update({
          where: { id: account.id },
          data: { lastLoginAt: new Date() },
        });
      }

      return {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      };
    },
  }),

  ...(process.env.AUTH_GOOGLE_ID &&
  process.env.AUTH_GOOGLE_SECRET
    ? [Google]
    : []),

  ...(process.env.AUTH_MICROSOFT_ENTRA_ID_ID &&
  process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET &&
  process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER
    ? [
        MicrosoftEntraID({
          clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID,
          clientSecret:
            process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET,
          issuer:
            process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER,
        }),
      ]
    : []),
];

export const {
  handlers,
  signIn,
  signOut,
  auth,
} = NextAuth({
  ...authConfig,

  trustHost: true,

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  providers,

  callbacks: {
    async signIn({ user }) {
      const email = user.email?.trim().toLowerCase();

      if (!email) {
        return false;
      }

      const account = await findAccountByEmail(email);

      if (!account || !account.isActive) {
        return false;
      }

      user.id = account.id;
      user.name = account.name;
      user.role = account.role;

      return true;
    },

    async jwt({ token, user }) {
      if (user?.email) {
        const email = user.email.trim().toLowerCase();
        const account = await findAccountByEmail(email);

        if (account && account.isActive) {
          token.sub = account.id;
          token.userId = account.id;
          token.role = account.role;
          token.name = account.name;
          token.email = account.email;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as typeof session.user & {
          id?: string;
          role?: AccountRole;
        };

        sessionUser.id = String(token.userId ?? token.sub ?? "");
        sessionUser.role = token.role as AccountRole;
      }

      return session;
    },
  },
});
