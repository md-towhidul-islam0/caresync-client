/**
 * Seeds the HealthHelp catalog collections (`specialties` and `doctors`) in the
 * existing MongoDB database. Safe to re-run: documents are upserted by slug and
 * only previously seeded records that are no longer part of the catalog are removed.
 *
 * Usage (from `client/`): npm run seed:catalog
 */
import { existsSync } from "node:fs";
import { MongoClient } from "mongodb";

if (existsSync(".env")) process.loadEnvFile(".env");

const uri = process.env.MONGODB_URI ?? process.env.MONGODB_ULI;
if (!uri) {
  console.error("Missing MongoDB connection string. Set MONGODB_URI or MONGODB_ULI in .env.");
  process.exit(1);
}

const dbName = process.env.MONGODB_DB ?? "HealthHelp";

// `targetCount` is how many approved doctors the specialty should end up with.
// Counts are not stored in MongoDB; the API aggregates them live from `doctors`.
const specialties = [
  {
    slug: "medicine",
    name: "Medicine",
    description:
      "Diagnosis and treatment for fevers, infections, diabetes and other internal health concerns.",
    icon: "pill-bottle",
    order: 1,
    targetCount: 299,
  },
  {
    slug: "general-practitioner",
    name: "General Practitioner",
    description:
      "Everyday care for common illnesses, health checkups and referrals to the right specialist.",
    icon: "stethoscope",
    order: 2,
    targetCount: 172,
  },
  {
    slug: "gynecologist-obstetrician",
    name: "Gynecologist & Obstetrician",
    description:
      "Women's health, pregnancy care and treatment for reproductive health conditions.",
    icon: "venus",
    order: 3,
    targetCount: 112,
  },
  {
    slug: "cardiologist",
    name: "Cardiologist",
    description:
      "Heart health evaluations, blood pressure and cholesterol care, and cardiac treatment.",
    icon: "heart-pulse",
    order: 4,
    targetCount: 184,
  },
  {
    slug: "pediatrics-neonatologist",
    name: "Pediatrics & Neonatologist",
    description:
      "Dedicated care for newborns, infants and children through every stage of growth.",
    icon: "baby",
    order: 5,
    targetCount: 90,
  },
  {
    slug: "endocrinologist",
    name: "Endocrinologist",
    description:
      "Care for hormonal conditions such as diabetes, thyroid disorders and metabolic health.",
    icon: "syringe",
    order: 6,
    targetCount: 68,
  },
  {
    slug: "surgery",
    name: "Surgery",
    description:
      "Consultations for surgical conditions and planned procedures, from minor to complex care.",
    icon: "slice",
    order: 7,
    targetCount: 66,
  },
  {
    slug: "dentist",
    name: "Dentist",
    description:
      "Dental checkups, oral hygiene, fillings and treatment for teeth and gum problems.",
    icon: "toothbrush",
    order: 8,
    targetCount: 63,
  },
  {
    slug: "orthopedist",
    name: "Orthopedist",
    description:
      "Bone, joint and muscle care for injuries, arthritis and mobility concerns.",
    icon: "bone",
    order: 9,
    targetCount: 50,
  },
  {
    slug: "neurologist",
    name: "Neurologist",
    description:
      "Diagnosis and care for headaches, seizures, stroke and other nervous system conditions.",
    icon: "brain",
    order: 10,
    targetCount: 30,
  },
  {
    slug: "nephrologist",
    name: "Nephrologist",
    description:
      "Kidney health assessments and treatment for chronic kidney disease and related conditions.",
    icon: "droplets",
    order: 11,
    targetCount: 29,
  },
  {
    slug: "ent",
    name: "ENT",
    description:
      "Ear, nose and throat care for sinus problems, hearing loss, tonsils and voice concerns.",
    icon: "ear",
    order: 12,
    targetCount: 28,
  },
];

