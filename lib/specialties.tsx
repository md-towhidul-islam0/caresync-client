import {
  Accessibility,
  Activity,
  Apple,
  Baby,
  Bandage,
  Bone,
  Brain,
  BriefcaseMedical,
  Bug,
  ClipboardPlus,
  Dna,
  Droplet,
  Droplets,
  Ear,
  Eye,
  Hand,
  HeartHandshake,
  HeartPulse,
  Microscope,
  Pill,
  PillBottle,
  Ribbon,
  Scan,
  ScanFace,
  ShieldPlus,
  Siren,
  Slice,
  Sparkles,
  Stethoscope,
  Syringe,
  TestTube,
  Toothbrush,
  Venus,
  Wind,
} from "lucide-react";

/** A specialty as returned by GET /api/specialties (see lib/catalog.ts). */
export type Specialty = {
  slug: string;
  name: string;
  description: string;
  /** Icon key stored in MongoDB or resolved from the specialty name. */
  icon: string;
  doctorCount: number;
};

/** Every icon key that can be stored on a specialty document. */
const KNOWN_ICON_KEYS = new Set<string>([
  "pill-bottle",
  "venus",
  "heart-pulse",
  "baby",
  "syringe",
  "slice",
  "toothbrush",
  "bone",
  "brain",
  "droplets",
  "ear",
  "stethoscope",
  "eye",
  "wind",
  "shield-plus",
  "scan-face",
  "heart-handshake",
  "ribbon",
  "scan",
  "microscope",
  "bug",
  "droplet",
  "hand",
  "sparkles",
  "siren",
  "accessibility",
  "activity",
  "apple",
  "dna",
  "pill",
  "bandage",
  "briefcase-medical",
  "clipboard-plus",
  "test-tube",
]);

const SPECIALTY_ICON_RULES: ReadonlyArray<{ pattern: RegExp; icon: string }> = [
  { pattern: /\b(?:cardio\w*|cardiac|heart)\b/, icon: "heart-pulse" },
  {
    pattern: /\b(?:dent\w*|tooth|teeth|orthodont\w*|periodont\w*|endodont\w*)\b/,
    icon: "toothbrush",
  },
  {
    pattern: /\b(?:ent|otolaryngolog\w*|ear nose throat|rhinolog\w*)\b/,
    icon: "ear",
  },
  {
    pattern: /\b(?:gynec\w*|gynaec\w*|obstetric\w*|women|pregnan\w*|fertility|ivf)\b/,
    icon: "venus",
  },
  {
    pattern: /\b(?:pediatric\w*|paediatric\w*|neonat\w*|child\w*|baby|babies|infant\w*)\b/,
    icon: "baby",
  },
  {
    pattern: /\b(?:endocrin\w*|diabet\w*|thyroid|hormon\w*|metabolic)\b/,
    icon: "syringe",
  },
  { pattern: /\b(?:plastic surgery|cosmetic\w*|aesthetic\w*)\b/, icon: "sparkles" },
  { pattern: /\b(?:surgeon|surgery|surgical)\b/, icon: "slice" },
  {
    pattern: /\b(?:orthoped\w*|orthopaed\w*|bone\w*|fracture\w*|joint\w*)\b/,
    icon: "bone",
  },
  {
    pattern: /\b(?:neuro\w*|brain|stroke|epilep\w*|headache\w*)\b/,
    icon: "brain",
  },
  {
    pattern: /\b(?:nephro\w*|kidney\w*|renal|dialysis|urolog\w*|urinary)\b/,
    icon: "droplets",
  },
  {
    pattern: /\b(?:dermatolog\w*|skin|acne|eczema|psoriasis)\b/,
    icon: "scan-face",
  },
  { pattern: /\b(?:allerg\w*|immunolog\w*)\b/, icon: "shield-plus" },
  {
    pattern: /\b(?:ophthalmolog\w*|eye|vision|optic\w*)\b/,
    icon: "eye",
  },
  {
    pattern: /\b(?:pulmonolog\w*|respirat\w*|lung\w*|chest|asthma|copd)\b/,
    icon: "wind",
  },
  {
    pattern: /\b(?:psychiatr\w*|psycholog\w*|mental|counsel\w*|depress\w*|anxiety)\b/,
    icon: "heart-handshake",
  },
  { pattern: /\b(?:onco\w*|cancer\w*|tumor\w*|tumour\w*)\b/, icon: "ribbon" },
  {
    pattern: /\b(?:radiol\w*|imaging|xray|x ray|scan\w*)\b/,
    icon: "scan",
  },
  { pattern: /\b(?:patholog\w*|laborator\w*|lab)\b/, icon: "microscope" },
  {
    pattern: /\b(?:infectious|infection\w*|fever\w*|tropical)\b/,
    icon: "bug",
  },
  { pattern: /\b(?:hematolog\w*|haematolog\w*|blood)\b/, icon: "droplet" },
  {
    pattern: /\b(?:rheumatolog\w*|arthritis|autoimmune|lupus)\b/,
    icon: "hand",
  },
  {
    pattern: /\b(?:emergency|trauma|critical care|intensive care|icu)\b/,
    icon: "siren",
  },
  { pattern: /\b(?:geriatric\w*|elderly|senior)\b/, icon: "accessibility" },
  {
    pattern: /\b(?:physio\w*|rehab\w*|physical therapy)\b/,
    icon: "activity",
  },
  { pattern: /\b(?:nutrition\w*|diet\w*)\b/, icon: "apple" },
  { pattern: /\b(?:genetic\w*|hereditary)\b/, icon: "dna" },
  {
    pattern:
      /\b(?:family medicine|family physician|general practitioner|general physician|general practice|primary care)\b/,
    icon: "stethoscope",
  },
  { pattern: /\b(?:medicine|internal medicine|physician|internist)\b/, icon: "pill-bottle" },
];

