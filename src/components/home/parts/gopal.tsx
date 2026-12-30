/* Home page: Śrī Gopāl Jiu, his beloved Deity. His photograph as it is, whole and with its own background; nothing is cut and nothing lies over Him.
   Words and facts: "Gopal Jiu, the Beloved Deity of Srila Gour Govinda Swami", as on His own page. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FOCUS, Go, SERIF, Title, W } from "./ui";
import s from "./parts.module.css";

const PAGE = "/gurudeva/radha-gopal-jiu";
const STORY: [string, string, string][] = [
  ["#journey", "He came from Vṛndāvana", "On foot, in a Vaiṣṇava’s cloth bag, more than 250 years ago"],
  ["#family", "He lived with the Giri family", "In a temple of mud walls in Gaḍeigiri, with kīrtana"],
  ["#life", "He was Śrīla Gurudeva’s life", "As a boy he picked flowers for Him and made His garlands"],
  ["#night", "He spoke in dreams", "And so came into the care of Śrīla Gurudeva"],
  ["#darsana", "His darśana", "Photographs of Śrī Gopāl Jiu, to see large"],
];

export function GopalHome() {
  return (
    <section aria-labelledby="gopal-title" className={s.grove}>
      <div className={`${W} grid items-center gap-x-12 gap-y-9 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,392px)_minmax(0,1fr)]`}>
        <div className="reveal">
          <p className="text-[14px] font-medium text-[#a8430a] sm:text-[15px]">His beloved Deity</p>
          <Title className="mt-1.5"><span id="gopal-title">Śrī Gopāl Jiu</span></Title>
          <blockquote className="mt-5 max-w-[430px]">
            <p className="text-pretty text-[20px] leading-[1.48] text-[#2a1c12] sm:text-[23px]" style={SERIF}>“From my boyhood this deity has occupied my heart. Everywhere I look I am seeing Him.”</p>
            <footer className="mt-3 text-[13px] leading-relaxed text-[#6b5a4c]">Śrīla Gurudeva, Gaḍeigiri, 18 March 1991</footer>
          </blockquote>
          <div className="mt-8 hidden lg:flex"><Go href={PAGE} look="saffron">His darśana and story</Go></div>
        </div>
        <Link href={PAGE} aria-label="Śrī Gopāl Jiu: His darśana and story" className={`reveal ${s.darsana} ${FOCUS}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gallery/large/218.webp" width={987} height={1172} alt="Śrī Gopāl Jiu, standing among marigolds" loading="lazy" />
        </Link>
        <ol className={`reveal ${s.ways}`}>
          {STORY.map(([h, t, d]) => <li key={h}><Link href={PAGE + h} className={`group block ${FOCUS}`}><b className="inline-flex items-center gap-1.5 text-[15.5px] font-semibold tracking-[-0.01em] text-[#1f1712] transition group-hover:text-[#853500] sm:text-[16.5px]">{t}<ArrowRight size={14} className="text-[#c2621d] transition group-hover:translate-x-0.5" /></b><span className="mt-0.5 block text-[13.5px] leading-[1.5] text-[#6b5a4c]">{d}</span></Link></li>)}
        </ol>
        <div className="flex lg:hidden"><Go href={PAGE} look="saffron">His darśana and story</Go></div>
      </div>
    </section>
  );
}
