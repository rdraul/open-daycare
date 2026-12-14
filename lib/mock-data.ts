export type PostType =
  | "meal"
  | "nap"
  | "activity"
  | "achievement"
  | "photo"
  | "announcement";

export type PostAuthor =
  | { kind: "child"; name: string; initials: string }
  | { kind: "announcement" };

export type PostAudience =
  | { kind: "childFamily"; childName: string }
  | { kind: "room" };

export interface FeedPostPhoto {
  id: string;
  path: string;
  url?: string; // signed URL minted at read time (private bucket)
  alt: string;
}

export interface FeedPost {
  id: string;
  authorId?: string;
  roomId?: string | null;
  childIds?: string[];
  type: PostType;
  author: PostAuthor;
  publishedTime: string;
  audience: PostAudience;
  body: string;
  likes: number;
  comments: number;
  photo?: { alt: string; url?: string };
  photos?: FeedPostPhoto[];
  reactedByMe?: boolean;
}

export interface StaffUser {
  name: string;
  role: string;
  initials: string;
}

export type ParentStatus = "activa" | "pendiente";

export type AllergyType = "peanut" | "lactose" | "gluten";

const AVATAR_COLORS: Array<{ bg: string; text: string }> = [
  { bg: "#A9D9E8", text: "#1F7A93" },
  { bg: "#F4B8CC", text: "#C44A7A" },
  { bg: "#B9DEC4", text: "#3E8B62" },
  { bg: "#F4DC8E", text: "#9A7B1E" },
  { bg: "#C9B6E8", text: "#7B5FC0" },
];

