export type PostType = "achievement" | "activity" | "announcement";

export type PostAuthor =
  | { kind: "child"; name: string; initials: string }
  | { kind: "announcement" };

export type PostAudience =
  | { kind: "childFamily"; childName: string }
  | { kind: "room" };

export interface FeedPost {
  id: string;
  type: PostType;
  author: PostAuthor;
  publishedTime: string;
  audience: PostAudience;
  body: string;
  likes: number;
  comments: number;
  photo?: { alt: string };
}

export interface StaffUser {
  name: string;
  role: string;
  initials: string;
}

export type ParentStatus = "activa" | "pendiente";

export interface Parent {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: ParentStatus;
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
}

export interface ChildProfileData {
  child: Child;
  birthdate: string;
  room: string;
  entryDate: string;
  allergiesTitle: string;
  allergiesBody: string;
  parents: Parent[];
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
