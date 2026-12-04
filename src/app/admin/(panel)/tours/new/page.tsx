import { PageHeader } from "@/components/admin/PageHeader";
import { TourForm } from "@/components/admin/TourForm";
import { tourFormOptions } from "../data";

export default async function NewTourPage() {
  return (
    <>
      <PageHeader title="New package" />
      <TourForm
        {...await tourFormOptions()}
        initial={{
          title: "", shortDescription: "", overview: "", categoryId: "", durationDays: 5, durationNights: 4, minTravellers: 1, maxTravellers: 6,
          accommodation: "", roomSharing: "", hotelInfo: "", transport: "", mealPlan: "", tourType: "", startLocation: "", endLocation: "", languages: "",
          coverUrl: null, coverAlt: "", childPercent: 100, pricingNotes: "", popularity: 0, published: false,
          accommodationOptions: [{ id: "standard", label: "Standard", perNight: 0 }], roomOptions: [{ id: "twin", label: "Twin or double sharing", perNight: 0 }],
          extras: [], pricing: [{ travellers: 2, pricePerPerson: 0 }], destinationIds: [], days: [], inclusions: [], exclusions: [], images: [],
        }}
      />
    </>
  );
}
