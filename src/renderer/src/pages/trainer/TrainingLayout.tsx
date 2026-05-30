// pages/trainer/TrainingLayout.tsx
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AlertTriangle, Briefcase, FileCheck, Grid3X3, Home, Layers, LayoutDashboard } from "lucide-react";
import { Outlet } from "react-router";


const trainingSidebarData = {
  navNonCollapsable: [
    {
      name: "Student Management",
      url: "/training-admin",
      icon: Home,
    },
    {
      name: "Batches",
      url: "/training-admin/batches",
      icon: Layers,
    },
    {
      name: "Categories",
      url: "/training-admin/categories",
      icon: Grid3X3,
    },
    {
      name: "Missed Classes",
      url: "/training-admin/missed-classes",
      icon: AlertTriangle,
    },
    {
      name: "Job Applications",
      url: "/training-admin/job-applications",
      icon: FileCheck,
    },
    {
      name: "Career Support",
      url: "/training-admin/career-support",
      icon: Briefcase,
    },
  ],
}

export default function TrainingLayout() {
  return (
    <SidebarProvider>
      <AppSidebar data={trainingSidebarData} />
      <div className="flex-1 p-4">
        {/* future trainer navbar / sidebar */}
        <Outlet />
      </div>
    </SidebarProvider>
  );
}
