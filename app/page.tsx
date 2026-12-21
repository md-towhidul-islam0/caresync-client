import Hero from "@/components/home/hero";
import { HealthcareCta } from "@/components/home/healthcare-cta";
import { Specialties } from "@/components/home/specialties";
import { TopDoctors } from "@/components/home/top-doctors";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Specialties />
      <TopDoctors />
      <HealthcareCta />
    </>
  );
}
