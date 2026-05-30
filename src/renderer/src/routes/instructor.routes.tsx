import Batches from "@/pages/admin/Batches";
import InstructorLayout from "@/pages/instructor/InstructorLayout";
import InstructorMeetings from "@/pages/instructor/InstructorMeetings";
// import Notes from "@/pages/instructor/Notes";

export const instructorAppRoute = {
  path: "instructor",
  Component: InstructorLayout,
  children: [
    { index: true, Component: InstructorMeetings },
    { path: "batches", Component: Batches },
  ],
};
