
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
  FileText,
  GraduationCap,
} from "lucide-react";

const menuItems = [
  {
    label: "Dashboard",
    href: "/client-dashboard/jobseeker",
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    href: "/client-dashboard/jobseeker/profile",
    icon: UserRound,
  },
  {
    label: "Companies",
    href: "/client-dashboard/jobseeker/companies",
    icon: Building2,
  },
  {
    label: "Skills & Projects",
    href: "/client-dashboard/jobseeker/skills-projects",
    icon: BriefcaseBusiness,
  },
  {
    label: "My Resume",
    href: "/client-dashboard/jobseeker/resume",
    icon: FileText,
  },
  {
    label: "Settings",
    href: "/client-dashboard/jobseeker/settings",
    icon: Settings,
  },
];

export default function JobseekerSidebar() {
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
          <GraduationCap size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            AWFI
          </h2>

          <p className="text-xs text-slate-500">
            Jobseeker Portal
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
              item.href === "/client-dashboard/jobseeker"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  group flex items-center gap-3 rounded-xl
                  px-4 py-3 text-sm transition-all duration-200
                  ${
                    isActive
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }
                `}
              >
                <Icon
                  size={19}
                  className={
                    isActive
                      ? "text-blue-600"
                      : "text-slate-500 group-hover:text-blue-600"
                  }
                />

                {item.label}

                {isActive && (
                  <span className="ml-auto size-1.5 rounded-full bg-blue-600" />
                )}
              </Link>
            );
          })}

        </nav>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="rounded-xl bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold text-slate-700">
            AWFI Intelligence
          </p>

          <p className="mt-1 text-[11px] text-slate-400">
            Jobseeker Workspace
          </p>
        </div>
      </div>

    </aside>
  );
}
