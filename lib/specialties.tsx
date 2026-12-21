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
} from "lucide-react";

/** A specialty as returned by GET /api/specialties (see lib/catalog.ts). */
export type Specialty = {
  slug: string;
  name: string;
  description: string;
  /** Icon key stored in MongoDB; resolved to a Lucide glyph below. */
  icon: string;
  doctorCount: number;
};

type SpecialtyGlyphProps = {
  /** Icon key from the specialties collection; unmapped keys fall back to a stethoscope. */
  icon: string | null | undefined;
  className?: string;
  strokeWidth?: number;
};

/**
 * Renders the icon for a specialty. A switch (instead of storing a component in
 * a variable) keeps rendering predictable for the React Compiler lint rules.
 */
export function SpecialtyGlyph({ icon, className, strokeWidth = 1.5 }: SpecialtyGlyphProps) {
  switch (icon) {
    case "pill-bottle":
      return <PillBottle className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "venus":
      return <Venus className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "heart-pulse":
      return <HeartPulse className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "baby":
      return <Baby className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "syringe":
      return <Syringe className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "slice":
      return <Slice className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "toothbrush":
      return <Toothbrush className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "bone":
      return <Bone className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "brain":
      return <Brain className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "droplets":
      return <Droplets className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "ear":
      return <Ear className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "stethoscope":
    default:
      return <Stethoscope className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