// The four most-searched doctors featured on the homepage.
const topDoctors = [
  {
    slug: "prof-n-a-m-momenuzzaman",
    name: "Prof. Dr. N. A. M. Momenuzzaman",
    qualifications: "MBBS, MD (Cardiology)",
    specialtySlug: "cardiologist",
    workplace: "United Hospital Ltd.",
    workingArea: "Dhaka, Gulshan-2",
    image: "/doctors/momenuzzaman.png",
    searchCount: 5240,
    experienceYears: 32,
    consultationFee: 1500,
    bio: "Prof. Dr. N. A. M. Momenuzzaman is a senior cardiologist with more than three decades of experience in diagnosing and treating heart disease. He is known for a careful, thorough approach to complex cardiac cases and long-term heart health.",
  },
  {
    slug: "dr-s-m-abdul-khayer-miah",
    name: "Dr. S. M. Abdul Khayer Miah",
    qualifications: "MBBS, Fellow FWHO (PHC)",
    specialtySlug: "general-practitioner",
    workplace: "Rainbow Diagnostic Center, Rajangondha Tower",
    workingArea: "Dhaka, Kachukhet",
    image: "/doctors/khayer-miah.png",
    searchCount: 4780,
    experienceYears: 24,
    consultationFee: 800,
    bio: "Dr. S. M. Abdul Khayer Miah is an experienced general practitioner who offers accessible, whole-person care for everyday health concerns. He focuses on early diagnosis, preventive advice and connecting patients with the right specialist when needed.",
  },
  {
    slug: "professor-dr-kohinoor-akhter-banu",
    name: "Professor Dr. Kohinoor Akhter Banu",
    qualifications: "MBBS, DGO",
    specialtySlug: "gynecologist-obstetrician",
    workplace: "Lab Aid Diagnostic Center",
    workingArea: "Mymensingh, Charpara",
    image: "/doctors/kohinoor-akther-banu.png",
    searchCount: 4320,
    experienceYears: 28,
    consultationFee: 1000,
    bio: "Professor Dr. Kohinoor Akhter Banu is a respected gynecologist and obstetrician with nearly three decades of experience in women's health. She provides compassionate care across pregnancy, childbirth and reproductive health concerns.",
  },
  {
    slug: "dr-mahboba-akther",
    name: "Dr. Mahboba Akther",
    qualifications: "MD, FCPS",
    specialtySlug: "pediatrics-neonatologist",
    workplace: "Unity Aid Hospital, Doctors Point",
    workingArea: "Dhaka, Dakhin Banasree",
    image: "/doctors/mahboba-akther.png",
    searchCount: 3980,
    experienceYears: 20,
    consultationFee: 900,
    bio: "Dr. Mahboba Akther is a paediatrician and neonatologist dedicated to the health of newborns, infants and children. Her practice covers routine growth monitoring, vaccinations, newborn care and the management of childhood illnesses.",
  },
];

