// import { AiChatMenuContent } from "./pages/app/applications/ai-chat/components/menu-content";
// import { AiContentMenuContent } from "./pages/app/applications/ai-content/components/menu-content";
// import { DriveMenuContent } from "./pages/app/applications/drive/components/menu-content";

import { MenuItem } from "@/types/types";

export const leftMenuItems: MenuItem[] = [
  // Home
  {
    id: "dashboards",
    icon: "NiScreen",
    label: "Home",
    description: "menu-dashboards-description",
    color: "text-primary",
    href: "/dm-manager/home",
    children: [
      {
        id: "default",
        icon: "NiChartPie",
        label: "Dashboard",
        href: "/dm-manager/home/dashboard",
        description: "menu-default-description",
      },
      {
        id: "activity",
        icon: "NiChartPie",
        label: "Activity",
        href: "/dm-manager/home/activity",
        description: "menu-default-description",
      },
    ],
  },
  // Church Management
  {
    id: "church-management",
    icon: "NiScreen",
    label: "Church Management",
    description: "menu-church-management-description",
    color: "text-primary",
    href: "/dm-manager/parishioner",
    children: [
      {
        id: "parishioners",
        icon: "NiUser",
        label: "Parishioners",
        description: "menu-parishioners-description",
        href: "/dm-manager/parishioner",
        children: [
          {
            id: "id-appointment",
            icon: "NiCalendar",
            label: "ID Appointment",
            href: "/dm-manager/parishioner/idAppointments",
            description: "menu-id-appointment-description",
          },
        ],
      },
    ],
  },
  // Existing dashboards menu
  {
    id: "pages",
    icon: "NiScreen",
    label: "Administration",
    description: "menu-pages-description",
    color: "text-primary",
    href: "/dm-manager/administration",
    children: [
      {
        id: "support",
        icon: "NiUser",
        label: "User Management",
        href: "/dm-manager/administration",
        description: "menu-support-description",
        children: [
          {
            id: "add-user",
            label: "Register",
            href: "/dm-manager/administration/userManagement/user/add-user",
            description: "menu-add-issue-description",
            listIcon: "NiPlusSquare",
          },

          {
            id: "users",
            label: "Users",
            href: "/dm-manager/administration/userManagement/user/list-user",
            description: "menu-issues-description",
            listIcon: "NiExclamationSquare",
          },
        ],
      },
    ],
  },
];

export const leftMenuBottomItems: MenuItem[] = [
  {
    id: "docs",
    label: "menu-documentation",
    href: "/docs",
    icon: "NiDocumentCode",
    color: "text-primary",
    children: [
      {
        id: "docs-welcome",
        label: "menu-welcome",
        href: "/docs/welcome",
        hideInMenu: true,
        children: [
          {
            id: "docs-introduction",
            label: "docs-introduction",
            href: "/docs/welcome/introduction",
          },
          {
            id: "docs-faq",
            label: "docs-faq",
            href: "/docs/welcome/faq",
          },
          {
            id: "docs-changelog",
            label: "docs-changelog",
            href: "/docs/welcome/changelog",
          },
        ],
      },
      {
        id: "docs-getting-started",
        label: "docs-getting-started",
        href: "/docs/getting-started",
        hideInMenu: true,
        children: [
          {
            id: "docs-installation",
            label: "docs-installation",
            href: "/docs/getting-started/installation",
          },
          {
            id: "docs-file-structure",
            label: "docs-file-structure",
            href: "/docs/getting-started/file-structure",
          },
          {
            id: "docs-routing-and-menu",
            label: "docs-routing-and-menu",
            href: "/docs/getting-started/routing-and-menu",
          },
          {
            id: "docs-multi-language",
            label: "docs-multi-language",
            href: "/docs/getting-started/multi-language",
          },
        ],
      },
      {
        id: "docs-theme",
        label: "menu-theme",
        href: "/docs/theme",
        hideInMenu: true,
        children: [
          {
            id: "docs-settings",
            label: "docs-settings",
            href: "/docs/theme/settings",
          },
          {
            id: "docs-theme-provider",
            label: "docs-theme-provider",
            href: "/docs/theme/theme-provider",
          },
          {
            id: "docs-styling",
            label: "docs-styling",
            href: "/docs/theme/styling",
          },
        ],
      },
    ],
  },
  { id: "settings", label: "menu-settings", href: "/settings", icon: "NiSettings" },
];
