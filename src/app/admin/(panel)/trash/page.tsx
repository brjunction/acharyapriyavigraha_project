import { redirect } from "next/navigation";
import { getUser, can } from "@/lib/auth";
import { TrashPanel } from "@/components/admin/trash";
export default async function Page() { if (!can(await getUser(), "editor")) redirect("/admin"); return <TrashPanel />; }
