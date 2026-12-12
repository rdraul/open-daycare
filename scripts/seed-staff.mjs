// Seed dev staff user via Supabase Auth Admin API (service role key in .env).
// The public.users profile is created by the on_auth_user_created trigger
// from user_metadata: full_name, role, daycare_id (looked up by daycare name).
// Dev-only credentials mirror specs/database/05-supabase-users-schema.md.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((line) => line.includes("=") && !line.trimStart().startsWith("#"))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const STAFF = {
  email: "caro@opendaycare.com",
  password: "OpenDaycare2026!",
  fullName: "Caro Giménez",
  role: "staff",
  daycareName: "Guarderia Sala Soles",
};

const { data: daycare, error: daycareError } = await supabase
  .from("daycares")
  .select("id, name")
  .eq("name", STAFF.daycareName)
  .single();
if (daycareError) throw daycareError;

const { data: existing } = await supabase.auth.admin.listUsers();
const alreadyThere = existing.users.find((user) => user.email === STAFF.email);
if (alreadyThere) {
  console.log(`Staff already exists: ${alreadyThere.id} (${STAFF.email})`);
  process.exit(0);
}

const { data, error } = await supabase.auth.admin.createUser({
  email: STAFF.email,
  password: STAFF.password,
  email_confirm: true,
  user_metadata: {
    full_name: STAFF.fullName,
    role: STAFF.role,
    daycare_id: daycare.id,
  },
});
if (error) throw error;

console.log(`Created staff: ${data.user.id} (${STAFF.email}) in daycare ${daycare.name} (${daycare.id})`);
