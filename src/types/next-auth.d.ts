
import "next-auth";
import "next-auth/jwt";

type AccountRole = "ADMIN" | "COMPANY" | "JOBSEEKER";

declare module "next-auth" {
  interface User {
    id: string;
    role: AccountRole;
  }

  interface Session {
    user: {
      id: string;
      role: AccountRole;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    adminUserId?: string;
    role?: AccountRole;
  }
}

import type { DefaultSession } from "next-auth";