const qualificationsBySpecialty = {
  medicine: [
    "MBBS, FCPS (Medicine)",
    "MBBS, MD (Internal Medicine)",
    "MBBS, FCPS (Medicine), MACP",
    "MBBS, MD (Medicine)",
  ],
  "general-practitioner": ["MBBS, PGT (General Practice)", "MBBS, DFM", "MBBS, CMU (PHC)", "MBBS"],
  "gynecologist-obstetrician": [
    "MBBS, FCPS (Gynae & Obs)",
    "MBBS, DGO",
    "MBBS, MS (Gynae & Obs)",
    "MBBS, MCPS (Gynae & Obs)",
  ],
  cardiologist: ["MBBS, MD (Cardiology)", "MBBS, FCPS (Cardiology)", "MBBS, D-Card", "MBBS, MD (Cardiology), FESC"],
  "pediatrics-neonatologist": [
    "MBBS, FCPS (Paediatrics)",
    "MBBS, DCH",
    "MBBS, MD (Paediatrics)",
    "MBBS, FCPS (Paediatrics), Fellowship in Neonatology",
  ],
  endocrinologist: [
    "MBBS, MD (Endocrinology)",
    "MBBS, FCPS (Endocrinology)",
    "MBBS, MD (Medicine), Fellowship in Endocrinology",
  ],
  surgery: [
    "MBBS, FCPS (Surgery)",
    "MBBS, MS (General Surgery)",
    "MBBS, FCPS (Surgery), FACS",
    "MBBS, MS (Paediatric Surgery)",
  ],
  dentist: [
    "BDS, FCPS (Orthodontics)",
    "BDS, MS (Prosthodontics)",
    "BDS, PGT (Oral Surgery)",
    "BDS, MPH",
  ],
  orthopedist: [
    "MBBS, MS (Orthopaedics)",
    "MBBS, FCPS (Orthopaedic Surgery)",
    "MBBS, D-Ortho",
    "MBBS, MS (Orthopaedics), Fellowship in Joint Replacement",
  ],
  neurologist: ["MBBS, MD (Neurology)", "MBBS, FCPS (Neurology)", "MBBS, MD (Neurology), Fellowship in Stroke Medicine"],
  nephrologist: ["MBBS, MD (Nephrology)", "MBBS, FCPS (Nephrology)", "MBBS, MD (Nephrology), Fellowship in Dialysis"],
  ent: ["MBBS, MS (ENT)", "MBBS, FCPS (ENT)", "MBBS, DLO", "MBBS, MS (ENT), Fellowship in Rhinology"],
};

const focusBySpecialty = {
  medicine: "fevers, infections, diabetes and long-term internal conditions",
  "general-practitioner": "everyday illnesses, preventive checkups and specialist referrals",
  "gynecologist-obstetrician": "women's health, antenatal care and safe childbirth",
  cardiologist: "heart disease, blood pressure and cholesterol management",
  "pediatrics-neonatologist": "newborn care, childhood growth and vaccination",
  endocrinologist: "diabetes, thyroid disorders and hormonal health",
  surgery: "surgical consultations and post-operative care",
  dentist: "tooth decay, gum disease and preventive dental care",
  orthopedist: "bone and joint injuries, arthritis and rehabilitation",
  neurologist: "headaches, stroke, epilepsy and other neurological conditions",
  nephrologist: "kidney disease, dialysis and fluid balance",
  ent: "sinusitis, hearing problems, tonsils and voice disorders",
};

// Generic practice locations; `extraPlaces` adds specialty-specific ones.
const generalPlaces = [
  ["Dhaka Medical College Hospital", "Dhaka, Shahbagh"],
  ["Square Hospital", "Dhaka, Panthapath"],
  ["Evercare Hospital Dhaka", "Dhaka, Bashundhara"],
  ["United Hospital Ltd.", "Dhaka, Gulshan-2"],
  ["Labaid Specialized Hospital", "Dhaka, Dhanmondi"],
  ["Ibn Sina Diagnostic Center", "Dhaka, Dhanmondi"],
  ["Popular Diagnostic Center", "Dhaka, Dhanmondi"],
  ["Bangabandhu Sheikh Mujib Medical University", "Dhaka, Shahbagh"],
  ["Holy Family Red Crescent Medical College Hospital", "Dhaka, Eskaton"],
  ["Kurmitola General Hospital", "Dhaka, Cantonment"],
  ["Chattogram Medical College Hospital", "Chattogram, Panchlaish"],
  ["Parkview Hospital", "Chattogram, Khulshi"],
  ["Evercare Hospital Chattogram", "Chattogram, Anwara"],
  ["Rajshahi Medical College Hospital", "Rajshahi, Shaheb Bazar"],
  ["Islami Bank Medical College Hospital", "Rajshahi, Rajshahi"],
  ["Khulna Medical College Hospital", "Khulna, Sonadanga"],
  ["Sylhet MAG Osmani Medical College Hospital", "Sylhet, Zindabazar"],
  ["Mount Adora Hospital", "Sylhet, Akhalia"],
  ["Mymensingh Medical College Hospital", "Mymensingh, Charpara"],
  ["Sher-e-Bangla Medical College Hospital", "Barishal, Nathullabad"],
  ["Rangpur Medical College Hospital", "Rangpur, Dhap"],
  ["Cumilla Medical College Hospital", "Cumilla, Kandirpar"],
];

