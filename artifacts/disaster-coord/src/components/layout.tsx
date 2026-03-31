import React from "react";
import { Link, useLocation } from "wouter";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "@/components/ui/sidebar";
import { Map, Users, LayoutDashboard, AlertTriangle, ShieldAlert, Globe } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
          <SidebarHeader className="border-b border-sidebar-border px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-wide">COMMAND</span>
                <span className="text-xs text-sidebar-foreground/70 uppercase tracking-widest">Center</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50 mt-4 mb-2 px-6">
                Coordination
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/"}>
                      <Link href="/" className="flex items-center gap-3 px-6 py-2.5 transition-colors">
                        <LayoutDashboard className="h-4 w-4" />
                        <span className="font-medium">Dashboard</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/map"}>
                      <Link href="/map" className="flex items-center gap-3 px-6 py-2.5 transition-colors">
                        <Globe className="h-4 w-4" />
                        <span className="font-medium">Coverage Map</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.startsWith("/areas")}>
                      <Link href="/areas" className="flex items-center gap-3 px-6 py-2.5 transition-colors">
                        <Map className="h-4 w-4" />
                        <span className="font-medium">Disaster Areas</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location.startsWith("/ngos")}>
                      <Link href="/ngos" className="flex items-center gap-3 px-6 py-2.5 transition-colors">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">NGO Registry</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/priority"}>
                      <Link href="/priority" className="flex items-center gap-3 px-6 py-2.5 transition-colors">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">Priority Zones</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 overflow-auto bg-muted/30">
          <div className="h-full w-full p-6 lg:p-10 max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
