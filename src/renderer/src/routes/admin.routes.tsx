import AdminLayout from "@/pages/admin/AdminLayout"
import AdminManagement from "@/pages/admin/AdminManagement"
import BatchDetails from "@/pages/admin/BatchDetails"
import Batches from "@/pages/admin/Batches"
import CareerSupport from "@/pages/admin/CareerSupport"
import Categories from "@/pages/admin/Categories"
import Dashboard from "@/pages/admin/Dashboard"
import Instructors from "@/pages/admin/Instructors"
import JobApplications from "@/pages/admin/JobApplications"
import MissedClasses from "@/pages/admin/MissedClasses"
import Payments from "@/pages/admin/Payments"
import StudentManagement from "@/pages/admin/StudentManagement"
// import { Component } from "lucide-react"

export const adminAppRoute = {
  path: "admin",
  Component: AdminLayout,
  children: [
    { index: true, Component: Dashboard },
    { path: "admin-management", Component: AdminManagement },
    { path: "student-management", Component: StudentManagement },
    { path: "instructors", Component: Instructors },
    { path: "payments", Component: Payments },
    { path: "batches", Component: Batches },
    { path: "batches/:batchId", Component: BatchDetails },
    { path: "categories", Component: Categories },
    { path: "missed-classes", Component: MissedClasses },
    { path: "job-applications", Component: JobApplications },
    { path: "career-support", Component: CareerSupport },
  ],
}
