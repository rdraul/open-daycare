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
