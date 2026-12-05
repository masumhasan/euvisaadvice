import { Loading } from "@/components/studio/common/AsyncState";

export default function ShopLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loading label="Loading…" />
    </div>
  );
}
