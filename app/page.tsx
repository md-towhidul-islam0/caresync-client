import Hero from "@/components/home/hero";
import { DoctorVerifyAlert } from "@/components/home/doctor-verify-alert";
import { BangladeshDivisionMap } from "@/components/home/bangladesh-division-map";
import { HealthcareCta } from "@/components/home/healthcare-cta";
import { HowItWorks } from "@/components/home/how-it-works";
import { Specialties } from "@/components/home/specialties";
import { TopDoctors } from "@/components/home/top-doctors";
import { TrustMetrics } from "@/components/home/trust-metrics";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <DoctorVerifyAlert />
      <Hero />
      <Specialties />
      <TopDoctors />
      <HealthcareCta />
      <BangladeshDivisionMap />
      <HowItWorks />
      <TrustMetrics />
    </>
  );
}
