import { Contact } from "@/components/contact";
export const metadata = { title: "Contact", description: "Write to Taptajīvanam, call or message us on WhatsApp, visit us in Pattamundai or Bhubaneswar, and follow the daily offering." };
import { getDetails } from "@/lib/site-details";
export default async function Page() { return <Contact site={await getDetails()} />; }
