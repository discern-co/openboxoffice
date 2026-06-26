"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { UserMenu } from "@/components/auth/user-menu";
import type { UserSnapshot } from "@/components/auth/organization-switcher";

export function Toolbar({
  slug,
  initialUser,
}: {
  slug: string;
  initialUser: UserSnapshot;
}) {
  const title = slug.replace(/-/g, " ");

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60">
      <SidebarTrigger className="-ml-1 size-8" />
      <Separator orientation="vertical" className="h-full" />
      <Breadcrumb className="ml-1.5">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="capitalize text-md">
              {title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="min-w-4 flex-1" />
      <div className="flex items-center gap-1">
        <UserMenu initialUser={initialUser} />
      </div>
    </header>
  );
}