const extraPlaces = {
  medicine: [
    ["Dhaka Medical College Hospital", "Dhaka, Shahbagh"],
    ["Bangabandhu Sheikh Mujib Medical University", "Dhaka, Shahbagh"],
  ],
  "general-practitioner": [
    ["Rainbow Diagnostic Center, Rajangondha Tower", "Dhaka, Kachukhet"],
    ["HealthHelp Partner Clinic", "Dhaka, Mohammadpur"],
    ["Upazila Health Complex, Savar", "Dhaka, Savar"],
  ],
  "gynecologist-obstetrician": [
    ["Labaid Diagnostic Center", "Mymensingh, Charpara"],
    ["Dhaka Medical College Hospital", "Dhaka, Shahbagh"],
    ["Mother and Child Health Training Institute", "Dhaka, Azimpur"],
  ],
  cardiologist: [
    ["National Institute of Cardiovascular Diseases", "Dhaka, Sher-e-Bangla Nagar"],
    ["Labaid Cardiac Hospital", "Dhaka, Dhanmondi"],
  ],
  "pediatrics-neonatologist": [
    ["Unity Aid Hospital, Doctors Point", "Dhaka, Dakhin Banasree"],
    ["Bangladesh Institute of Child Health", "Dhaka, Mirpur"],
    ["Dhaka Shishu Hospital", "Dhaka, Sher-e-Bangla Nagar"],
  ],
  surgeon: [],
  dentist: [
    ["Dhaka Dental College Hospital", "Dhaka, Mirpur"],
    ["City Dental Care", "Dhaka, Dhanmondi"],
    ["Smile Dental Studio", "Dhaka, Uttara"],
  ],
  orthopedist: [
    ["National Institute of Traumatology and Orthopaedic Rehabilitation", "Dhaka, Sher-e-Bangla Nagar"],
    ["Pongu Hospital", "Dhaka, Mohammadpur"],
  ],
  neurologist: [
    ["National Institute of Neurosciences and Hospital", "Dhaka, Agargaon"],
    ["Bangladesh Specialized Hospital", "Dhaka, Panthapath"],
  ],
  nephrologist: [
    ["National Institute of Kidney Diseases and Urology", "Dhaka, Sher-e-Bangla Nagar"],
    ["Kidney Foundation Hospital", "Dhaka, Dhanmondi"],
  ],
  ent: [
    ["National Institute of ENT", "Dhaka, Tehjgaon"],
    ["Central Hospital", "Dhaka, Green Road"],
  ],
};

// Keep `surgery` keyed like the specialty slug for `extraPlaces` fallback.
extraPlaces.surgery = [];

const maleFirstNames = [
  "Abdul", "Rafiqul", "Shahidul", "Kamrul", "Tanvir", "Sajid", "Imran", "Mahmudul",
  "Ferdous", "Rashed", "Mizanur", "Anwar", "Jahangir", "Nazmul", "Arif", "Sabbir",
  "Rezaul", "Moinul", "Tariqul", "Ashiqur", "Golam", "Habibur", "Lutfar", "Mamunur",
  "Nazrul", "Obaidul", "Parvez", "Ruhul", "Saiful", "Shafiqul", "Sohel", "Taohidul",
  "Zahidul", "Monirul", "Ashraful", "Delwar",
];

