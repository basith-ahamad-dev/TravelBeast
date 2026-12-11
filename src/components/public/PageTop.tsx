import { TravelRouteDivider } from "@/components/public/TravelRouteDivider";

/** Dark strip so pages without a banner still open with the brand colour under the header. */
export function PageTop() {
  return (
    <div className="relative bg-deep">
      <div className="h-44 lg:h-56" />
      <TravelRouteDivider />
    </div>
  );
}
