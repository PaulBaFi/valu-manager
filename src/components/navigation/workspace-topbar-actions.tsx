"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  CalendarPlus,
  ChevronDown,
  Headset,
  PackagePlus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  UserPlus,
  Wallet,
} from "lucide-react";

import { LogoutButton } from "@/modules/identity/components/logout-button";
import { roleLabels, type WorkspaceRole } from "./workspace-navigation";

interface WorkspaceTopbarActionsProps {
  role: WorkspaceRole;
  fullName: string;
  email: string;
}

interface QuickCreateItem {
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
}

const quickCreateByRole: Record<WorkspaceRole, QuickCreateItem[]> = {
  admin: [
    {
      label: "Nueva cita",
      description: "Agendar atención en calendario",
      href: "/workspace/appointments?new=1",
      icon: CalendarPlus,
    },
    {
      label: "Nueva venta",
      description: "Registrar boleta o servicio",
      href: "/workspace/sales?new=1",
      icon: ShoppingBag,
    },
    {
      label: "Nuevo cliente",
      description: "Crear ficha de paciente/cliente",
      href: "/workspace/customers?new=1",
      icon: UserPlus,
    },
    {
      label: "Nuevo producto",
      description: "Agregar ítem al catálogo",
      href: "/workspace/products?new=1",
      icon: PackagePlus,
    },
  ],
  receptionist: [
    {
      label: "Nueva cita",
      description: "Agendar atención en calendario",
      href: "/workspace/appointments?new=1",
      icon: CalendarPlus,
    },
    {
      label: "Nueva venta",
      description: "Registrar cobro rápido",
      href: "/workspace/sales?new=1",
      icon: ShoppingBag,
    },
    {
      label: "Nuevo cliente",
      description: "Registrar cliente",
      href: "/workspace/customers?new=1",
      icon: UserPlus,
    },
  ],
  specialist: [
    {
      label: "Nueva atención",
      description: "Registrar sesión clínica/estética",
      href: "/workspace/attentions?new=1",
      icon: CalendarPlus,
    },
  ],
  support: [
    {
      label: "Nueva incidencia",
      description: "Abrir ticket técnico",
      href: "/workspace/support/incidents?new=1",
      icon: Headset,
    },
  ],
  customer: [
    {
      label: "Solicitar cita",
      description: "Reservar en VALÚ",
      href: "/portal/appointments?new=1",
      icon: CalendarPlus,
    },
  ],
};

const mockNotifications = [
  {
    id: "1",
    title: "Cita confirmada",
    detail: "Tratamiento facial a las 18:00",
    time: "Hace 5 min",
    unread: true,
  },
  {
    id: "2",
    title: "Stock bajo en cabina",
    detail: "Sérum hidratante por debajo del mínimo",
    time: "Hace 1 h",
    unread: true,
  },
  {
    id: "3",
    title: "Cierre de caja pendiente",
    detail: "Revisa movimientos del turno",
    time: "Hoy",
    unread: false,
  },
];

type OpenMenu = "create" | "notifications" | "session" | null;

