"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/branding/logo";
import {
  OrganizationSwitcher,
  type OrganizationSnapshot,
  type UserSnapshot,
} from "@/components/auth/organization-switcher";
import { SidebarFooterActions } from "./sidebar-footer-actions";

export function AppSidebar({
  slug,
  initialUser,
  initialOrganizations,
  initialActiveOrganization,
}: {
  slug: string;
  initialUser: UserSnapshot;
  initialOrganizations: OrganizationSnapshot[];
  initialActiveOrganization: OrganizationSnapshot;
}) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 items-center justify-center border-b">
        <Logo
          variant="text"
          size={36}
          className="group-data-[collapsible=icon]:hidden"
        />
        <Logo
          variant="square"
          size={20}
          className="hidden group-data-[collapsible=icon]:block"
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 pt-4 pb-1">
          <Link
            href={`/org/${slug}/events/create`}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <span>Create Event</span>
          </Link>
        </SidebarGroup>

        <SidebarGroup className="px-3">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname?.startsWith(`/org/${slug}/events`)}
                  tooltip="Events"
                  className="px-3"
                >
                  <Link href={`/org/${slug}/events`}>
                    <Calendar className="size-4" />
                    <span>Events</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-3 border-t p-3">
        <SidebarFooterActions />
        <OrganizationSwitcher
          initialOrganizations={initialOrganizations}
          initialActiveOrganization={initialActiveOrganization}
        />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
