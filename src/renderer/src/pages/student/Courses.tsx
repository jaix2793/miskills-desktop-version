import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { categoryService } from "@/services/category.service";
import { toast } from "sonner";
import studentJourney from "@/assets/studentJourney.png";
import { Star } from "lucide-react";
// import CourseDetail from "@/components/course/course-details";
import EnrollmentFunnel from "@/components/course/enrollment-funnel";
import { Subcategory } from "@/store/enrollmentStore";
import { useNavigate } from "react-router";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FilterCategory {
  _id: string;
  name: string;
  slug: string;
}

interface Section {
  title: string;
  type: "TRENDING" | "CATEGORY";
  categoryId?: string;
  items: Subcategory[];
}

interface HomeData {
  filterCategories: FilterCategory[];
  sections: Section[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TAG_STYLES: Record<string, string> = {
  HOT: "bg-orange-500 text-white",
  POPULAR: "bg-violet-600 text-white",
  NEW: "bg-emerald-500 text-white",
  DEFAULT: "bg-white/20 text-white",
};

const CARD_GRADIENTS = [
  // "from-violet-900 to-indigo-800",
  // "from-blue-900 to-cyan-800",
  // "from-rose-900 to-pink-800",
  // "from-amber-900 to-orange-800",
  // "from-emerald-900 to-teal-800",
  "from-slate-800 to-gray-700",
];

function getGradient(id: string) {
  const index = id.charCodeAt(id.length - 1) % CARD_GRADIENTS.length;
  return CARD_GRADIENTS[index];
}




// ─── Course Card ──────────────────────────────────────────────────────────────

const CourseCard = ({ course, onSelect }: { course: Subcategory; onSelect: (slug: string) => void }) => {
  const tag = course.tag === "DEFAULT" ? null : course.tag;
  const tagStyle = tag ? TAG_STYLES[tag] : "";
  const gradient = getGradient(course._id);

  const prices = [course.plans.online, course.plans.offline].filter((p) => p.isActive).map((p) => p.monthlyPrice);
  const minPrice = Math.min(...prices);
  const priceLabel = `From ₹${minPrice}/month`

  return (
    <div
      className="rounded-[8px] overflow-hidden border border-white/10 
        bg-[#1a1a2e] hover:border-violet-500/70 
        transition-all duration-200 cursor-pointer group flex flex-col"
      onClick={() => onSelect(course.slug)}
    >
      {/* Thumbnail */}
      <div className={`relative h-44 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        {course.featureImageURL ? (
          <img
            src={course.featureImageURL}
            alt={course.name}
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
        ) : (
          <span className="text-white/20 text-6xl font-black select-none">
            {course.name.charAt(0)}
          </span>
        )}

        {/* Tag + Stars overlay */}
        <div className="absolute bottom-0 left-0 right-0 px-3 py-2 flex items-center justify-between">
          {tag && (
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${tagStyle}`}>
              {tag.charAt(0) + tag.slice(1).toLowerCase()}
            </span>
          )}
          <div className="flex items-center gap-0.5 ml-auto">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`size-3 ${i < Math.round(course.rating.value)
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-white/20 text-white/20"
                  }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-1.5 p-4 flex-1">
        <h3 className="text-white text-lg leading-snug group-hover:text-violet-300 transition-colors">
          {course.name}
        </h3>
        <p className="text-white/50 text-sm line-clamp-1">{course.description}</p>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 flex items-center justify-between">
        <span className="text-white font-bold text-lg">{course.durationMonths > 0 ? priceLabel : `₹${course.plans.online.totalPrice}`}</span>
        {course.durationMonths > 0 && (
          <span className="text-white/80 text-lg">{course.durationMonths} months</span>
        )}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const Courses = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  // const navigate = useNavigate()

  const { data, error, isLoading } = useQuery<HomeData, AxiosError>({
    queryKey: ["home-courses"],
    queryFn: async () => {
      const res = await categoryService.getHomeData();
      return res.data.data;
    },
  });

  useEffect(() => {
    if (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message ?? "Failed to load courses.");
    }
  }, [error]);

  const allCourses = useMemo(() => {
    if (!data) return [];
    const seen = new Set<string>();
    const courses: Subcategory[] = [];
    for (const section of data.sections) {
      for (const item of section.items) {
        if (!seen.has(item._id)) {
          seen.add(item._id);
          courses.push(item);
        }
      }
    }
    return courses;
  }, [data]);

  const filteredCourses = useMemo(() => {
    if (!data) return [];
    if (selectedFilter === "all") return allCourses;
    const section = data.sections.find((s) => s.categoryId === selectedFilter);
    return section?.items ?? [];
  }, [data, selectedFilter, allCourses]);

  if (selectedCourse) {
    return (
      <section className={"w-full min-h-screen overflow-auto p-10"}>
        <EnrollmentFunnel
          initialSlug={selectedCourse}
          onExitToHome={() => {
            setSelectedCourse(null)
            window.location.href = "/"
          }}
          onExitToCourses={() => setSelectedCourse(null)}
        />
      </section>
    );
  }

  if (isLoading) return null;




  return (
    <section className={"w-full min-h-screen overflow-auto p-10 space-y-6!"}>
      <div>
        <h1 className={"text-5xl leading-tight"}>Subscription Plans</h1>
        <h3 className={"text-lg pl-1"}>Subscribe & Learn as per your choice</h3>
      </div>

      <div>
        <div className={"grid grid-cols-4 gap-3"}>
          {/* ── Main content col ── */}
          <div className={"col-span-4 2xl:col-span-3 flex flex-col gap-6"}>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedFilter("all")}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedFilter === "all"
                  ? "bg-violet-600 text-white"
                  : "bg-white/10 text-white/60 hover:bg-white/15"
                  }`}
              >
                All
              </button>
              {data?.filterCategories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => setSelectedFilter(cat._id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedFilter === cat._id
                    ? "bg-violet-600 text-white"
                    : "bg-white/10 text-white/60 hover:bg-white/15"
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Course grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCourses.map((course) => (
                <CourseCard key={course._id} course={course} onSelect={setSelectedCourse} />
              ))}
              {filteredCourses.length === 0 && (
                <p className="col-span-full text-white/40 text-sm py-10 text-center">
                  No courses found in this category.
                </p>
              )}
            </div>

            {/* Student Journey */}
            <div className={"p-2"}>
              <img
                src={studentJourney}
                alt=""
                className={"w-full! h-full! rounded-[8px]! border border-white/50"}
              />
            </div>
          </div>

          {/* ── Ad col (unchanged) ── */}
          <div className={"rounded-[8px]! col-span-4 2xl:col-span-1 row-start-1 2xl:row-start-auto"}>
            <div className="flex flex-col text-center justify-center items-center rounded-[8px] border border-white/50 w-full! h-[200px] 2xl:h-[400px]!">
              <h2 className="text-base!">Contact for Advertisement</h2>
              <br />
              <span className="text-base!">
                E-Mail:{" "}
                <a href="mailto:contact@miskills.in" className="text-violet-400">
                  contact@miskills.in
                </a>
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Courses;