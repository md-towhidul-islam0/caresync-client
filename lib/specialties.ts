import {
  Baby,
  Bone,
  Brain,
  Droplets,
  Ear,
  HeartPulse,
  PillBottle,
  Slice,
  Stethoscope,
  Syringe,
  Toothbrush,
  Venus,
  type LucideIcon,
} from "lucide-react";

export type Specialty = {
  name: string;
  /** Query value used when linking to the specialists directory. */
  slug: string;
  doctorCount: number;
  description: string;
  icon: LucideIcon;
};

// Doctor counts are design placeholders mirrored from the reference layout.
// Replace them with live per-specialty counts once the specialists API is wired up.
export const specialties: Specialty[] = [
  {
    name: "Medicine",
    slug: "medicine",
    doctorCount: 299,
    description:
      "Prescription of medications, referrals to specialized professionals, and diagnostic tests for injuries, illnesses, and diseases.",
    icon: PillBottle,
  },
  {
    name: "General Practitioner",
    slug: "general-practitioner",
    doctorCount: 172,
    description:
      "Medical services such as physical examinations, treatment plans, and general health advice for individuals in local communities.",
    icon: Stethoscope,
  },
  {
    name: "Gynecologist & Obstetrician",
    slug: "gynecologist-obstetrician",
    doctorCount: 112,
    description:
      "Diagnosis, treatment, and aid in preventing diseases of women, particularly those affecting the reproductive system.",
    icon: Venus,
  },
  {
    name: "Cardiologist",
    slug: "cardiologist",
    doctorCount: 184,
    description:
      "Diagnosis and treatment of disorders and diseases of the cardiovascular system.",
    icon: HeartPulse,
  },
  {
    name: "Pediatrics & Neonatologist",
    slug: "pediatrics-neonatologist",
    doctorCount: 90,
    description:
      "Medical care of babies and children, which can include physical and psychological disorders and diseases.",
    icon: Baby,
  },
  {
    name: "Endocrinologist",
    slug: "endocrinologist",
    doctorCount: 68,
    description:
      "Diagnosis, treatment, and management of endocrine and hormonal conditions, including all types of diabetes.",
    icon: Syringe,
  },
  {
    name: "Surgery",
    slug: "surgery",
    doctorCount: 66,
    description:
      "Branch of medicine concerned with treatment by physical means rather than drugs.",
    icon: Slice,
  },
  {
    name: "Dentist",
    slug: "dentist",
    doctorCount: 63,
    description: "Oral surgery, routine cleanings, and care for teeth and gums.",
    icon: Toothbrush,
  },
  {
    name: "Orthopedist",
    slug: "orthopedist",
    doctorCount: 50,
    description:
      "Diagnosis and treatment for diseases and injuries of the musculoskeletal system.",
    icon: Bone,
  },
  {
    name: "Neurologist",
    slug: "neurologist",
    doctorCount: 30,
    description:
      "Diagnosis and treatment of disorders of the brain, spinal cord, and nervous system.",
    icon: Brain,
  },
  {
    name: "Nephrologist",
    slug: "nephrologist",
    doctorCount: 29,
    description:
      "Diagnosis and treatment of diseases and disorders that affect the kidneys and urinary system.",
    icon: Droplets,
  },
  {
    name: "ENT",
    slug: "ent",
    doctorCount: 28,
    description:
      "Medical and surgical management of conditions of the ear, nose, and throat (ENT), as well as the head and neck.",
    icon: Ear,
  },
];