const femaleFirstNames = [
  "Ayesha", "Fatema", "Khadija", "Nusrat", "Sabrina", "Tahmina", "Rokeya", "Shamima",
  "Rehana", "Parvin", "Ruma", "Sultana", "Jannatul", "Mahmuda", "Rumana", "Sharmin",
  "Naznin", "Farhana", "Dilara", "Laila", "Marufa", "Nargis", "Rashida", "Salma",
  "Shirin", "Taslima", "Jesmin", "Afsana", "Moushumi", "Sadia", "Sumaiya", "Tania",
  "Shahana", "Nazma", "Roksana", "Habiba",
];

const maleLastNames = [
  "Islam", "Rahman", "Hossain", "Ahmed", "Chowdhury", "Khan", "Sarker", "Mia",
  "Uddin", "Karim", "Haque", "Alam", "Talukder", "Bhuiyan", "Mollah", "Sikder",
  "Roy", "Das", "Barua", "Dutta", "Ghosh", "Sen", "Mandal", "Biswas",
  "Sheikh", "Howlader", "Kabir", "Siddique", "Mondal", "Pramanik", "Hasan", "Mahmud",
  "Zaman", "Khundaker", "Mridha", "Bakshi",
];

const femaleLastNames = [
  "Islam", "Rahman", "Hossain", "Ahmed", "Akter", "Begum", "Chowdhury", "Khan",
  "Sultana", "Jahan", "Khatun", "Nahar", "Yasmin", "Ara", "Banu", "Parveen",
  "Talukder", "Bhuiyan", "Sikder", "Roy", "Das", "Barua", "Dutta", "Ghosh",
  "Sen", "Mandal", "Biswas", "Sheikh", "Howlader", "Mondal", "Pramanik", "Hasan",
  "Mahmud", "Zaman", "Sarkar", "Mukta",
];

const sequences = { male: 0, female: 0 };

function nextPersonName(gender) {
  const firsts = gender === "female" ? femaleFirstNames : maleFirstNames;
  const lasts = gender === "female" ? femaleLastNames : maleLastNames;
  const seq = sequences[gender]++;
  const first = firsts[seq % firsts.length];
  const last = lasts[Math.floor(seq / firsts.length) % lasts.length];
  const cycle = Math.floor(seq / (firsts.length * lasts.length));
  const middle = cycle > 0 ? ` ${String.fromCharCode(65 + (cycle - 1))}.` : "";
  return `${first}${middle} ${last}`;
}

function buildGeneratedDoctors() {
  const generated = [];
  const topCountBySlug = new Map();
  for (const doctor of topDoctors) {
    topCountBySlug.set(doctor.specialtySlug, (topCountBySlug.get(doctor.specialtySlug) ?? 0) + 1);
  }

  specialties.forEach((specialty, specialtyIndex) => {
    const topCount = topCountBySlug.get(specialty.slug) ?? 0;
    const remaining = specialty.targetCount - topCount;
    if (remaining < 0) {
      throw new Error(`targetCount for ${specialty.slug} is smaller than its top doctors.`);
    }

    const quals = qualificationsBySpecialty[specialty.slug];
    const extra = extraPlaces[specialty.slug] ?? [];

    for (let i = 0; i < remaining; i++) {
      const female = specialty.slug === "gynecologist-obstetrician" || (i + specialtyIndex) % 2 === 0;
      const gender = female ? "female" : "male";
      const personName = nextPersonName(gender);
      const title = i % 11 === 0 ? "Prof. Dr." : i % 7 === 0 ? "Assoc. Prof. Dr." : "Dr.";
      const name = `${title} ${personName}`;

      let place;
      if (extra.length > 0 && i % 3 === 0) {
        place = extra[Math.floor(i / 3) % extra.length];
      } else {
        place = generalPlaces[(i + specialtyIndex * 5) % generalPlaces.length];
      }
      const [workplace, workingArea] = place;

      const experienceYears = 5 + ((i * 7 + specialtyIndex * 3) % 27);
      const consultationFee = [500, 600, 700, 800, 1000, 1200, 1500][(i + specialtyIndex) % 7];
      const searchCount = 12 + ((i * 37 + specialtyIndex * 53) % 268);
      const bio = `${name} is an approved ${specialty.name} with ${experienceYears} years of clinical experience. Based at ${workplace} in ${workingArea}, the doctor focuses on ${focusBySpecialty[specialty.slug]}.`;

      generated.push({
        slug: `${specialty.slug}-${String(i + 1).padStart(3, "0")}`,
        name,
        qualifications: quals[i % quals.length],
        specialtySlug: specialty.slug,
        workplace,
        workingArea,
        image: null,
        searchCount,
        experienceYears,
        consultationFee,
        bio,
        verificationStatus: "approved",
        isSuspended: false,
        isSeed: true,
      });
    }
  });

  return generated;
}

