import ExampleLines from "@/components/ExampleLines";
import HowItWorks from "@/components/HowItWorks";
import RecentTrips from "@/components/RecentTrips";
import TripPlanner from "@/components/TripPlanner";

// The form comes first. TripPlanner swaps this whole screen for the waiting
// screen and then the plan; the sections passed to it belong to the home view.
export default function Home() {
  return (
    <main>
      <TripPlanner>
        <ExampleLines />
        <RecentTrips />
        <HowItWorks />
      </TripPlanner>
    </main>
  );
}
