"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  PlusCircle,
  Pencil,
  Users,
  LayoutDashboard,
  Settings,
  LogOut,
  BarChart3,
  CreditCard,
  FileText,
  Folder,
  BookOpen,
  PieChart,
  TrendingUp,
  UserCheck,
  Star,
  MapPin,
  HelpCircle,
  Store,
  Package,
  PackagePlus,
  ShoppingBag,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLogoutWrapper } from "@/hooks/handleLogout";

interface SidebarProps {
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Core Console",
    items: [
      {
        name: "Dashboard",
        href: "/superadmin/Dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Reports",
        href: "/superadmin/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Course Management",
    items: [
      {
        name: "Courses",
        href: "/superadmin/Courses",
        icon: BookOpen,
      },
      {
        name: "New Course",
        href: "/superadmin/Courses/Create.Course",
        icon: PlusCircle,
      },
      {
        name: "Edit Courses",
        href: "/superadmin/Courses/Edit.Course",
        icon: Pencil,
      },
      {
        name: "Categories",
        href: "/superadmin/Categories",
        icon: Folder,
      },
      {
        name: "Courses Analytics",
        href: "/superadmin/Courses-analytics",
        icon: PieChart,
      },
    ],
  },
  {
    title: "Invoicing & Payments",
    items: [
      {
        name: "Invoices",
        href: "/superadmin/invoices",
        icon: FileText,
      },
      {
        name: "Payment Slips",
        href: "/superadmin/PaymentSlipManager",
        icon: CreditCard,
      },
      {
        name: "Orders Analytics",
        href: "/superadmin/Orders-analytics",
        icon: TrendingUp,
      },
    ],
  },
  {
    title: "Shop Management",
    items: [
      {
        name: "Overview",
        href: "/superadmin/Shop/dashboard",
        icon: Store,
      },
      {
        name: "Items Management",
        href: "/superadmin/Shop",
        icon: Package,
      },
      {
        name: "Add Item",
        href: "/superadmin/Shop/add-item",
        icon: PackagePlus,
      },
      {
        name: "Edit Item",
        href: "/superadmin/Shop/edit-item",
        icon: Pencil,
      },
      {
        name: "Orders",
        href: "/superadmin/Shop/orders",
        icon: ShoppingBag,
      },
    ],
  },
  {
    title: "User & Team",
    items: [
      {
        name: "Users",
        href: "/superadmin/Users",
        icon: Users,
      },
      {
        name: "Users Analytics",
        href: "/superadmin/Users-analytics",
        icon: Activity,
      },
      {
        name: "Team",
        href: "/superadmin/team",
        icon: UserCheck,
      },
    ],
  },
  {
    title: "System Tools",
    items: [
      {
        name: "Settings",
        href: "/superadmin/settings",
        icon: Settings,
      },
      {
        name: "Location",
        href: "/superadmin/location",
        icon: MapPin,
      },
    ],
  },
  {
    title: "Extras",
    items: [
      {
        name: "Hero Section",
        href: "/superadmin/Hero",
        icon: Star,
      },
      {
        name: "FAQ",
        href: "/superadmin/F&Q",
        icon: HelpCircle,
      },
    ],
  },
];

export default function AdminSidebar({
  className = "",
}: Readonly<SidebarProps>) {
  const pathname = usePathname();
  const logout = useLogoutWrapper();
  const [navSearch, setNavSearch] = useState("");

  // Resolve the single most specific matching route (prevents parent/sibling double highlights)
  const activeHref = useMemo(() => {
    if (!pathname) return "";

    let decodedPath = pathname;
    try {
      decodedPath = decodeURIComponent(pathname);
    } catch {
      decodedPath = pathname;
    }

    const normalizedPath = decodedPath.toLowerCase();
    const allHrefs = NAV_SECTIONS.flatMap((section) =>
      section.items.map((item) => item.href)
    );

    const matches = allHrefs.filter((href) => {
      const normalizedHref = href.toLowerCase();
      return (
        normalizedPath === normalizedHref ||
        normalizedPath.startsWith(`${normalizedHref}/`)
      );
    });

    return matches.sort((a, b) => b.length - a.length)[0] || "";
  }, [pathname]);

  // Filter sections via quick-jump search
  const filteredSections = useMemo(() => {
    const query = navSearch.trim().toLowerCase();
    if (!query) return NAV_SECTIONS;

    return NAV_SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          section.title.toLowerCase().includes(query)
      ),
    })).filter((section) => section.items.length > 0);
  }, [navSearch]);

  return (
    <div
      className={`w-64 h-full flex flex-col bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 select-none ${className}`}
    >
      {/* Top Brand Header */}
      <div className="shrink-0 px-4 pt-5 pb-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3.5">
        <Link
          href="/superadmin/Dashboard"
          className="flex items-center gap-3 group"
        >
          <div className="h-9 w-9 rounded-lg bg-[#37a39a] text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
            BM
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight truncate group-hover:text-[#37a39a] transition-colors">
              BrightMinds Academy
            </p>
            <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 tracking-wide uppercase">
              Admin Console
            </p>
          </div>
        </Link>

        {/* Quick Navigation Filter */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
          />
          <input
            type="text"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Quick jump..."
            aria-label="Filter navigation links"
            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#37a39a]"
          />
          {navSearch && (
            <button
              type="button"
              onClick={() => setNavSearch("")}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <nav
        aria-label="Admin sidebar navigation"
        className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-5"
      >
        {filteredSections.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
            No matching pages.
          </p>
        ) : (
          filteredSections.map((section) => (
            <div key={section.title}>
              <h4 className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                {section.title}
              </h4>

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const IconComponent = item.icon;
                  const active = activeHref === item.href;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group ${
                          active
                            ? "bg-[#37a39a] text-white shadow-sm"
                            : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900"
                        }`}
                      >
                        <IconComponent
                          size={17}
                          className={`shrink-0 transition-colors ${
                            active
                              ? "text-white"
                              : "text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      {/* Pinned Footer Sign-Out */}
      <div className="shrink-0 p-3 border-t border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors group cursor-pointer"
        >
          <LogOut
            size={17}
            className="text-neutral-400 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors shrink-0"
          />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}