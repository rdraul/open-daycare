// Input contract shared by the add-child modal (client) and the
// createChild server action. birthDate is ISO yyyy-mm-dd (DB date).
export interface NewChildInput {
  fullName: string;
  birthDate: string;
  roomId: string;
  allergyTags: string[];
  medicalNotes: string | null;
}
