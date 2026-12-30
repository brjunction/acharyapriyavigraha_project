import { redirect } from "next/navigation";
import { getUser, can } from "@/lib/auth";
import { UsersAdmin } from "@/components/admin/sections";
/** Only for the owner and admins. */
export default async function Page() { if (!can(await getUser(), "admin")) redirect("/admin"); return <UsersAdmin />; }
