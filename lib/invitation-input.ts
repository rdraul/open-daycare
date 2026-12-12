// Shared input contract between the link-parent modal (client) and the
// invitation server actions. relationship uses the DB enum values.
export type RelationshipType = "father" | "mother" | "guardian";

export interface NewInvitationInput {
  fullName: string;
  email: string;
  relationship: RelationshipType;
}

export const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  father: "Papá",
  mother: "Mamá",
  guardian: "Tutor/a",
};
