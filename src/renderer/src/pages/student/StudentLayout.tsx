// pages/student/StudentLayout.tsx
import { Outlet } from "react-router";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";


import {
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  CircleUser,
  Home,
  Library,
  MessageCircleQuestionMark,
  Network,
  RefreshCcw,
  Rocket, Video,
} from "lucide-react"
import AppHeader from "@/components/AppHeader";


const sidebarData = {
  // navCollapsable: [
  //     {
  //         title: "Playground",
  //         url: "#",
  //         icon: SquareTerminal,
  //         isActive: true,
  //         items: [
  //             {
  //                 title: "History",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Starred",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Settings",
  //                 url: "#",
  //             },
  //         ],
  //     },
  //     {
  //         title: "Models",
  //         url: "#",
  //         icon: Bot,
  //         items: [
  //             {
  //                 title: "Genesis",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Explorer",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Quantum",
  //                 url: "#",
  //             },
  //         ],
  //     },
  //     {
  //         title: "Documentation",
  //         url: "#",
  //         icon: BookOpen,
  //         items: [
  //             {
  //                 title: "Introduction",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Get Started",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Tutorials",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Changelog",
  //                 url: "#",
  //             },
  //         ],
  //     },
  //     {
  //         title: "Settings",
  //         url: "#",
  //         icon: Settings2,
  //         items: [
  //             {
  //                 title: "General",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Team",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Billing",
  //                 url: "#",
  //             },
  //             {
  //                 title: "Limits",
  //                 url: "#",
  //             },
  //         ],
  //     },
  // ],

  navNonCollapsable: [
    {
      name: "Dashboard",
      url: "/student",
      icon: Home,
    },
    {
      name: "Subscription Plans",
      url: "/student/courses",
      icon: Library,
    },
    {
      name: "Learning",
      url: "/student/learning",
      icon: Rocket,
    },
    {
      name: "Placements",
      url: "/student/placements",
      icon: BriefcaseBusiness,
    },
    {
      name: "Meetings",
      url: "/student/meetings",
      icon: Video,
    },
    {
      name: "Payments",
      url: "/student/payments",
      icon: Banknote,
    },

    {
      name: "My Network",
      url: "/student/connections",
      icon: Network,
    },

    {
      name: "Profile",
      url: "/student/profile",
      icon: CircleUser,
    },
    {
      name: "Help & Support",
      url: "/student/help-and-support",
      icon: MessageCircleQuestionMark,
    },



  ],
}

export default function StudentLayout() {
  return (
    <SidebarProvider>
      <AppSidebar data={sidebarData} />
      <main className="flex-1 flex flex-col">
        <AppHeader />
        {/*<SidebarTrigger />*/}
        <Outlet />
      </main>
    </SidebarProvider>
  );
}
