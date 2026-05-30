// routes/training.routes.tsx
import TrainingAdminLayout from "@/pages/trainer/TrainingLayout";
import Batches from "@/pages/admin/Batches";
// import Instructors from "@/pages/admin/Instructors";
import StudentManagement from "@/pages/admin/StudentManagement";
import BatchDetails from "@/pages/admin/BatchDetails";
import Categories from "@/pages/admin/Categories";
import MissedClasses from "@/pages/admin/MissedClasses";
import JobApplications from "@/pages/admin/JobApplications";
import CareerSupport from "@/pages/admin/CareerSupport";


export const trainingAppRoute = {
  path: "training-admin",
  Component: TrainingAdminLayout,
  children: [
    { index: true, Component: StudentManagement },
    // { path: "instructors", Component: Instructors },
    { path: "batches", Component: Batches },
    { path: "batches/:batchId", Component: BatchDetails },
    { path: "categories", Component: Categories },
    { path: "missed-classes", Component: MissedClasses },
    { path: "job-applications", Component: JobApplications },
    { path: "career-support", Component: CareerSupport },
  ],
};