/** Neutral medical icons used when a specialty name is not recognized. */
const FALLBACK_ICONS = [
  "stethoscope",
  "briefcase-medical",
  "clipboard-plus",
  "pill",
  "bandage",
  "test-tube",
  "activity",
  "syringe",
] as const;

function normalizeSpecialtyText(...values: Array<string | null | undefined>) {
  return values
    .filter((value): value is string => Boolean(value))
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function hashText(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

type SpecialtyIconInput = {
  /** Icon key provided by the API or database, if any. */
  icon?: string | null;
  /** Specialty slug, used to resolve an icon when no valid key is provided. */
  slug?: string | null;
  /** Specialty display name, used to resolve an icon when no valid key is provided. */
  name?: string | null;
};

/** Returns the stored icon key or the first matching specialty rule, if any. */
function matchSpecialtyIcon({ icon, slug, name }: SpecialtyIconInput): string | null {
  const preferred = icon?.trim().toLowerCase();
  if (preferred && KNOWN_ICON_KEYS.has(preferred)) return preferred;

  const text = normalizeSpecialtyText(slug, name, icon);
  for (const { pattern, icon: ruleIcon } of SPECIALTY_ICON_RULES) {
    if (pattern.test(text)) return ruleIcon;
  }

  return null;
}

function pickFallbackIcon(text: string, used?: ReadonlySet<string>) {
  const seed = text || "specialty";
  const start = hashText(seed) % FALLBACK_ICONS.length;

  for (let offset = 0; offset < FALLBACK_ICONS.length; offset += 1) {
    const candidate = FALLBACK_ICONS[(start + offset) % FALLBACK_ICONS.length];
    if (!used?.has(candidate)) return candidate;
  }

  return FALLBACK_ICONS[start];
}

/**
 * Resolves an icon key for a specialty. Prefers a known stored icon key, then
 * matches the specialty name/slug against relevant medical icon rules, and
 * finally falls back to a deterministic neutral medical icon so unmatched
 * specialties do not all share the same glyph.
 */
export function resolveSpecialtyIcon(input: SpecialtyIconInput): string {
  const matched = matchSpecialtyIcon(input);
  if (matched) return matched;
  return pickFallbackIcon(normalizeSpecialtyText(input.slug, input.name, input.icon));
}

/**
 * Resolves icons for a list of specialties. Specialties that rely on the
 * neutral fallback pool receive distinct icons wherever the pool allows, so
 * unrecognized entries never repeat the same glyph unnecessarily.
 */
export function resolveSpecialtyIcons(inputs: ReadonlyArray<SpecialtyIconInput>): string[] {
  const matched = inputs.map((input) => matchSpecialtyIcon(input));
  const used = new Set(matched.filter((icon): icon is string => icon !== null));

  return inputs.map((input, index) => {
    const known = matched[index];
    if (known) return known;

    const icon = pickFallbackIcon(
      normalizeSpecialtyText(input.slug, input.name, input.icon),
      used
    );
    used.add(icon);
    return icon;
  });
}

type SpecialtyGlyphProps = {
  /** Icon key from the specialties collection or API; resolved to a relevant medical icon. */
  icon: string | null | undefined;
  className?: string;
  strokeWidth?: number;
};

/**
 * Renders the icon for a specialty. A switch (instead of storing a component in
 * a variable) keeps rendering predictable for the React Compiler lint rules.
 */
export function SpecialtyGlyph({ icon, className, strokeWidth = 1.5 }: SpecialtyGlyphProps) {
  switch (resolveSpecialtyIcon({ icon })) {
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
    case "eye":
      return <Eye className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "wind":
      return <Wind className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "shield-plus":
      return <ShieldPlus className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "scan-face":
      return <ScanFace className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "heart-handshake":
      return (
        <HeartHandshake className={className} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case "ribbon":
      return <Ribbon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "scan":
      return <Scan className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "microscope":
      return <Microscope className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "bug":
      return <Bug className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "droplet":
      return <Droplet className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "hand":
      return <Hand className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "siren":
      return <Siren className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "accessibility":
      return <Accessibility className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "activity":
      return <Activity className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "apple":
      return <Apple className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "dna":
      return <Dna className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "pill":
      return <Pill className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "bandage":
      return <Bandage className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "briefcase-medical":
      return (
        <BriefcaseMedical className={className} strokeWidth={strokeWidth} aria-hidden="true" />
      );
    case "clipboard-plus":
      return <ClipboardPlus className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "test-tube":
      return <TestTube className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "stethoscope":
    default:
      return <Stethoscope className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
