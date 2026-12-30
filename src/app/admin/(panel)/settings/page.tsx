import { redirect } from "next/navigation";
import { getUser, can } from "@/lib/auth";
import { SettingsAdmin } from "@/components/admin/site-settings";
/** Only for the owner and admins. */
export default async function Page() { if (!can(await getUser(), "admin")) redirect("/admin"); return <SettingsAdmin />; }
