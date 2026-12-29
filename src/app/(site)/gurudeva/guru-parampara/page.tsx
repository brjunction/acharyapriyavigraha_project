import Link from "next/link";
import { cmsOverride } from "@/lib/cms/render";

export const metadata = { title: "Guru Paramparā", description: "The disciplic succession from Lord Kṛṣṇa, through Śrī Caitanya Mahāprabhu, to Śrīla Prabhupāda and his disciple Śrīla Gurudeva." };
export const revalidate = 300;

/** The succession exactly as Śrīla Prabhupāda gives it at the end of the Introduction to Bhagavad-gītā As It Is. */
const LINE = [
  "Kṛṣṇa", "Brahmā", "Nārada", "Vyāsa", "Madhva", "Padmanābha", "Nṛhari", "Mādhava", "Akṣobhya", "Jaya Tīrtha", "Jñānasindhu", "Dayānidhi", "Vidyānidhi", "Rājendra", "Jayadharma", "Puruṣottama", "Brahmaṇya Tīrtha", "Vyāsa Tīrtha", "Lakṣmīpati", "Mādhavendra Purī",
  "Īśvara Purī (Nityānanda, Advaita)", "Lord Caitanya", "Rūpa (Svarūpa, Sanātana)", "Raghunātha, Jīva", "Kṛṣṇadāsa", "Narottama", "Viśvanātha", "(Baladeva) Jagannātha", "Bhaktivinoda", "Gaurakiśora", "Bhaktisiddhānta Sarasvatī", "A.C. Bhaktivedanta Swami Prabhupāda",
];
const HREF: Record<string, string> = { "A.C. Bhaktivedanta Swami Prabhupāda": "/gurudeva/srila-prabhupada" };

export default async function Page() {
  const cms = await cmsOverride("/gurudeva/guru-parampara"); if (cms) return cms;
  return (
    <div className="bg-white">
      <div className="border-b border-[#efe4cf] bg-[#fbf7ef]"><div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">Guru Paramparā</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">The disciplic succession from Lord Kṛṣṇa to Śrīla Prabhupāda, as he gives it in the Introduction to <em>Bhagavad-gītā As It Is</em>.</p>
      </div></div>
      <main className="mx-auto max-w-[820px] px-4 pb-20 pt-10 sm:px-6">
        <ol className="sm:columns-2 sm:gap-10">
          {LINE.map((name, i) => (
            <li key={name} className="flex break-inside-avoid items-baseline gap-4 border-b border-line py-2.5 text-[15px] leading-snug text-ink">
              <span className="w-7 shrink-0 text-right text-[12px] tabular-nums text-saffron">{i + 1}</span>
              {HREF[name] ? <Link href={HREF[name]} className="text-saffron underline underline-offset-4">{name}</Link> : name}
            </li>))}
        </ol>
        <Link href="/gurudeva/who-is-srila-gurudeva" className="mt-8 block rounded-2xl border border-[#eadcc0] bg-[#fbf7ef] px-6 py-5 transition hover:border-[#d9b98a]">
          <span className="block text-[17px] font-semibold leading-snug text-saffron">Śrī Śrīmad Gour Govinda Swāmī Gurudeva</span>
          <span className="block text-[13px] text-ink-2">Disciple of Śrīla Prabhupāda</span>
        </Link>
      </main>
    </div>
  );
}
