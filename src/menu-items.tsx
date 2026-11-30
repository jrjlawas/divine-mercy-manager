// import { AiChatMenuContent } from "./pages/app/applications/ai-chat/components/menu-content";
// import { AiContentMenuContent } from "./pages/app/applications/ai-content/components/menu-content";
// import { DriveMenuContent } from "./pages/app/applications/drive/components/menu-content";

import { MenuItem } from "@/types/types";

export const leftMenuItems: MenuItem[] = [
  {
    id: "dashboards",
    icon: "NiHome",
    label: "Home",
    description: "menu-dashboards-description",
    color: "text-primary",
    href: "/dashboards",
    children: [
      {
        id: "default",
        icon: "NiChartPie",
        label: "Dashboard",
        href: "/dashboards/default",
        description: "menu-default-description",
      },
    ],
  },
  {
    id: "pages",
    icon: "NiScreen",
    label: "Administrative",
    description: "menu-pages-description",
    color: "text-primary",
    href: "/pages",
    children: [
      {
        id: "support",
        icon: "NiUser",
        label: "User Management",
        href: "/pages/support",
        description: "menu-support-description",
        children: [
          {
            id: "add-user",
            label: "Register",
            href: "/dm-manager/user/add-user",
            description: "menu-add-issue-description",
            listIcon: "NiPlusSquare",
          },

          // {
          //   id: "support-overview",
          //   label: "menu-overview",
          //   href: "/pages/support/overview",
          //   description: "menu-overview-description",
          //   listIcon: "NiQuestionHexagon",
          // },
          // {
          //   id: "issues",
          //   label: "menu-issues",
          //   href: "/pages/support/issues",
          //   description: "menu-issues-description",
          //   listIcon: "NiExclamationSquare",
          // },
          // {
          //   id: "issue-detail",
          //   label: "menu-issue-detail",
          //   href: "/pages/support/issue-detail",
          //   description: "menu-issue-detail-description",
          //   listIcon: "NiExclamationHexagon",
          // },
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