export function WorkspaceTopbarActions({
  role,
  fullName,
  email,
}: WorkspaceTopbarActionsProps) {
  const [openMenu, setOpenMenu] = React.useState<OpenMenu>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const initials =
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const createItems = quickCreateByRole[role];
  const unreadCount = mockNotifications.filter((n) => n.unread).length;

  const iconButtonBase =
    "relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-line-base bg-surface-card text-ink-body shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none hover:border-line-accent hover:bg-surface-accent hover:text-ink-heading focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100";

  return (
    <div
      ref={containerRef}
      className="flex flex-1 items-center justify-end gap-2"
    >
      <Link
        href="/workspace/support/incidents"
        title="Soporte técnico"
        aria-label="Soporte técnico"
        className={iconButtonBase}
      >
        <Headset className="size-4" />
      </Link>

      <div className="relative">
        <button
          type="button"
          onClick={() => toggleMenu("notifications")}
          aria-expanded={openMenu === "notifications"}
          aria-haspopup="menu"
          aria-label="Notificaciones"
          title="Notificaciones"
          className={iconButtonBase}
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex size-2 rounded-full bg-tertiary-500 ring-2 ring-surface-card" />
          )}
        </button>

        {openMenu === "notifications" && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-line-base bg-surface-card shadow-[0_12px_32px_rgba(46,31,21,0.12)]"
          >
            <div className="flex items-center justify-between border-b border-line-base bg-surface-accent/70 px-4 py-3">
              <span className="text-sm font-semibold text-ink-heading">
                Notificaciones
              </span>
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[0.7rem] font-semibold text-primary-600">
                {unreadCount} nuevas
              </span>
            </div>

            <div className="divide-y divide-line-base/70">
              {mockNotifications.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-accent/50"
                >
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      item.unread ? "bg-primary-600" : "bg-line-accent"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-heading">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-ink-body">
                      {item.detail}
                    </p>
                    <p className="mt-0.5 text-[0.7rem] text-ink-label">
                      {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line-base bg-surface-base/70 p-2">
              <Link
                href={
                  role === "customer"
                    ? "/portal/notifications"
                    : "/workspace/audit-logs"
                }
                onClick={() => setOpenMenu(null)}
                className="block rounded-xl py-1.5 text-center text-xs font-semibold text-primary-600 transition-colors hover:bg-primary-100/70"
              >
                Ver todo el historial
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => toggleMenu("create")}
          aria-expanded={openMenu === "create"}
          aria-haspopup="menu"
          aria-label="Crear nuevo registro"
          title="Crear nuevo registro"
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl bg-primary-600 px-2.5 text-base-white shadow-[0_1px_2px_rgba(46,31,21,0.12)] transition-all duration-150 outline-none hover:bg-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100"
        >
          <Plus className="size-4" />
          <ChevronDown
            className={`size-3.5 transition-transform duration-150 ${
              openMenu === "create" ? "rotate-180" : ""
            }`}
          />
        </button>

        {openMenu === "create" && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-line-base bg-surface-card p-1.5 shadow-[0_12px_32px_rgba(46,31,21,0.12)]"
          >
            <p className="px-3 py-1.5 text-[0.7rem] font-semibold tracking-wider uppercase text-ink-label">
              Crear rápido
            </p>

            <div className="space-y-0.5">
              {createItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-accent"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-heading">
                        {item.label}
                      </p>
                      <p className="truncate text-xs text-ink-body">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => toggleMenu("session")}
          aria-expanded={openMenu === "session"}
          aria-haspopup="menu"
          aria-label="Ver sesión del usuario"
          title="Sesión activa"
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-line-base bg-surface-card pr-2 pl-1 text-ink-heading shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none hover:border-line-accent hover:bg-surface-accent focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100"
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-xs font-bold text-primary-600">
            {initials}
          </span>
          <ChevronDown
            className={`size-3.5 text-ink-label transition-transform duration-150 ${
              openMenu === "session" ? "rotate-180" : ""
            }`}
          />
        </button>

        {openMenu === "session" && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-line-base bg-surface-card shadow-[0_12px_32px_rgba(46,31,21,0.12)]"
          >
            <div className="border-b border-line-base bg-surface-accent/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-600 ring-1 ring-primary-500/25">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-heading">
                    {fullName}
                  </p>
                  <p className="truncate text-xs text-ink-label">{email}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-line-base bg-surface-card px-3 py-1.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-primary-600">
                  <ShieldCheck className="size-3.5" />
                  {roleLabels[role]}
                </span>
                <span className="inline-flex items-center gap-1 text-success-600">
                  <UserCheck className="size-3.5" />
                  Activa
                </span>
              </div>
            </div>

            <div className="space-y-0.5 p-1.5">
              <Link
                href={
                  role === "customer"
                    ? "/portal/profile"
                    : "/workspace/settings"
                }
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-body transition-colors hover:bg-surface-accent hover:text-ink-heading"
              >
                <Wallet className="size-4 text-ink-label" />
                <span>
                  {role === "customer" ? "Mi perfil" : "Configuración"}
                </span>
              </Link>
            </div>

            <div className="border-t border-line-base bg-surface-base/70 p-2">
              <LogoutButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
