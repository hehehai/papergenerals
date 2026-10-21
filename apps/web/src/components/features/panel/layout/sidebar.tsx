import { LocalizedLink } from "@/components/i18n/localized-link";
import type * as React from "react";
import Logo from "@/components/shared/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavMain } from "./nav-main";
import { NavUser, type NavUserProps } from "./nav-user";

const data = {
  navMain: [
    {
      title: "概览",
      url: "/panel",
      icon: "i-hugeicons-analytics-01",
      isActive: true,
    },
    {
      title: "用户",
      url: "/panel/users",
      icon: "i-hugeicons-user-settings-01",
    },
    {
      title: "反馈",
      url: "/panel/feedback",
      icon: "i-hugeicons-chat-feedback-01",
    },
    {
      title: "存储",
      url: "/panel/storage",
      icon: "i-hugeicons-database-01",
    },
    {
      title: "敏感词",
      url: "/panel/moderation",
      icon: "i-hugeicons-shield-ban",
    },
    {
      title: "可疑对局",
      url: "/panel/fair-play",
      icon: "i-hugeicons-alert-02",
    },
  ],
};

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user?: NavUserProps["initialUser"] | null;
}) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="[&_svg]:size-9"
              render={
                <LocalizedLink to="/">
                  <Logo title="纸上谈兵" />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">纸上谈兵</span>
                    <span className="truncate text-xs">管理后台</span>
                  </div>
                </LocalizedLink>
              }
              size="lg"
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>{user && <NavUser initialUser={user} />}</SidebarFooter>
    </Sidebar>
  );
}
