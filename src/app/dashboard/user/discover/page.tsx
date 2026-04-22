import DiscoveryClient from "@/components/discovery/DiscoveryClient";

export const metadata = {
  title: "Discover Nearby Organizations | ShareLoop",
  description: "Find NGOs, orphanages, and old age homes near you to support and donate.",
};

export default function DiscoverPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <DiscoveryClient />
    </div>
  );
}