export function generateKidId(fullName: string): string {
  return fullName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateAgeFromDMY(dmy: string): number {
  // dmy: dd/mm/yyyy
  const parts = dmy.split("/");
  if (parts.length !== 3) return 0;
  const [dd, mm, yyyy] = parts.map((p) => parseInt(p, 10));
  if (!dd || !mm || !yyyy) return 0;
  const birth = new Date(yyyy, mm - 1, dd);
  if (isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age < 0 ? 0 : age;
}

export function formatBirthDateDisplay(dmy: string): string {
  // dd/mm/yyyy -> "dd mon yyyy" (Spanish short)
  const parts = dmy.split("/");
  if (parts.length !== 3) return dmy;
  const [dd, mm, yyyy] = parts;
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const mi = parseInt(mm, 10) - 1;
  if (mi < 0 || mi > 11) return dmy;
  return `${parseInt(dd, 10)} ${months[mi]} ${yyyy}`;
}

export function parseAllergyText(text: string): AllergyType[] {
  if (!text.trim()) return [];
  const lower = text.toLowerCase();
  const result: AllergyType[] = [];
  if (lower.includes("man") || lower.includes("peanut")) result.push("peanut");
  if (lower.includes("lactos")) result.push("lactose");
  if (lower.includes("gluten")) result.push("gluten");
  // dedupe
  return Array.from(new Set(result));
}

export function getAllergyBadge(allergies: AllergyType[]): { label: string; bg: string; text: string } | null {
  if (allergies.length === 0) return null;
  const a = allergies[0];
  if (a === "peanut" || a === "lactose") return { label: a === "peanut" ? "MANÍ" : "LACTOSA", bg: "#FBD8CC", text: "#D9684A" };
  if (a === "gluten") return { label: "GLUTEN", bg: "#F9D2DE", text: "#C56486" };
  return null;
}

export function randomAvatarColor(): { bg: string; text: string } {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export type NewPostType = "meal" | "nap" | "activity" | "achievement" | "mood" | "photo" | "announcement";

export const NEW_POST_TYPE_LABEL: Record<NewPostType, string> = {
  meal: "Comida",
  nap: "Siesta",
  activity: "Actividad",
  achievement: "Logro",
  mood: "Ánimo",
  photo: "Foto",
  announcement: "Anuncio",
};

export const NEW_POST_TYPE_COLORS: Record<NewPostType, { bg: string; text: string }> = {
  meal: { bg: "#9A7B1E", text: "#fff" },
  nap: { bg: "#E7DCF6", text: "#7B5FC0" },
  activity: { bg: "#2E89A6", text: "#fff" },
  achievement: { bg: "#CFEBD8", text: "#3E9B6C" },
  mood: { bg: "#F9D2DE", text: "#C56486" },
  photo: { bg: "#FBD8CC", text: "#D9684A" },
  announcement: { bg: "#CCD8F4", text: "#4E72C8" },
};

export interface Parent {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: ParentStatus;
  // Set only for pending-invitation entries (enables the resend action).
  invitationId?: string;
}

export interface Child {
  id: string;
  name: string;
  initials: string;
  age: number;
  parentsLinked: number | null;
  badgeLabel?: string;
  badgeBg?: string;
  badgeText?: string;
  avatarBg: string;
  avatarText: string;
  room?: string;
  birthdate?: string;
  medicalNotes?: string;
  photoConsent?: boolean;
}

export interface DailySummaryView {
  dateLabel: string;
  mealsCount: number;
  sleepMinutes: number;
  activitiesCount: number;
  mood: string | null;
  highlight: string | null;
}

export interface ChildProfileData {
  child: Child;
  birthdate: string;
  room: string;
  entryDate: string;
  allergiesTitle: string;
  allergiesBody: string;
  parents: Parent[];
  dailySummary?: DailySummaryView | null;
}

export interface NinosPageData {
  roomLabel: string;
  childrenCount: number;
  children: Child[];
}

export interface FeedPageData {
  roomName: string;
  roomShortName: string;
  childrenCount: number;
  dateLabel: string;
  currentUser: StaffUser;
  posts: FeedPost[];
}

export const feedPageData: FeedPageData = {
  roomName: "Sala Soles",
  roomShortName: "Soles",
  childrenCount: 12,
  dateLabel: "martes 17 jun",
  currentUser: {
    name: "Caro Giménez",
    role: "Maestra",
    initials: "C",
  },
  posts: [
    {
      id: "post-achievement",
      type: "achievement",
      author: { kind: "child", name: "Mateo", initials: "M" },
      publishedTime: "14:20",
      audience: { kind: "childFamily", childName: "Mateo" },
      body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
      likes: 3,
      comments: 1,
    },
    {
      id: "post-activity",
      type: "activity",
      author: { kind: "child", name: "Mateo", initials: "M" },
      publishedTime: "09:40",
      audience: { kind: "childFamily", childName: "Mateo" },
      body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
      likes: 5,
      comments: 2,
      photo: { alt: "Foto · pintando con témperas" },
    },
    {
      id: "post-announcement",
      type: "announcement",
      author: { kind: "announcement" },
      publishedTime: "07:50",
      audience: { kind: "room" },
      body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
      likes: 8,
      comments: 0,
    },
  ],
};

export const ninosPageData: NinosPageData = {
  roomLabel: "SALA SOLES",
  childrenCount: 8,
  children: [
    {
      id: "mateo-fernandez",
      name: "Mateo Fernández",
      initials: "M",
      age: 3,
      parentsLinked: 2,
      badgeLabel: "MANÍ",
      badgeBg: "#FBD8CC",
      badgeText: "#D9684A",
      avatarBg: "#A9D9E8",
      avatarText: "#1F7A93",
    },
    {
      id: "sofia-mendez",
      name: "Sofía Méndez",
      initials: "S",
      age: 2,
      parentsLinked: 1,
      avatarBg: "#F4B8CC",
      avatarText: "#C44A7A",
    },
    {
      id: "benjamin-ruiz",
      name: "Benjamín Ruiz",
      initials: "B",
      age: 3,
      parentsLinked: 2,
      avatarBg: "#B9DEC4",
      avatarText: "#3E8B62",
    },
    {
      id: "valentina-soto",
      name: "Valentina Soto",
      initials: "V",
      age: 2,
      parentsLinked: null,
      badgeLabel: "VINCULAR",
      badgeBg: "#F9D2DE",
      badgeText: "#C56486",
      avatarBg: "#F4DC8E",
      avatarText: "#9A7B1E",
    },
    {
      id: "tomas-diaz",
      name: "Tomás Díaz",
      initials: "T",
      age: 3,
      parentsLinked: 1,
      badgeLabel: "LACTOSA",
      badgeBg: "#FBD8CC",
      badgeText: "#D9684A",
      avatarBg: "#C9B6E8",
      avatarText: "#7B5FC0",
    },
    {
      id: "emma-castro",
      name: "Emma Castro",
      initials: "E",
      age: 2,
      parentsLinked: 1,
      avatarBg: "#F4B8CC",
      avatarText: "#C44A7A",
    },
    {
      id: "lucas-romero",
      name: "Lucas Romero",
      initials: "L",
      age: 3,
      parentsLinked: 1,
      avatarBg: "#A9D9E8",
      avatarText: "#1F7A93",
    },
    {
      id: "olivia-vega",
      name: "Olivia Vega",
      initials: "O",
      age: 2,
      parentsLinked: 1,
      avatarBg: "#B9DEC4",
      avatarText: "#3E8B62",
    },
  ],
};

export const childProfileData: ChildProfileData = {
  child: {
    id: "mateo-fernandez",
    name: "Mateo Fernández",
    initials: "M",
    age: 3,
    parentsLinked: 2,
    avatarBg: "#A9D9E8",
    avatarText: "#1F7A93",
  },
  birthdate: "12 mar 2022",
  room: "Sala Soles",
  entryDate: "feb 2025",
  allergiesTitle: "Alergias y notas",
  allergiesBody:
    "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
  parents: [
    {
      id: "lucia-fernandez",
      name: "Lucía Fernández",
      initials: "L",
      role: "Mamá",
      status: "activa",
    },
    {
      id: "diego-fernandez",
      name: "Diego Fernández",
      initials: "D",
      role: "Papá",
      status: "pendiente",
    },
  ],
};