async function seed() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();

  try {
    const db = client.db(dbName);
    const specialtiesCollection = db.collection("specialties");
    const doctorsCollection = db.collection("doctors");
    const now = new Date();

    await Promise.all([
      specialtiesCollection.createIndex({ slug: 1 }, { unique: true, name: "slug_unique" }),
      specialtiesCollection.createIndex({ order: 1 }, { name: "display_order" }),
      doctorsCollection.createIndex({ slug: 1 }, { unique: true, name: "slug_unique" }),
      doctorsCollection.createIndex(
        { verificationStatus: 1, isSuspended: 1, searchCount: -1 },
        { name: "top_searched" },
      ),
      doctorsCollection.createIndex(
        { verificationStatus: 1, isSuspended: 1, specialtySlug: 1, searchCount: -1 },
        { name: "by_specialty" },
      ),
    ]);

    const specialtyOps = specialties.map((specialty) => ({
      updateOne: {
        filter: { slug: specialty.slug },
        update: {
          $set: {
            slug: specialty.slug,
            name: specialty.name,
            description: specialty.description,
            icon: specialty.icon,
            order: specialty.order,
            isSeed: true,
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        upsert: true,
      },
    }));
    await specialtiesCollection.bulkWrite(specialtyOps, { ordered: false });

    const specialtySlugs = specialties.map((specialty) => specialty.slug);
    await specialtiesCollection.deleteMany({ isSeed: true, slug: { $nin: specialtySlugs } });

    const generatedDoctors = buildGeneratedDoctors();
    const seededDoctors = [
      ...topDoctors.map((doctor) => ({
        ...doctor,
        verificationStatus: "approved",
        isSuspended: false,
        isSeed: true,
      })),
      ...generatedDoctors,
    ];

    const chunkSize = 250;
    for (let start = 0; start < seededDoctors.length; start += chunkSize) {
      const chunk = seededDoctors.slice(start, start + chunkSize);
      const ops = chunk.map((doctor) => ({
        updateOne: {
          filter: { slug: doctor.slug },
          update: { $set: { ...doctor, updatedAt: now }, $setOnInsert: { createdAt: now } },
          upsert: true,
        },
      }));
      await doctorsCollection.bulkWrite(ops, { ordered: false });
    }

    const doctorSlugs = seededDoctors.map((doctor) => doctor.slug);
    const { deletedCount } = await doctorsCollection.deleteMany({
      isSeed: true,
      slug: { $nin: doctorSlugs },
    });

    const counts = await doctorsCollection
      .aggregate([
        { $match: { verificationStatus: "approved", isSuspended: { $ne: true } } },
        { $group: { _id: "$specialtySlug", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray();

    console.log(`Seeded ${specialtySlugs.length} specialties and ${seededDoctors.length} doctors into "${dbName}".`);
    if (deletedCount > 0) console.log(`Removed ${deletedCount} stale seeded doctors.`);
    console.log(
      "Approved doctor counts:",
      counts.map(({ _id, count }) => `${_id}=${count}`).join(", "),
    );
  } finally {
    await client.close();
  }
}

seed().catch((error) => {
  console.error("Catalog seed failed:", error);
  process.exit(1);
});
