"use client";

import { CircleHelp } from "lucide-react";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function SidebarFooterActions() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip="Help"
          className="text-sidebar-foreground/65 hover:text-sidebar-accent-foreground"
        >
          <a
            href="https://support.openboxoffice.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            <CircleHelp className="size-4" />
            <span>Help</span>
          </a>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
