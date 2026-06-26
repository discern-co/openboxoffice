"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ChevronsUpDown,
  Plus,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export interface OrganizationSnapshot {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
}

export interface UserSnapshot {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
}

export function OrganizationSwitcher({
  initialOrganizations,
  initialActiveOrganization,
}: {
  initialOrganizations: OrganizationSnapshot[];
  initialActiveOrganization: OrganizationSnapshot;
}) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const { data: fetchedOrganizations } = authClient.useListOrganizations();
  const [hasMounted, setHasMounted] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const organizations =
    hasMounted && fetchedOrganizations
      ? fetchedOrganizations
      : initialOrganizations;
  const activeOrg =
    organizations.find((org) => org.id === initialActiveOrganization.id) ??
    initialActiveOrganization;

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  const handleSwitchOrg = async (orgId: string) => {
    setIsBusy(true);
    try {
      await authClient.organization.setActive({
        organizationId: orgId,
      });
      const org = organizations?.find((o) => o.id === orgId);
      if (org) {
        window.location.href = `/org/${org.slug}/events`;
      }
    } finally {
      setIsBusy(false);
    }
  };

  const orgInitials = activeOrg?.name?.slice(0, 2).toUpperCase() ?? "OB";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              disabled={isBusy}
              tooltip={activeOrg?.name || "Select Organization"}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
                {orgInitials}
              </div>
              <div className="flex min-w-0 flex-1 flex-col text-left leading-tight">
                <span className="truncate text-sm font-semibold">
                  {activeOrg?.name || "Select Organization"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {organizations?.length || 0}{" "}
                  {organizations?.length === 1
                    ? "organization"
                    : "organizations"}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-64 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="start"
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              Organizations
            </DropdownMenuLabel>

            {organizations && organizations.length > 0 ? (
              organizations.map((org) => (
                <DropdownMenuItem
                  key={org.id}
                  className={cn(
                    "gap-2.5 p-2 cursor-pointer",
                    activeOrg?.id === org.id && "bg-accent"
                  )}
                  onClick={() => handleSwitchOrg(org.id)}
                >
                  <div className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-bold">
                    {org.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {org.name}
                  </span>
                  {activeOrg?.id === org.id && (
                    <Check className="size-4 shrink-0 text-primary" />
                  )}
                </DropdownMenuItem>
              ))
            ) : (
              <DropdownMenuItem
                disabled
                className="gap-2.5 p-2 text-muted-foreground"
              >
                <Building2 className="size-4 opacity-60" />
                <span>No organizations</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="gap-2.5 p-2"
              onClick={() => router.push("/setup")}
            >
              <div className="flex size-6 items-center justify-center rounded-md border border-dashed bg-background">
                <Plus className="size-3.5" />
              </div>
              <span className="font-medium">Create organization</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
