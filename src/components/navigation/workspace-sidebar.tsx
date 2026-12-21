"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flower2, LogOut } from "lucide-react";

import { LogoutButton } from "@/modules/identity/components/logout-button";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

import {
  workspaceNavigation,
  type WorkspaceRole,
} from "./workspace-navigation";

interface WorkspaceSidebarProps {
  role: WorkspaceRole;
  fullName: string;
  email: string;
}

export function WorkspaceSidebar({ role }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const navigation = workspaceNavigation[role];

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="gap-3 overflow-x-hidden p-3 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3">
        <Link
          href="/workspace/dashboard"
          className="flex min-w-0 items-center gap-3 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-surface-accent/70 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-base-white shadow-[0_2px_8px_rgba(85,115,62,0.28)]">
            <Flower2 className="size-5" />
          </div>

          <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-[0.95rem] font-bold tracking-tight text-ink-heading">
              VALÚ Manager
            </span>
            <span className="truncate text-xs text-ink-label">
              Centro Estético
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="sidebar-scrollbar min-w-0 px-1.5 group-data-[collapsible=icon]:px-0">
        {navigation.map((group, groupIndex) => (
          <SidebarGroup
            key={group.title}
            className="min-w-0 py-2 group-data-[collapsible=icon]:px-0"
          >
            {groupIndex > 0 && (
              <div
                aria-hidden="true"
                className="mx-auto mb-2.5 hidden h-px w-7 bg-line-base group-data-[collapsible=icon]:block"
              />
            )}

            <SidebarGroupLabel className="truncate px-2.5 text-[0.7rem] font-semibold tracking-wider uppercase text-ink-label">
              {group.title}
            </SidebarGroupLabel>

            <SidebarMenu className="min-w-0 gap-1 group-data-[collapsible=icon]:items-center">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.url ||
                  (item.url !== "/workspace/dashboard" &&
                    pathname.startsWith(`${item.url}/`));

                const Icon = item.icon;

                return (
                  <SidebarMenuItem
                    key={item.url}
                    className="min-w-0 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                  >
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      className="min-w-0"
                      render={<Link href={item.url} />}
                    >
                      <Icon />
                      <span className="truncate group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="overflow-x-hidden p-3 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2.5 group-data-[collapsible=icon]:py-3">
        <LogoutButton
          variant="destructive"
          className="w-full justify-start gap-2.5 px-3 group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0"
        >
          <LogOut className="size-4 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            Cerrar sesión
          </span>
        </LogoutButton>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
