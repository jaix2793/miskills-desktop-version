import { Student } from "@/types/student";

export default function StudentTable({
  page,
  limit,
  students,
  onView,
  onEdit,
  onDelete,
}: {
  page: number,
  limit: number,
  students: Student[];
  onView: (id: string) => void;
  onEdit: (s: Student) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="border border-white/10 rounded-[8px] overflow-hidden">
      <table className="w-full text-base! text-center!">
        <thead className="bg-white/5">
          <tr>
            <th className="px-4 py-3">S.No</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Student ID</th>
            <th className="px-4 py-3">Subscribed</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((s, idx) => (
            <tr
              key={s._id}
              className="border-t border-white/5 hover:bg-white/5"
            >
              <td className="px-4 py-3 font-medium">
                {page === 1 ? (idx + 1) : (idx + 1 + ((page - 1)  * limit))}
              </td>
              <td className="px-4 py-3 font-medium">{s.name}</td>
              <td className="px-4 py-3 text-white/70">{s.email}</td>
              <td className="px-4 py-3">{s.phoneNumber}</td>
              <td className="px-4 py-3">{s.studentId}</td>
              <td className="px-4 py-3">
                {s.subscribed ? (
                  <span className="text-green-400">Yes</span>
                ) : (
                  <span className="text-red-400">No</span>
                )}
              </td>
              <td className="px-4 py-3 flex flex-wrap gap-2! text-center! justify-center xl:justify-end items-center">
                {/* <button
                  onClick={() => onEdit(s)}
                  className="text-blue-400 hover:underline"
                >
                  Edit
                </button> */}

                <button
                  onClick={() => onView(s._id)}
                  className="text-violet-400 hover:underline cursor-pointer"
                >
                  View Details
                </button>

                <button
                  onClick={() => onDelete(s._id)}
                  className="text-red-400 hover:underline cursor-pointer"
                >
                  Disable
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
