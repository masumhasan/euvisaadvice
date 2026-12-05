import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ROUTES } from "@/constants/routes";

/** Rendered when an academy page calls notFound() (unknown course or book slug). */
export default function AcademyNotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-space-md px-gutter text-center">
      <Icon className="text-primary text-[40px]" name="search_off" />
      <h1 className="font-headline-md text-headline-md text-text-primary">We could not find that page</h1>
      <p className="font-body-muted text-body-muted text-text-secondary max-w-md">
        The course or book may have been unpublished, or the link may be wrong.
      </p>
      <Button href={ROUTES.courses}>Browse courses</Button>
    </div>
  );
}
