// // src/auth.config.ts


import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";

type AccountRole = "ADMIN" | "COMPANY" | "JOBSEEKER";

function getDashboardPath(role?: AccountRole) {
  switch (role) {
    case "ADMIN":
      return "/admin-dashboard";

    case "COMPANY":
      return "/client-dashboard/company";

    case "JOBSEEKER":
      return "/client-dashboard/jobseeker";

    default:
      return "/login";
  }
}

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },

  callbacks: {
    // Expose role from JWT to the session used by proxy.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(
          token.userId ?? token.sub ?? ""
        );

        session.user.role = token.role as AccountRole;
      }

      return session;
    },

    authorized({ auth, request }) {
      const pathname = request.nextUrl.pathname;
      const user = auth?.user;
      const role = user?.role as AccountRole | undefined;

      // Redirect already logged-in users away from login.
      if (pathname === "/login" && user) {
        return NextResponse.redirect(
          new URL(getDashboardPath(role), request.url)
        );
      }

      // Protect Admin dashboard.
      if (pathname.startsWith("/admin-dashboard")) {
        if (!user) return false;

        if (role !== "ADMIN") {
          return NextResponse.redirect(
            new URL(getDashboardPath(role), request.url)
          );
        }

        return true;
      }

      // Protect Company dashboard.
      if (pathname.startsWith("/client-dashboard/company")) {
        if (!user) return false;

        if (role !== "COMPANY") {
          return NextResponse.redirect(
            new URL(getDashboardPath(role), request.url)
          );
        }

        return true;
      }

      // Protect Jobseeker dashboard.
      if (pathname.startsWith("/client-dashboard/jobseeker")) {
        if (!user) return false;

        if (role !== "JOBSEEKER") {
          return NextResponse.redirect(
            new URL(getDashboardPath(role), request.url)
          );
        }

        return true;
      }

      return true;
    },
  },

  providers: [],
};



















// import type { NextAuthConfig } from "next-auth";

// export const authConfig: NextAuthConfig = {
//   pages: {
//     signIn: "/login",
//   },

//   callbacks: {
//     authorized({ auth, request }) {
//       const pathname = request.nextUrl.pathname;

//       // Protect every admin-dashboard route.
//       if (pathname.startsWith("/admin-dashboard")) {
//         return Boolean(auth?.user);
//       }

//       // Never redirect /login from proxy.
//       return true;
//     },
//   },

//   providers: [],
// };