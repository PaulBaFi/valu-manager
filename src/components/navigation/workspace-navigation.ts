import type * as React from "react";
import {
  Activity,
  Banknote,
  BarChart3,
  Bell,
  CalendarDays,
  CalendarClock,
  ClipboardList,
  Headset,
  LayoutDashboard,
  Package,
  PackageSearch,
  Receipt,
  Scissors,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  UserCog,
  UserRound,
  UserRoundStethoscope,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

export type WorkspaceRole =
  | "admin"
  | "receptionist"
  | "specialist"
  | "support"
  | "customer";

export interface NavigationItem {
  title: string;
  url: string;
  icon: React.ElementType;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

const adminNavigation: NavigationGroup[] = [
  {
    title: "General",
    items: [
      {
        title: "Dashboard",
        url: "/workspace/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Reportes",
        url: "/workspace/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Operaciones",
    items: [
      {
        title: "Citas",
        url: "/workspace/appointments",
        icon: CalendarDays,
      },
      {
        title: "Agenda",
        url: "/workspace/calendar",
        icon: CalendarClock,
      },
      {
        title: "Clientes",
        url: "/workspace/customers",
        icon: Users,
      },
      {
        title: "Especialistas",
        url: "/workspace/specialists",
        icon: UserRoundStethoscope,
      },
      {
        title: "Atenciones",
        url: "/workspace/attentions",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "Catálogo",
    items: [
      {
        title: "Servicios",
        url: "/workspace/services",
        icon: Scissors,
      },
      {
        title: "Paquetes",
        url: "/workspace/packages",
        icon: Package,
      },
      {
        title: "Promociones",
        url: "/workspace/promotions",
        icon: Receipt,
      },
    ],
  },
  {
    title: "Comercial",
    items: [
      {
        title: "Ventas",
        url: "/workspace/sales",
        icon: ShoppingCart,
      },
      {
        title: "Productos",
        url: "/workspace/products",
        icon: Package,
      },
      {
        title: "Inventario",
        url: "/workspace/inventory",
        icon: PackageSearch,
      },
      {
        title: "Proveedores",
        url: "/workspace/suppliers",
        icon: Truck,
      },
      {
        title: "Compras",
        url: "/workspace/purchases",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "Finanzas",
    items: [
      {
        title: "Pagos",
        url: "/workspace/payments",
        icon: Banknote,
      },
      {
        title: "Caja",
        url: "/workspace/cash",
        icon: Wallet,
      },
    ],
  },
  {
    title: "Administración",
    items: [
      {
        title: "Usuarios",
        url: "/workspace/admin/users",
        icon: UserCog,
      },
      {
        title: "Roles y permisos",
        url: "/workspace/roles",
        icon: ShieldCheck,
      },
      {
        title: "Configuración",
        url: "/workspace/settings",
        icon: Settings,
      },
      {
        title: "Auditoría",
        url: "/workspace/audit-logs",
        icon: Activity,
      },
    ],
  },
];

const receptionistNavigation: NavigationGroup[] = [
  {
    title: "General",
    items: [
      {
        title: "Dashboard",
        url: "/workspace/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Atención",
    items: [
      {
        title: "Citas",
        url: "/workspace/appointments",
        icon: CalendarDays,
      },
      {
        title: "Agenda",
        url: "/workspace/calendar",
        icon: CalendarClock,
      },
      {
        title: "Clientes",
        url: "/workspace/customers",
        icon: Users,
      },
    ],
  },
  {
    title: "Comercial",
    items: [
      {
        title: "Ventas",
        url: "/workspace/sales",
        icon: ShoppingCart,
      },
      {
        title: "Productos",
        url: "/workspace/products",
        icon: Package,
      },
      {
        title: "Solicitudes",
        url: "/workspace/product-requests",
        icon: PackageSearch,
      },
    ],
  },
  {
    title: "Finanzas",
    items: [
      {
        title: "Pagos",
        url: "/workspace/payments",
        icon: Banknote,
      },
      {
        title: "Caja",
        url: "/workspace/cash",
        icon: Wallet,
      },
    ],
  },
];

const specialistNavigation: NavigationGroup[] = [
  {
    title: "General",
    items: [
      {
        title: "Mi dashboard",
        url: "/workspace/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Mi trabajo",
    items: [
      {
        title: "Mi agenda",
        url: "/workspace/calendar",
        icon: CalendarClock,
      },
      {
        title: "Mis citas",
        url: "/workspace/appointments",
        icon: CalendarDays,
      },
      {
        title: "Mis atenciones",
        url: "/workspace/attentions",
        icon: ClipboardList,
      },
      {
        title: "Mi historial",
        url: "/workspace/history",
        icon: Receipt,
      },
    ],
  },
  {
    title: "Catálogo",
    items: [
      {
        title: "Servicios",
        url: "/workspace/services",
        icon: Scissors,
      },
      {
        title: "Productos",
        url: "/workspace/products",
        icon: Package,
      },
    ],
  },
];

const supportNavigation: NavigationGroup[] = [
  {
    title: "General",
    items: [
      {
        title: "Dashboard",
        url: "/workspace/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Soporte técnico",
    items: [
      {
        title: "Incidencias",
        url: "/workspace/support/incidents",
        icon: Headset,
      },
      {
        title: "Estado del sistema",
        url: "/workspace/support/system-status",
        icon: Activity,
      },
      {
        title: "Diagnósticos",
        url: "/workspace/support/diagnostics",
        icon: Wrench,
      },
    ],
  },
];

const customerNavigation: NavigationGroup[] = [
  {
    title: "Mi cuenta",
    items: [
      {
        title: "Mi perfil",
        url: "/portal/profile",
        icon: UserRound,
      },
      {
        title: "Mis citas",
        url: "/portal/appointments",
        icon: CalendarDays,
      },
      {
        title: "Mi historial",
        url: "/portal/history",
        icon: ClipboardList,
      },
      {
        title: "Mis pagos",
        url: "/portal/payments",
        icon: Wallet,
      },
      {
        title: "Notificaciones",
        url: "/portal/notifications",
        icon: Bell,
      },
    ],
  },
];

export const workspaceNavigation: Record<WorkspaceRole, NavigationGroup[]> = {
  admin: adminNavigation,
  receptionist: receptionistNavigation,
  specialist: specialistNavigation,
  support: supportNavigation,
  customer: customerNavigation,
};

export const roleLabels: Record<WorkspaceRole, string> = {
  admin: "Administrador",
  receptionist: "Recepcionista",
  specialist: "Especialista",
  support: "Soporte",
  customer: "Cliente",
};

export const roleHomeRoutes: Record<WorkspaceRole, string> = {
  admin: "/workspace/dashboard",
  receptionist: "/workspace/dashboard",
  specialist: "/workspace/dashboard",
  support: "/workspace/dashboard",
  customer: "/portal",
};