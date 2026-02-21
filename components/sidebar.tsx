"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import {
  Building2,
  LayoutDashboard,
  ListTodo,
  Users,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Hospital,
  PanelLeftClose,
  PanelLeft,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/units", label: "Unidades", icon: Hospital },
  { href: "/sections", label: "Template", icon: ListTodo },
  { href: "/admin", label: "Cadastros", icon: Settings, masterOnly: true },
  { href: "/users", label: "Usuários", icon: Users, masterOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { data: session, status } = useSession() || {};
  const userRole = (session?.user as any)?.role;

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("sidebar-collapsed");
    if (saved === "true") setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem("sidebar-collapsed", String(newState));
  };

  if (!mounted || status === "loading") {
    return (
      <aside className={`${collapsed ? "w-20" : "w-64"} bg-gradient-to-b from-blue-900 to-blue-800 flex flex-col h-screen sticky top-0 transition-all duration-300`}>
        <div className="p-6 border-b border-blue-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="font-bold text-white">New House</h1>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
        </div>
      </aside>
    );
  }

  return (
    <aside className={`${collapsed ? "w-20" : "w-64"} bg-gradient-to-b from-blue-900 to-blue-800 flex flex-col h-screen sticky top-0 transition-all duration-300`}>
      <div className={`${collapsed ? "p-4" : "p-6"} border-b border-blue-700/50`}>
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-500 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="font-bold text-white">New House</h1>
              </div>
            )}
          </Link>
          <button
            onClick={toggleCollapsed}
            className={`p-2 rounded-lg text-blue-200 hover:bg-blue-700/50 hover:text-white transition-all ${collapsed ? "mx-auto mt-2" : ""}`}
            title={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <nav className={`flex-1 ${collapsed ? "p-2" : "p-4"} space-y-2`}>
        {navItems?.map?.((item) => {
          if (item?.masterOnly && userRole !== "MASTER") return null;
          const Icon = item?.icon;
          const isActive = pathname === item?.href || pathname?.startsWith?.(item?.href + "/");

          return (
            <Link
              key={item?.href}
              href={item?.href ?? "#"}
              className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} ${collapsed ? "px-2" : "px-4"} py-3 rounded-xl transition-all ${
                isActive
                  ? "bg-gradient-to-r from-orange-500 to-orange-400 text-white shadow-md"
                  : "text-blue-100 hover:bg-blue-700/50"
              }`}
              title={collapsed ? item?.label : undefined}
            >
              {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
              {!collapsed && <span className="font-medium">{item?.label}</span>}
              {!collapsed && isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
            </Link>
          );
        }) ?? []}
      </nav>

      <div className={`${collapsed ? "p-2" : "p-4"} border-t border-blue-700/50`}>
        {!collapsed ? (
          <div className="flex items-center gap-3 px-4 py-3 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-200 to-orange-300 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-orange-700">
                {session?.user?.name?.charAt?.(0)?.toUpperCase?.() ||
                  session?.user?.email?.charAt?.(0)?.toUpperCase?.() ||
                  "U"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {session?.user?.name || session?.user?.email?.split?.("@")?.[0] || "Usuário"}
              </p>
              <p className="text-xs text-blue-200">
                {userRole === "MASTER" ? "Administrador" : "Usuário"}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-3 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-200 to-orange-300 rounded-full flex items-center justify-center" title={session?.user?.name || session?.user?.email || "Usuário"}>
              <span className="text-sm font-semibold text-orange-700">
                {session?.user?.name?.charAt?.(0)?.toUpperCase?.() ||
                  session?.user?.email?.charAt?.(0)?.toUpperCase?.() ||
                  "U"}
              </span>
            </div>
          </div>
        )}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className={`flex items-center ${collapsed ? "justify-center" : "gap-3"} ${collapsed ? "px-2" : "px-4"} py-3 w-full rounded-xl text-blue-100 hover:bg-red-500/20 hover:text-red-300 transition-all`}
          title={collapsed ? "Sair" : undefined}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span className="font-medium">Sair</span>}
        </button>
      </div>
    </aside>
  );
}
