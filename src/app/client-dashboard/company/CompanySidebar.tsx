
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  Users,
  Settings,
  Building2,
} from "lucide-react";

const menuItems = [
  {
    label: "Dashboard",
    href: "/client-dashboard/company",
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    href: "/client-dashboard/company/profile",
    icon: UserRound,
  },
  {
    label: "Projects",
    href: "/client-dashboard/company/projects",
    icon: BriefcaseBusiness,
  },
  {
    label: "Jobseeker Directory",
    href: "/client-dashboard/company/jobseekers",
    icon: Users,
  },
  {
    label: "Settings",
    href: "/client-dashboard/company/settings",
    icon: Settings,
  },
];

export default function CompanySidebar() {
  const pathname = usePathname();

  return (
    <aside className="
      sticky
      top-0
      self-start
      hidden
      h-screen
      w-[260px]
      shrink-0
      flex-col
      border-r
      border-slate-200
      bg-white
      lg:flex
    ">

      {/* Logo */}
      <div className="flex h-[78px] shrink-0 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Building2 size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            AWFI
          </h2>

          <p className="text-xs text-slate-500">
            Company Portal
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">

        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">

          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/client-dashboard/company"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 rounded-xl px-4 py-3
                  text-sm transition-all duration-200
                  ${
                    isActive
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }
                `}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}

        </nav>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-100 p-4">
        <p className="text-center text-xs text-slate-400">
          © {new Date().getFullYear()} AWFI Intelligence
        </p>
      </div>

    </aside>
  );
}
