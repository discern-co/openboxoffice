"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Toolbar } from "./toolbar";
import type { OrganizationSnapshot, UserSnapshot } from "@/components/auth/organization-switcher";

export function OrganizationShell({
  slug,
  initialUser,
  initialOrganizations,
  initialActiveOrganization,
  children,
}: {
  slug: string;
  initialUser: UserSnapshot;
  initialOrganizations: OrganizationSnapshot[];
  initialActiveOrganization: OrganizationSnapshot;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar
        slug={slug}
        initialUser={initialUser}
        initialOrganizations={initialOrganizations}
        initialActiveOrganization={initialActiveOrganization}
      />
      <SidebarInset className="flex flex-col">
        <Toolbar slug={slug} initialUser={initialUser} />
        <main className="flex min-h-0 flex-1 flex-col overflow-auto px-2">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
