/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PrabhupadaWords } from "@/components/gurudeva/prabhupada-words";
import { Seen } from "@/components/gurudeva/seen";
import { Voyage } from "@/components/prabhupada/voyage";
import g from "@/components/gurudeva/who-is.module.css";
import s from "@/components/prabhupada/prabhupada.module.css";

export const metadata = { title: "Śrīla Prabhupāda", description: "His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda, founder-ācārya of ISKCON and the beloved spiritual master of Śrīla Gurudeva: his life, his voyage to America, ISKCON, his books, and what he said about Śrīla Gurudeva." };

type Year = [string, string, string];
const BEFORE: Year[] = [
  ["1896", "Born in Calcutta", "He is born on 1 September, the day after Janmāṣṭamī, and named Abhay Charan De. His father, Gour Mohan De, is a devotee of Kṛṣṇa. At six the boy holds a Ratha-yātrā of his own."],
  ["1922", "He meets his Guru", "At their first meeting Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura asks him to carry the message of Śrī Caitanya Mahāprabhu to the world in English."],
  ["1933", "Initiation", "He is initiated by Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura at Allahabad."],
  ["1935", "“If you ever get money, print books”", "His Guru Mahārāja tells him this at Rādhā-kuṇḍa. It becomes the order of his life."],
  ["1944", "Back to Godhead", "He begins the magazine alone in Calcutta, writing it, editing it and selling it himself."],
  ["1959", "Sannyāsa", "On 17 September, at Mathurā, he accepts sannyāsa from Śrīla Bhakti Prajñāna Keśava Gosvāmī."],
  ["1962", "The Rādhā-Dāmodara temple", "In a small room at Vṛndāvana he translates the Śrīmad-Bhāgavatam. By 1965 the First Canto is printed in three volumes, and he is ready to go."],
];
const WORLD: Year[] = [
  ["1966", "New York", "In a small storefront at 26 Second Avenue he teaches the Bhagavad-gītā, and he leads kīrtana under a tree in Tompkins Square Park. In July he founds the International Society for Krishna Consciousness."],
  ["1967", "San Francisco", "A second temple opens. On 9 July Lord Jagannātha rides through the city in the first Ratha-yātrā of the West."],
  ["1968", "Bhagavad-gītā As It Is", "Macmillan publishes his translation and commentary. In West Virginia the farm community of New Vrindaban begins."],
  ["1969", "London", "On 14 December the Deities of Śrī Śrī Rādhā-Londonīśvara are installed. The Hare Kṛṣṇa mantra, sung by his disciples, is released by Apple Records."],
  ["1970", "The Governing Body Commission", "On 28 July he forms the GBC, so that his disciples learn to care for the Society together. He then returns to India with them."],
  ["1971", "Moscow", "In June he spends five days in the Soviet Union, and plants a seed there too."],
  ["1972", "Śrīdhāma Māyāpur", "The foundation of the Māyāpur temple is laid on 29 February. On 29 May he establishes the Bhaktivedanta Book Trust to publish his books."],
  ["1975", "Vṛndāvana", "On 20 April the temple of Śrī Śrī Kṛṣṇa-Balarāma is opened. At this festival Śrīla Gurudeva accepts sannyāsa."],
  ["1977", "Bhubaneswar, and Vṛndāvana", "On 2 February he lays the foundation stone of the temple that Śrīla Gurudeva will build. On 14 November, at the Kṛṣṇa-Balarāma temple in Vṛndāvana, he leaves this world, aged 81. His samādhi stands there."],
];
const SUMS: [string, string][] = [["70+", "volumes of books"], ["76", "languages they are read in"], ["3,700+", "lectures, talks and walks recorded"], ["6,500+", "letters kept and published"], ["100+", "temples, āśramas and centres"], ["14", "journeys around the world"]];
/** The seven purposes in short, in our words; the full text is linked. */
const SEVEN = ["To give spiritual knowledge to all people, for real unity and peace in the world.", "To make Kṛṣṇa known, as He is revealed in the Bhagavad-gītā and Śrīmad-Bhāgavatam.", "To bring the members closer to one another and to Kṛṣṇa.", "To teach and encourage saṅkīrtana, the chanting of the holy name together.", "To build holy places dedicated to Kṛṣṇa.", "To teach a simpler and more natural way of life.", "To publish and distribute books and magazines for all these purposes."];
const GIFTS: [string, string][] = [["The holy name", "for everyone to chant"], ["The Bhāgavatam", "verse by verse, in English"], ["The Deity", "worshipped in every land"], ["Prasādam", "given freely to all"], ["Ratha-yātrā", "in the great cities"], ["A pure life", "simple, with Kṛṣṇa in the centre"]];
/** His books as they stand on the shelf: name, note, Vedabase address, number of volumes, colour of the spine. */
const BOOKS: [string, string, string, number, string][] = [
  ["Śrīmad-Bhāgavatam", "Thirty volumes", "sb", 30, "#7a2a0c"],
  ["Śrī Caitanya-caritāmṛta", "Seventeen volumes", "cc", 17, "#1f3a5c"],
  ["Bhagavad-gītā As It Is", "The words of Kṛṣṇa to Arjuna", "bg", 1, "#a8741f"],
  ["Kṛṣṇa, the Supreme Personality of Godhead", "The pastimes of the Tenth Canto", "kb", 1, "#24563f"],
  ["The Nectar of Devotion", "Śrīla Rūpa Gosvāmī’s Bhakti-rasāmṛta-sindhu, in summary", "nod", 1, "#6a2145"],
];
const STEPS: [string, string, string][] = [
  ["September 1974", "Vṛndāvana", "“Have you taken sannyāsa?” Śrīla Prabhupāda asked him at their first meeting. He had not. “Then I will give you sannyāsa.” Soon he was initiated as Gour Govinda Dāsa."],
  ["20 April 1975", "Vṛndāvana", "At the opening of the Śrī Śrī Kṛṣṇa-Balarāma temple he received sannyāsa from Śrīla Prabhupāda, as promised."],
  ["1975 onwards", "Bhubaneswar", "On Śrīla Prabhupāda’s order he began ISKCON’s centre in Bhubaneswar, living in a mud hut."],
  ["12 February 1976", "Māyāpur", "Śrīla Prabhupāda wrote to him: “Krishna is with you and there is no need of disappointment.”"],
  ["January and February 1977", "Bhubaneswar", "Śrīla Prabhupāda came and stayed in a mud hut there. On 2 February, the appearance day of Lord Nityānanda, he laid the foundation stone of the temple."],
];
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noreferrer" className={g.quiet}><span>{children}</span><ArrowUpRight size={15} /></a>;
const Years = ({ list, two }: { list: Year[]; two?: boolean }) => <ol className={`${s.years} ${two ? s.two : ""}`}>{list.map(([y, t, d]) => <li key={y}><span className={s.y}>{y}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>;

/** Śrīla Prabhupāda: who he is, his life and voyage, ISKCON, his gifts and books, and what he is to Śrīla Gurudeva. */
export default function Page() {
  return (
    <div className={g.page}>
      <section className={s.hero}>
        <div className={`${g.wrap} ${s.heroIn}`}>
          <div className={s.words}>
            <h1><small>His Divine Grace</small>A.C. Bhaktivedanta Swami Prabhupāda</h1>
            <p className={s.role}>Founder-ācārya of the International Society for Krishna Consciousness</p>
            <p className={g.lead}>At the age of sixty-nine he crossed the ocean alone, on the order of his Guru Mahārāja. In twelve years he gave the holy name of Kṛṣṇa to the whole world. He is the beloved spiritual master of Śrīla Gurudeva.</p>
            <blockquote className={s.met}><p>“Have you taken sannyāsa?”</p><p>“Then I will give you sannyāsa.”</p><cite>Śrīla Prabhupāda to Śrīla Gurudeva, when they first met. Vṛndāvana, 1974</cite></blockquote>
            <div className={g.actions}><a href="#life" className={g.primary}>Read his life</a><a href="#words" className={g.quiet}><span>His words about Śrīla Gurudeva</span><ArrowRight size={15} /></a></div>
          </div>
          <img src="/photos/prabhupada-portrait.webp" width={800} height={833} alt="Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda" className={s.portrait} />
        </div>
      </section>

      <section className={s.prayer}>
        <div className={g.wrap}>
          <p className={s.verse}>nama oṁ viṣṇu-pādāya kṛṣṇa-preṣṭhāya bhū-tale<br />śrīmate bhaktivedānta-svāmin iti nāmine</p>
          <p className={s.verse}>namas te sārasvate deve gaura-vāṇī-pracāriṇe<br />nirviśeṣa-śūnyavādi-pāścātya-deśa-tāriṇe</p>
          <p className={s.meaning}>We bow down to Śrīla Prabhupāda, who is very dear to Kṛṣṇa and has taken shelter at His lotus feet. He is the servant of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura. He preaches the message of Śrī Caitanya Mahāprabhu and delivers the Western countries, which are filled with impersonalism and voidism.</p>
        </div>
      </section>

      <section id="life" className={`${g.part} ${g.tint}`}>
        <div className={g.wrap}>
          <h2 className={g.h2}>A lifetime of preparation</h2>
          <p className={g.sub}>For more than forty years he carried one instruction in his heart, and waited for the day when he could fulfil it.</p>
          <Years list={BEFORE} two />
        </div>
      </section>

      <section className={s.dark}>
        <div className={g.wrap}>
          <div className={s.top}>
            <Seen className={g.rise}>
              <h2 className={g.h2}>The voyage of the Jaladuta</h2>
              <p className={s.say}>On 13 August 1965 he boarded a cargo ship at Calcutta. He had about forty rupees, an umbrella and a suitcase. Two hundred sets of his Śrīmad-Bhāgavatam came on board at Cochin. At sea he suffered two heart attacks. In his diary he wrote that if the Atlantic had shown its usual face he might have died, but that Lord Kṛṣṇa had taken charge of the ship.</p>
            </Seen>
            <Seen className={g.rise}><figure className={s.photo}><img src="/photos/jaladuta-1961.webp" width={1600} height={933} alt="The cargo ship Jaladuta, seen from the side with two small boats" loading="lazy" /><figcaption>The Jaladuta, photographed in 1961</figcaption></figure></Seen>
          </div>
          <Voyage />
          <blockquote className={s.sung}>“O Lord, I am just like a puppet in Your hands. So if You have brought me here to dance, then make me dance.”<cite>From the prayer he wrote on board the ship at Boston, 18 September 1965</cite></blockquote>
        </div>
      </section>

      <section className={g.part}>
        <div className={g.wrap}>
          <div className={s.world}>
            <div className={s.stand}><div><img src="/photos/prabhupada-cut-staff.webp" srcSet="/photos/prabhupada-cut-staff-sm.webp 270w, /photos/prabhupada-cut-staff.webp 540w" sizes="250px" width={540} height={1600} alt="Śrīla Prabhupāda standing with his staff, in a garland of roses" loading="lazy" /><p>Germany, June 1974</p></div></div>
            <div>
              <h2 className={g.h2}>Twelve years that changed the world</h2>
              <img src="/photos/prabhupada-cut-staff.webp" width={540} height={1600} alt="" loading="lazy" className={s.standPhone} style={{ marginTop: 28 }} />
              <Years list={WORLD} />
            </div>
          </div>
        </div>
      </section>

      <section id="iskcon" className={`${g.part} ${g.tint}`}>
        <div className={`${g.wrap} ${s.iskcon}`}>
          <Seen className={g.rise}>
            <h2 className={g.h2}>He founded ISKCON</h2>
            <p className={g.text}>In July 1966, in New York, with a few young people around him and hardly any money, Śrīla Prabhupāda registered the International Society for Krishna Consciousness. Its purpose is not new: it is to spread the saṅkīrtana movement of Śrī Caitanya Mahāprabhu.</p>
            <p className={g.text}>He is its founder-ācārya, the teacher whose instructions guide every member, now and in the future. Today ISKCON has about five hundred major centres, temples and rural communities, with thousands of local groups and millions of members.</p>
            <figure className={s.photo} style={{ marginTop: 28 }}><img src="/photos/prabhupada-golden-gate-1967.webp" width={1252} height={845} alt="Śrīla Prabhupāda singing into a microphone in a park, Lord Jagannātha beside him" loading="lazy" /><figcaption>With Lord Jagannātha in Golden Gate Park, San Francisco, February 1967</figcaption></figure>
          </Seen>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 600, color: "#2e1204" }}>The seven purposes of ISKCON, in short</h3>
            <ol className={s.seven}>{SEVEN.map((t, i) => <li key={t}><i>{i + 1}</i>{t}</li>)}</ol>
            <div className={g.more}><Out href="https://iskcon.org/about-us/mission.php">Read them in full on iskcon.org</Out></div>
          </div>
        </div>
      </section>

      <section className={g.part}>
        <div className={`${g.wrap} ${s.gave}`}>
          <h2 className={g.h2}>He gave Kṛṣṇa to the whole world</h2>
          <blockquote className={s.who}>
            <p><span>“Who came to the West?</span> <span>Who sowed the seed?</span> <span>Who laid the foundation of Kṛṣṇa consciousness?</span> <span>Who fulfilled the desire of Śrī Gaurāṅga Mahāprabhu?</span></p>
            <p><b>Śrīla Prabhupāda was specially empowered.”</b></p>
            <cite>Śrīla Gurudeva, Bhubaneswar, 6 November 1991</cite>
          </blockquote>
          <Seen className={s.sumsBox}><dl className={s.sums}>{SUMS.map(([n, d]) => <div key={d}><dt className="sr-only">{d}</dt><dd><b>{n}</b><span>{d}</span></dd></div>)}</dl></Seen>
          <ul className={s.gifts}>{GIFTS.map(([n, d]) => <li key={n}><b>{n}</b><span>{d}</span></li>)}</ul>
          <p className={s.mantra} lang="sa-Latn"><span>Hare Kṛṣṇa Hare Kṛṣṇa</span> <span>Kṛṣṇa Kṛṣṇa Hare Hare</span><br /><span>Hare Rāma Hare Rāma</span> <span>Rāma Rāma Hare Hare</span></p>
        </div>
      </section>

      <section id="books" className={`${g.part} ${g.tint}`}>
        <div className={g.wrap}>
          <div className={s.booksTop}>
            <h2 className={g.h2}>His books</h2>
            <div><blockquote className={s.quote}>“I will never die. I shall live for my books, and you will utilize.”</blockquote><cite className={s.by}>Śrīla Prabhupāda, San Francisco, 16 July 1975</cite></div>
          </div>
          <Seen className={s.shelfBox}>
            <div className={s.spines} aria-hidden>{BOOKS.map(([n, , k, v, c]) => <a key={k} href={`https://vedabase.io/en/library/${k}/`} target="_blank" rel="noreferrer" tabIndex={-1} data-one={v === 1 || undefined} style={{ "--n": v, "--c": c } as React.CSSProperties}>{Array.from({ length: v }, (_, x) => <i key={x} style={{ "--x": x } as React.CSSProperties}>{v === 1 ? <em>{n.split(",")[0]}</em> : <em>{x + 1}</em>}</i>)}</a>)}</div>
          </Seen>
          <div className={s.titles}>{BOOKS.map(([n, d, k, , c]) => <a key={k} href={`https://vedabase.io/en/library/${k}/`} target="_blank" rel="noreferrer" style={{ "--c": c } as React.CSSProperties}><b>{n}</b><span>{d}</span></a>)}</div>
          <blockquote className={s.all}><p>“I want to show how everything is in Śrīla Prabhupāda’s books.”</p><cite className={s.by}>Śrīla Gurudeva, New York, July 1994</cite></blockquote>
          <div className={g.more} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px 32px", marginTop: 30 }}><Out href="https://vedabase.io/en/library/">Read all his books</Out><Out href="https://vedabase.io/en/library/spl/">His biography, Śrīla Prabhupāda-līlāmṛta</Out><Out href="https://prabhupadavani.org">Hear his lectures</Out></div>
        </div>
      </section>

      <section id="words" className={g.part} style={{ scrollMarginTop: 40 }}>
        <div className={g.wrap}>
          <h2 className={g.h2}>Śrīla Prabhupāda and Śrīla Gurudeva</h2>
          <div className={s.bond} style={{ marginTop: 36 }}>
            <div>
              <figure className={s.photo}><img src="/photos/gallery/large/40.webp" width={522} height={783} alt="Śrīla Prabhupāda walking with his cane, Śrīla Gurudeva behind him" loading="lazy" /><figcaption>Śrīla Prabhupāda in Bhubaneswar, Śrīla Gurudeva behind him</figcaption></figure>
              <ol className={s.steps}>{STEPS.map(([d, p, t]) => <li key={d}><b>{d}</b> <i>{p}</i><p>{t}</p></li>)}</ol>
              <div className={g.more} style={{ marginTop: 0 }}><Link href="/books/the-life-of-srila-gurudeva/the-meeting" className={g.quiet}><span>The story of their meeting</span><ArrowRight size={15} /></Link><Link href="/teachings/articles/letters-from-his-guru" className={g.quiet}><span>All his letters to Śrīla Gurudeva</span><ArrowRight size={15} /></Link><Link href="/teachings/articles/seventeen-days-in-the-hut" className={g.quiet}><span>Seventeen days in the hut</span><ArrowRight size={15} /></Link></div>
            </div>
            <div><PrabhupadaWords /></div>
          </div>
        </div>
      </section>

      <section className={g.tint} style={{ paddingTop: 48 }}>
        <div className={g.wrap}>
          <nav className={g.next} aria-label="Continue" style={{ marginTop: 0 }}><Link href="/gurudeva/who-is-srila-gurudeva"><span><b>Who is Śrīla Gurudeva?</b><i>The life of his dear disciple</i></span><ArrowRight size={17} /></Link><Link href="/gurudeva/timeline"><span><b>Life timeline</b><i>Śrīla Gurudeva’s life, year by year</i></span><ArrowRight size={17} /></Link></nav>
          <p className={g.source}>Sources: <a href="https://gbc.iskcon.org/srila-prabhupada/">the GBC of ISKCON</a>, <a href="https://iskcon.org/about-us/mission.php">iskcon.org</a>, <a href="https://vedabase.io/en/library/spl/">Śrīla Prabhupāda-līlāmṛta</a>, <a href="https://vanipedia.org/wiki/Timeline_of_Srila_Prabhupada's_Life_-_1965">Vanipedia</a> <a href="https://en.wikipedia.org/wiki/A._C._Bhaktivedanta_Swami_Prabhupada">Wikipedia</a>, for the first meeting the <a href="https://gopaljiu.org/?p=3579">life sketch of Gopal Jiu Publications</a>, and for the recordings and letters the <a href="https://vedabase.io/en/library/transcripts/">Bhaktivedanta VedaBase</a>. Śrīla Prabhupāda’s words are © the Bhaktivedanta Book Trust.<br />
            Photographs, from Wikimedia Commons: Germany 1974, Christian Jansen (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), background removed; Golden Gate Park, Mukunda Goswami (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), edges trimmed; the Jaladuta, Walter E. Frost, City of Vancouver Archives (<a href="https://commons.wikimedia.org/wiki/File:MS_Jaladuta,_1961.jpg">details</a>).</p>
        </div>
      </section>
    </div>
  );
}
