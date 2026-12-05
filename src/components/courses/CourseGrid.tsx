"use client";

import { useCatalogFilter } from "./CatalogFilterContext";
import { CourseCard } from "./CourseCard";

export function CourseGrid() {
  const { courses, visibleCourses } = useCatalogFilter();

  return (
    <div className="max-w-[1440px] mx-auto px-gutter mb-space-3xl w-full">
      <div className="mb-space-lg">
        <h3 className="font-headline-md text-headline-md text-text-primary">All courses</h3>
      </div>
      {visibleCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
          {visibleCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <p className="py-space-2xl text-center font-body-default text-body-default text-text-muted">
          {courses.length === 0 ? "No courses published yet." : "No courses match your search."}
        </p>
      )}
    </div>
  );
}
