import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { categoryService } from "@/services/category.service";
import { toast } from "sonner";
import { Star } from "lucide-react";
import CourseDetail from "@/components/course/course-details";
import { useAuth } from "@/store/auth/useAuthStore";
import bgImg from "@/assets/bgBubbles.png";
import { CarouselPlugin } from "@/components/AutoplayCarousel";
import { adData } from "@/utils/adData";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import EnrollmentFunnel from "@/components/course/enrollment-funnel";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FilterCategory {
  _id: string;
  name: string;
  slug: string;
}

interface CourseItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  tag: "HOT" | "POPULAR" | "NEW" | "DEFAULT";
  categoryId: { _id: string; name: string } | string;
  durationMonths: number;
  monthlyPrice: number | null;
  totalPrice: number;
  rating: { value: number; count: number };
  featureImage: string;
  featureImageURL: string;
  plans: {
    online: { monthlyPrice: number; totalPrice: number; features: string[]; isActive: boolean };
    offline: { monthlyPrice: number; totalPrice: number; features: string[]; isActive: boolean };
  };
}

interface Section {
  title: string;
  type: "TRENDING" | "CATEGORY";
  categoryId?: string;
  items: CourseItem[];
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

const CARD_GRADIENTS = ["from-slate-800 to-gray-700"];

function getGradient(id: string) {
  const index = id.charCodeAt(id.length - 1) % CARD_GRADIENTS.length;
  return CARD_GRADIENTS[index];
}

// ─── Course Card ──────────────────────────────────────────────────────────────

const CourseCard = ({
  course,
  onSelect,
}: {
  course: CourseItem;
  onSelect: (slug: string) => void;
}) => {
  const tag = course.tag === "DEFAULT" ? null : course.tag;
  const tagStyle = tag ? TAG_STYLES[tag] : "";
  const gradient = getGradient(course._id);
  const prices = [course.plans.online, course.plans.offline].filter((p) => p.isActive).map((p) => p.monthlyPrice);
  const minPrice = Math.min(...prices);

  return (
    <div
      className="rounded-[8px] overflow-hidden border border-white/10 bg-[#1a1a2e] hover:border-violet-500/50 transition-all duration-200 cursor-pointer group flex flex-col h-full"
      onClick={() => onSelect(course.slug)}
    >
      {/* Thumbnail */}
      <div
        className={`relative h-44 bg-gradient-to-br ${gradient} flex items-center justify-center`}
      >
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
        <h3 className="text-white font-semibold text-base leading-snug group-hover:text-violet-300 transition-colors">
          {course.name}
        </h3>
        <p className="text-white/50 text-xs line-clamp-2">{course.description}</p>
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 flex items-center justify-between">
        <span className="text-white font-bold text-sm">Starting at {minPrice}/Mo</span>
        {course.durationMonths > 0 && (
          <span className="text-white/40 text-xs">{course.durationMonths} months</span>
        )}
      </div>
    </div>
  );
};

// ─── Course Swiper Row ─────────────────────────────────────────────────────────

const CourseSwiper = ({
  courses,
  onSelect,
}: {
  courses: CourseItem[];
  onSelect: (slug: string) => void;
}) => {
  if (courses.length === 0) {
    return (
      <p className="text-white/40 text-sm py-10 text-center">
        No courses found in this category.
      </p>
    );
  }

  return (
    <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
      <CarouselContent className="-ml-4">
        {courses.map((course) => (
          <CarouselItem
            key={course._id}
            className="pl-4 basis-[85%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
          >
            <CourseCard course={course} onSelect={onSelect} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="size-14! -left-16!" />
      <CarouselNext className="size-14! -right-16!" />
    </Carousel>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Plans() {
  const { logout } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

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
    const courses: CourseItem[] = [];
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

  const handleLogout = async () => {
    const logoutRes = await logout();
    console.log("logout", logoutRes);
  };

  if (isLoading) return null;

  if (selectedCourse) {
    return (
      <div
        className="h-screen bg-cover bg-center overflow-auto"
        style={{ backgroundImage: `url(${bgImg})` }}
      >
        <section className="w-full min-h-screen p-10">
          <EnrollmentFunnel
            initialSlug={selectedCourse}
            onExitToHome={() => setSelectedCourse(null)}
            onExitToCourses={() => setSelectedCourse(null)}
          />

        </section>
      </div>
    );
  }

  return (
    <div
      className="h-screen bg-cover bg-center overflow-auto"
      style={{ backgroundImage: `url(${bgImg})` }}
    >
      <section className="w-full min-h-screen p-10 space-y-6!">
        {/* Header */}
        <div className="w-full text-center">
          <h1 className="text-5xl leading-tight">Start your career with MI SKILLS</h1>
          {/* <h3 className="text-lg pl-1">Subscribe & Learn as per your choice</h3> */}
        </div>

        <div className="flex flex-col gap-8">
          {/* Filter tabs */}
          <div className="w-full flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer border-white/20 ${selectedFilter === "all"
                ? "bg-violet-600 text-white"
                : "bg-black/40 border  text-white/90 hover:bg-black/60"
                }`}
            >
              All
            </button>
            {data?.filterCategories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedFilter(cat._id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer border-white/20 ${selectedFilter === cat._id
                  ? "bg-violet-600 text-white"
                  : "bg-black/40 border  text-white/90 hover:bg-black/60"
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Course swiper — single row, horizontally scrollable */}
          <div className="px-12">
            <CourseSwiper courses={filteredCourses} onSelect={setSelectedCourse} />
          </div>

          {/* Ad Carousel */}
          <CarouselPlugin data={adData} />
        </div>

        {/* Logout */}
        <div className="w-full py-4">
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-lg text-white bg-red-700 hover:bg-red-800 transition duration-300 cursor-pointer"
          >
            ← Back to Login
          </button>
        </div>
      </section>
    </div>
  );
}