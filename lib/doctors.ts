// Client-safe doctor shapes shared by the API routes, home page sections and profile page.

export type TopDoctor = {
  id: string;
  name: string;
  qualifications: string;
  specialtySlug: string;
  specialtyName: string;
  workplace: string;
  workingArea: string;
  image: string | null;
  searchCount: number;
};

export type DoctorDetail = TopDoctor & {
  specialtyIcon: string;
  bio: string;
  experienceYears: number;
  consultationFee: number;
};
