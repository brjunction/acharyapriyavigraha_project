/* Articles prepared by Taptajīvanam from Ananda Sambada (gourgovindaswami.org): facts in our own words, never its text.
   They stand among the articles of the Studio. An article saved in the Studio under the same address takes the place of the one here. */
import type { ACard, Author } from "./articles-public";
import { AS } from "./ananda-sambada";
import { LIFE_SEEDS, LIFE_SERIES } from "./life-articles";

export const SERIES = "From Ananda Sambada";
const AUTHOR = "Taptajīvanam";
const t = (text: string) => ({ type: "text", text, styles: {} });
/** A paragraph; [label](address) becomes a link. */
const p = (s: string) => ({ type: "paragraph", props: {}, children: [], content: s.split(/(\[[^\]]+\]\((?:[^()]|\([^()]*\))+\))/).filter(Boolean).map((x) => { const m = /^\[([^\]]+)\]\((.+)\)$/.exec(x); return m ? { type: "link", href: m[2], content: [t(m[1])] } : t(x); }) });
const h = (s: string) => ({ type: "heading", props: { level: 2 }, children: [], content: [t(s)] });
const doc = (s: string) => s.trim().split(/\n\s*\n/).map((x) => (x.startsWith("## ") ? h(x.slice(3)) : p(x.replace(/\n/g, " "))));
/** Sources: `path` is a page of Ananda Sambada; `source` and `url` name any other. */
export type Seed = { slug: string; title: string; summary: string; section: string; cover: string | null; path?: string; source?: string; url?: string; topics?: string[]; text: string };

const SEEDS: Seed[] = [
  { slug: "his-early-life", title: "His early life", section: "His life", cover: "/photos/gallery/large/219.webp", path: "a-brief-life-story",
    summary: "The child who served Gopāl, the schoolteacher whose home was a temple, and the night he walked away from everything.",
    text: `
Śrīla Gurudeva was born on 2 September 1929 in Jagannāthapura, a village in Odisha not far from Jagannātha Purī, and was named Braja Bandhu Manik. He was the eldest child of Īśvara Manik and Pāṭa Devī. A brother, Kṛpāsindhu, and a sister followed.

## The house of Gopāl

His mother came from the Giri family of Gaḍeigiri, a village some fourteen kilometres away. The Giris had served one Deity for generations, Śrī Gopāl Jiu, and were known throughout the country round for their kīrtana. Gopāl was the love of his mother’s life, and He became the love of his. The story of that Deity is told on the page [His Beloved Deity](/gurudeva/radha-gopal-jiu).

In the evenings his parents read aloud from the Bhāgavata, the Mahābhārata and the Purāṇas. It is told that by the age of eight he had read the Bhagavad-gītā, the Śrīmad-Bhāgavatam and the Śrī Caitanya-caritāmṛta and could explain them, and that villagers used to gather in the evening to hear the child recite.

A blind astrologer named Nityānanda Khaḍiratna once came from Dhenkanal. He said that this boy would become a renounced sādhu, and that he would build temples for Gopāl.

## Student and kīrtana singer

From 1942 to 1945 he lived in Gaḍeigiri with his mother’s brothers, Gopīnātha and Jagannātha Giri, and walked to the high school in Balikuda. Whatever time was left he gave to Gopāl. He learned kīrtana among his own relatives, Ghanaśyāma Giri and Dāmodara Giri.

## Householder and teacher

He had no wish to marry, but his mother asked it of him, and in 1952 he married Śrīmatī Vāsantī Devī. In 1955 his father passed away, and as the eldest son he became responsible for the whole family. He could not attend college, so he studied at home by himself, passed his B.A. from Utkal University and later his B.Ed., and became a schoolteacher.

Nothing of this changed the order of his day. He rose early, chanted, worshipped Gopāl, and spoke to his family and pupils on the Bhagavad-gītā. At times he went to the Himālayas and to holy places, and argued there with those who held that God has no form.

One of the boys he taught in those years, from the fourth class to the seventh, later became his disciple and then a sannyāsī: [HH Swayambhu Swami](/gurudeva/disciples/hh-swayambhu-swami).

## He leaves home

On 10 April 1974 he resigned from the high school at Kujanga. At midnight he left his home, giving the care of the family into the hands of his eldest son, and went to the Kakudia Maṭha.

The news travelled quickly. Teachers and pupils came to bring him back. He sang before a picture of Gopāl, and when a song of renunciation was recited for him he fell unconscious at its last line. Those who had come to call him home went away convinced.

After five or six days he walked fourteen kilometres to Gaḍeigiri, to ask Gopāl for permission to renounce the world. He took the name Gour Gopālānanda. Then he went out to look for the one thing he still did not have, a spiritual master.

The story goes on in [How he came to Śrīla Prabhupāda](/teachings/articles/how-he-came-to-srila-prabhupada).` },
  { slug: "how-he-came-to-srila-prabhupada", title: "How he came to Śrīla Prabhupāda", section: "His life", cover: "/photos/gallery/large/42.webp", path: "with-srila-prabhupada", topics: ["Guru"],
    summary: "Months of searching from one holy place to the next, a magazine in Ramaṇa-reti, and a surrender that took only a few moments.",
    text: `
He was looking for a sādhu who could explain the Śrīmad-Bhāgavatam as Śrī Caitanya Mahāprabhu had taught it. He walked through the holy places of the north and the Himālayas, asked everywhere, and was satisfied nowhere.

In the late summer of 1974 he came to Mathurā by train, without a ticket and without money. He stayed four days in a Gauḍīya maṭha. Then he went on to Vṛndāvana, and at Ramaṇa-reti he came to the land where ISKCON was building the temple of Kṛṣṇa and Balarāma.

## The first meeting

There he was given a copy of the magazine Back to Godhead, and in it he saw the picture of Śrīla Prabhupāda. He asked to meet him. Brahmānanda Swami took him in.

He offered his obeisances. Śrīla Prabhupāda asked whether he had accepted sannyāsa. He had not. Then I will give it to you, said Śrīla Prabhupāda. Śrīla Gurudeva used to say that he surrendered at that moment, and that a bond which had always been there was only taken up again.

He was asked to translate for the Hindi publications, and began at once. Later in the year he received initiation in Bombay, and the name Gour Govinda Dāsa. The second initiation followed soon after, and with it the order to preach in his own Odisha.

## Sannyāsa

In April 1975, on Rāma-navamī, the temple of Śrī Śrī Kṛṣṇa-Balarāma was opened in Vṛndāvana. On that day Śrīla Prabhupāda gave him sannyāsa, and he became Gour Govinda Swāmī.

Bhagavat Dāsa, who was with him in those years, has recalled that some leaders thought him too new to the movement for this. Śrīla Prabhupāda answered that he had been a devotee from his birth.

## The professor and the dictionary

Bhagavat Dāsa tells another story, from the time when Śrīla Gurudeva was translating Śrīla Prabhupāda’s Bhagavad-gītā into Odia. He saw that some of the English meanings given for Sanskrit words were not those found in the usual Odia editions, and feared that scholars would object. He would not change his Guru’s words. Instead he went to the village of his old Sanskrit professor and brought him to the mud hut in Bhubaneswar.

The professor looked in his dictionaries and did not find the meanings. Look again, said Śrīla Gurudeva. He looked again, and found every one of them. They were rare, and they were right. The professor said that he had never known such a scholar as Śrīla Prabhupāda.

What Śrīla Prabhupāda himself said of him, “Kṛṣṇa sent him”, is kept word for word on the page [Śrīla Prabhupāda](/gurudeva/srila-prabhupada).

The next part is [Three instructions, and a mud hut in Bhubaneswar](/teachings/articles/three-instructions-and-a-mud-hut).` },
  { slug: "three-instructions-and-a-mud-hut", title: "Three instructions, and a mud hut in Bhubaneswar", section: "His life", cover: "/photos/gallery/large/40.webp", path: "a-brief-life-story",
    summary: "Translate the books, build the temple, preach everywhere: how one order from his Guru filled the next twenty years.",
    text: `
Śrīla Prabhupāda gave him three things to do: to translate his books into Odia, to build a temple on the land given in Bhubaneswar, and to preach in Odisha and throughout the world. Everything he did until 1996 belongs to one of these three.

## Seventeen days

The land at Nayapalli lay outside the city, and was jungle. He lived there in a mud hut. In January 1977 Śrīla Prabhupāda came. The state offered its guest house, but he chose to stay in the hut that his disciple had made ready, and remained there for seventeen days, translating the Bhāgavatam. On 2 February, the appearance day of Lord Nityānanda, he laid the foundation stone of the temple. He said that this lonely place would one day be the middle of the city.

In November of that year, in Vṛndāvana, Śrīla Gurudeva was with him for a few days. Śrīla Prabhupāda spoke of coming to Bhubaneswar for his health, but he was too weak to travel. Śrīla Gurudeva went back alone, four days before his Guru left this world.

## A day in the early years

[Sadhu Hrdoya Das](/gurudeva/disciples/sadhu-hrdoya-das), who cooked for him, has described those first years. Śrīla Gurudeva rose at about three. He led the ārati, chanted his japa and translated, and then went out to beg for the temple. Every morning he spoke on the Śrīmad-Bhāgavatam and every evening on the Bhagavad-gītā, whether many had come or few. If rain kept everyone away, so that he could not speak at all, he fasted.

In the villages he led padayātrās and began Nāma-haṭṭa groups, and people who had known only their old songs came to know Śrī Caitanya Mahāprabhu.

## The temple

From 1985 he also travelled abroad every year, in spite of an injured leg. The building went on for sixteen years. In January 1991 he installed the mūrti of Śrīla Prabhupāda in the hut where he had stayed, and in the same year the temple of Śrī Śrī Kṛṣṇa-Balarāma was opened. In 1995 a lotus-shaped temple for Śrī Śrī Rādhā-Gopīnātha was built beside it. The full story is on the page [ISKCON Bhubaneswar](/gurudeva/iskcon-bhubaneswar).

## Back to Gopāl

He never forgot the Deity of his childhood. Ghanaśyāma Giri, who had looked after Gopāl since 1964, asked him to take over the service. From 1989 Śrī Rādhāṣṭamī was celebrated in Gaḍeigiri with the devotees. On 15 November 1993 the property was given for Gopāl’s service, and on 17 January 1994 Śrīla Gurudeva laid the foundation stone of His new temple. The astrologer who had come to the house of a small boy had spoken the truth.

His last founded temple was for [Śrī Rāma and Govinda at Brahmapur](/gurudeva/sri-rama-govinda-mandira-brahmapur).

The last part is [His last days](/teachings/articles/his-last-days).` },
  { slug: "his-last-days", title: "His last days", section: "His life", cover: "/photos/gurudeva-marigold.webp", path: "the-disappearance-pastimes",
    summary: "January and February 1996: a farewell to Gopāl, a question about Mahāprabhu in Purī, and one last word.",
    text: `
Several devotees who were near him have written down what they saw: Lila Avatar Das, Vaijayanti-mala Dasi, Madanalasa Devi Dasi and others. They agree in what follows. What each of them saw is told in [Those who were with him in Māyāpur](/teachings/articles/those-who-were-with-him).

## Farewell to Gopāl

Late in January 1996 Śrīla Gurudeva said to those around him that this world is not a fit place for a gentleman, and that Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura had left it early. Perhaps he too would go. He would ask Gopāl, and do whatever Gopāl wished.

The next day he went to Gaḍeigiri. He told Ghanaśyāma Giri that Ghanaśyāma would see the great Deities installed in the new temple, but that he himself would not. They did not meet again.

He returned to Bhubaneswar and spoke for four days to thousands of people at the festival for Śrīla Prabhupāda’s centenary. An astrologer from Śrī Raṅgam came to him and begged him not to travel to Māyāpur. He went.

## 9 February

He reached Śrīdhāma Māyāpur on 7 February, for the yearly meetings, and stayed in a room on the fourth floor of the Conch building. The ninth was the appearance day of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura.

At dusk three devotees came to his room with a question: why did Śrī Caitanya Mahāprabhu stay in Jagannātha Purī? He began to tell them of Kṛṣṇa in Dvārakā, of the separation of Rādhā and Kṛṣṇa and of their meeting, and of the form of Lord Jagannātha. As he spoke he acted out some of the scenes. Then his voice failed. He asked them to excuse him; he could not speak any more.

He asked the devotees to chant. He asked for a picture of Gopāl Jiu, looked at it, called out Gopāl’s name, and left this world while they sang.

It is told in Gaḍeigiri that at that hour a garland fell from Gopāl.

## Bhubaneswar

In the night the devotees took him with kīrtana to the samādhi of Śrīla Prabhupāda and before the Deities of Māyāpur, and then on the road home. He was placed in samādhi in Bhubaneswar, where he had lived and served since 1975.

## The song he sang

Before each class he used to sing an old Odia prayer that he had learned as a boy, Paramānanda he Mādhava. In it the singer asks that his life may leave him while he calls the name of Kṛṣṇa. Those who had heard him sing it every morning understood that it had been granted.` },
  { slug: "those-who-were-with-him", title: "Those who were with him in Māyāpur", section: "His life", cover: "/photos/gallery/large/196.webp", path: "the-disappearance-pastimes",
    summary: "Four devotees who saw Śrīla Gurudeva in his last days, and what each of them kept in the heart.",
    text: `
Many devotees were in Śrīdhāma Māyāpur in February 1996. Some of them later set down what they had seen. Here is what four of them tell, in our own words.

## Lila Avatar Das

In Bhubaneswar he had asked whether he might go to Māyāpur. Śrīla Gurudeva told him that there would be much for him to do there. When he arrived he heard some devotees speak of how Śrīla Gurudeva should be protected. He said to them that one who carries Kṛṣṇa in his heart needs no protection. But when he was asked to keep watch at the door in the afternoons and evenings, he was glad to do it.

One day he felt a strong wish to see his Guru. He went up the stairs, and there at the top stood Śrīla Gurudeva. He bowed down and said he was sorry not to have come sooner.

He was near on the last evening. He heard the story of Kṛṣṇa in Dvārakā, of Rādhārāṇī and of the eyes that met. Śrīla Gurudeva asked three times to be excused, because he could not speak. He breathed heavily and lay down, then sat up and called for Gopāl. Lila Avatar Das went to bring a garland. When he came back the doctors were on their way.

## Vaijayanti-mala Dasi

She had met Śrīla Gurudeva on his first visit to Australia in 1990. On 9 February she and her friend Candrika Dasi were told that he would receive them. They wrote down four questions and climbed the stairs at dusk.

In the rest of the building there was much coming and going. In his room it was still. When he spoke of Kṛṣṇa’s longing for Vraja and called out the names, she felt that nothing of it was for show. He was the same inside and outside. He told and acted, read from a notebook, and asked again and again whether they understood. She heard that he was breathing heavily and thought that it was because of the fan. Her friend saw that there were tears in his eyes.

They were downstairs again when two men ran past and called for a doctor. A few minutes later they heard that he had gone.

In the night she was allowed in once more. He sat covered with garlands, and it seemed to her that there was nothing but good fortune in that room. In the procession she walked directly behind his seat.

What stayed with her was that he never seemed to think of himself as a Guru. He was a disciple.

## Madanalasa Devi Dasi

In the summer of 1995 Śrīla Gurudeva had been a guest of her family in the Netherlands and had spoken in their home. In January 1996 she was in Bhubaneswar, and he asked them to come with him to Māyāpur. Many of the disciples were uneasy about this journey, and she prayed for him.

She has told of the astrologer from the south of India who begged him not to go. He answered that his Guru and Mahāprabhu were strong enough to take care of it. She sees his departure as something that he himself had chosen.

## HH Bhakti Svarupa Damodara Swami

He was a godbrother. In 1977 he had found him in the hut in Bhubaneswar, busy with his translation. In 1981 he invited him to Manipur as a judge in a debate of students. He was told that it was Śrīla Gurudeva’s first journey by air.

On the last day they met on the stairs before a meeting. Śrīla Gurudeva looked well, and was in good spirits. In the evening he was called to the room, and Śrīla Gurudeva was sitting on his bed, quite still.

Ten years later, in Māyāpur, he spoke about him. He praised two things: his humility, and the courage with which he had carried out the order of Śrīla Prabhupāda. He had left on the appearance day of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura, and to go on such a day was itself a blessing.

The whole story of those days is in the book [The Life of Śrīla Gurudeva](/books/the-life-of-srila-gurudeva/the-last-evening).` },
  { slug: "questions-he-answered-on-siddhanta", title: "Three questions of siddhānta", section: "His teachings", cover: "/photos/gallery/large/115.webp", path: "gaudiya-siddhantacarya", topics: ["Guru"],
    summary: "What he accepted as the last word, whether a recording is the same as the sādhu, and why Gaura is not dressed as Kṛṣṇa.",
    text: `
Devotees called Śrīla Gurudeva a Gauḍīya siddhāntācārya, one who knows and guards the conclusions of the line. Ananda Sambada has gathered some of his answers. They are given here only in summary. For his own words, please hear the [lectures](/teachings/audio).

## What is the last word?

A sannyāsī once asked him about the origin of the soul, and mentioned a resolution that had been passed on it. Śrīla Gurudeva answered that he accepted what Śrīla Prabhupāda had concluded, and pointed to his purports to Śrīmad-Bhāgavatam 3.16.26 and 4.30.5. For him a question of truth was settled by Guru and śāstra.

## Is a tape the same as the sādhu?

At Heathrow, on 15 August 1995, a disciple asked whether the sound of a recording is the same as the sound of the speaker. He replied with a joke about a snake charmer, whose cobra comes to the music, and told the questioner to try the experiment for himself in a park. The editors add what Śrīla Prabhupāda taught in Bombay in 1971 and in Chicago in 1975: that transcendental sound is to be received from a realized soul.

## Why is Gaura not given a peacock feather?

In a class in Bhubaneswar on 27 April 1989 he explained that although Śrī Caitanya Mahāprabhu is Kṛṣṇa Himself, He came in the mood and the golden colour of Śrīmatī Rādhārāṇī, to know what She feels. Those who love Him do not disturb that mood. So the devotee does not place in Gaura’s hands the flute, or on His head the feather, that belong to Kṛṣṇa. He quoted Narottama Dāsa Ṭhākura and the opening of the Śrī Caitanya-caritāmṛta.` },
  { slug: "vaisnavas-he-honoured", title: "Vaiṣṇavas he honoured", section: "His associates", cover: "/photos/gallery/large/112.webp", path: "a-few-mahatmas", topics: ["Sādhu-saṅga"],
    summary: "Two disciples of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura, a professor from his own countryside, and godbrothers who remembered him.",
    text: `
Śrīla Gurudeva spoke of nothing so often as sādhu-saṅga. He kept faithfully to Śrīla Prabhupāda’s instruction not to go here and there for association. Yet sādhus came to him, and he received them as sent by his Guru.

## Śrīmad Bhakti Charana Das Baba

He was a disciple of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura and already old when, on the disappearance day of Śrīla Prabhupāda, he arrived at the Bhubaneswar temple in an auto rickshaw, and gave what was needed for the festival. Śrīla Gurudeva felt that Śrīla Prabhupāda had sent him. He came again in the following years. Late in 1993, when he was near his end at Kendrapara, Śrīla Gurudeva went to see him.

## Śrīmad Sriniketan Das Babaji

He too was a disciple of Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura, and lived in an āśrama near Khurda. In 1991 he stayed for several weeks in the guest house of the temple, took part in the installation of Śrīla Prabhupāda’s mūrti, and taught English to the devotees. He left this world in Purī on 30 January 1995.

## Professor Fakir Mohan Das

He was born on 24 August 1932 in the Jagatsinghpur district, the same countryside as Śrīla Gurudeva, and was the son of a famous singer of kīrtana. At the age of nine he joined the Puruṣottama Gauḍīya Maṭha in Purī. There Bhakti Prasad Puri Goswami advised him to become a scholar, so that he could speak to scholars.

He wrote many books, most of them in Odia, brought to light an old Odia account of Śrī Caitanya Mahāprabhu, and travelled widely to teach. Śrīla Gurudeva had known him for many years. He helped him to establish the Deities at Chhoti, the ancestral home of Śrīla Bhaktivinoda Ṭhākura, and asked him to lead the Vaiṣṇava university he hoped to see in Bhubaneswar. The Professor left this world on 18 November 2018.

## Godbrothers

Partha Sarathi Goswami heard him in Durban in January 1995 and wrote with wonder of the way he spoke on bhakti. Giriraj Swami has recalled his teaching that we should not try to see a sādhu with our own judgment, but should act so that the sādhu will look at us. Sripad Maha Yogi Swami, when he was told that Śrīla Gurudeva had gone, said that he could no longer bear to be separated from Gopāl Jiu.

More such memories are gathered on the page [Pastimes & Glorifications](/gurudeva/pastimes-and-glorifications).` },
  { slug: "odia-biographies-of-mahaprabhu", title: "The old Odia lives of Śrī Caitanya Mahāprabhu", section: "Odia Vaiṣṇava literature", cover: null, path: "oriya-biographies-of-sri-krishna-caitanya-mahaprabhu", topics: ["Gaura-tattva"],
    summary: "Mahāprabhu lived eighteen years in Purī. The people of Odisha wrote of Him in their own language, and these books are now being translated.",
    text: `
Śrī Caitanya Mahāprabhu spent the last eighteen years of His life without a break in Jagannātha Purī, among the people of Odisha. Some of them wrote about Him in Odia. These books are little known outside the state. Śrīla Gurudeva used to tell stories from one of them.

His disciple [Jagannath Misra Das](/gurudeva/disciples/jagannath-misra-das) is translating them into English.

## Mahā-bhāva-prakāśa

By Kanhai Khuntia, one of Mahāprabhu’s associates in Purī. Professor Fakir Mohan Das found parts of the work and published it. It tells of King Pratāparudra, of the sons of Bhavānanda, and of Rāmānanda Rāya, who left the king’s court to live for Kṛṣṇa. Śrīla Gurudeva quoted from this book. The translation is complete, with the Professor’s introduction, and waits to be printed.

## Vaiṣṇava-līlāmṛta

By Mādhava Paṭṭanāyaka of Purī, a disciple of Gadādhara Paṇḍita, who set down in 1535 what he had seen himself and heard from his Guru. Śrīla Jīva Gosvāmī praises him by name in his Vaiṣṇava-vandanā. The book speaks of Lord Jagannātha and Nīlācala, of the five friends known as the Pañca-sakhā, of Mahāprabhu’s dancing at the Ratha-yātrā, and of the home of His forefathers in Jajpur. The translation is complete.

## Gaurāṅga-bhāgavata

By Bhagavān Dāsa, said to have been written in Mahāprabhu’s own time. The translation is in progress.

## Caitanya-cakaḍā

By Govinda Dāsa Bābājī. The translation is in progress.

## Books still being looked for

The translators ask for copies of the Caitanya-vilāsa of Mādhava Paṭṭanāyaka, the Jagannātha-caritāmṛta of Dibākara Dāsa, the Caitanya-bhāgavata of Īśvara Dāsa, the Bhāva-samudra of Balarāma Dāsa and the Vidagdha-cintāmaṇi of Abhimanyu Sāmanta Siṁhāra. Anyone who owns one of them can help by writing to Ananda Sambada.` },
  { slug: "three-prayers", title: "Three prayers, and what they ask", section: "Prayers", cover: null, path: "prayers", topics: ["Guru", "Sādhu-saṅga"],
    summary: "The song he sang before every class, the prayer for the mercy of the Vaiṣṇavas, and the song of the paramparā.",
    text: `
## Paramānanda he Mādhava

An old Odia song which Śrīla Gurudeva learned as a boy and sang before every class. It is ascribed at Ananda Sambada to Śrīla Jagannātha Dāsa.

Mādhava is the highest bliss, and nectar flows from His feet. Drink that nectar and call the name of Hari. The name is a raft on which one crosses the ocean of birth and death. The singer asks that his mind may stay forever at the feet of the Lord of the great round eyes; that his life may leave him with the name of Kṛṣṇa on his lips; and that the beloved of Rādhā may deliver him.

## Vaiṣṇava-śaraṇa

By Devakīnandana Dāsa, the closing part of his longer Vaiṣṇava-vandanā. Many Gauḍīya Vaiṣṇavas say it every day, to be forgiven for offences against devotees and to be protected from new ones.

The poet bows to the Vaiṣṇavas of Vṛndāvana, of Nīlācala, of Navadvīpa and of every land, to those who have been, who are and who are to come. He says that he has no strength to praise them. He asks them to forgive his pride and to keep him as their servant, for only their mercy frees a soul and gives it love of God.

In a lecture of 1986 Śrīla Gurudeva explained it from the Caitanya-bhāgavata: ritual atonement does not remove an offence. One must stop offending, and with the same mouth glorify the Vaiṣṇavas.

## Śrī Guru-paramparā

Written by Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura. The song names the teachers of the line one after another: from Kṛṣṇa to Brahmā, Nārada and Vyāsa; to Madhva and those who followed him; to Mādhavendra Purī and Īśvara Purī, whom Śrī Caitanya Mahāprabhu accepted as His Guru; to Svarūpa Dāmodara, Rūpa and Sanātana, Raghunātha and Jīva, Kṛṣṇadāsa and Narottama; and so to Viśvanātha, Baladeva, Jagannātha, Bhaktivinoda and Gaurakiśora.

As it is sung by the disciples of Śrīla Gurudeva, two verses have been added, for Śrīla Prabhupāda and for Śrīla Gurudeva.

The eight verses in praise of Śrīla Gurudeva himself have their own page: [Śrī Gour Govinda Svāmyaṣṭakam](/gurudeva/glorifications/sri-gour-govinda-svamyastakam).` },
  { slug: "the-devotees-who-kept-his-words", title: "The devotees who kept his words", section: "The archive", cover: "/photos/gallery/large/3.webp", path: "the-newsletter",
    summary: "A letter to those who gave for the temple, a tape ministry in Bhubaneswar, and the first small books.",
    text: `
That so much of what Śrīla Gurudeva said can be heard and read today is the work of many devotees over more than thirty years.

## Ananda Sambada

In 1991 [Janeshwar Das](/gurudeva/disciples/janeshwar-das) began, under Śrīla Gurudeva’s guidance, a newsletter for those who were giving for the temple in Bhubaneswar. It grew into Gurudeva Śikṣāmṛta, with his teachings and news of his travels, and then into Ananda Sambada. It still appears from time to time, and has become a website, where the accounts of his life and the remembrances of his disciples are kept.

## The recordings

The archive of his voice began as a tape ministry in Bhubaneswar, and branches opened in other countries. After his departure devotees in the United States, Bhubaneswar, Australia and France shared the work between them. In 2020 Abhirama Das took it up in Bhubaneswar under HH Haladhara Swami Maharaja. The project is now in the care of ISKCON Bhubaneswar, with [Upendra Misra Das](/gurudeva/disciples/upendra-misra-das).

## The first books

Before 1995 Nimai Pandit Das had already printed small booklets from his lectures, among them Guru-tattva and Nāma-aparādha and Jīva-tattva. Śrī Guru-tattva followed early in 1994, and Śrī Guru-vandanā, from Gopal Jiu Publications, in 1995. Two publishing houses have carried on the work.

[Gopal Jiu Publications](https://gopaljiu.org), under Madhavananda Das, brings out books and the magazine Kṛṣṇa Kathāmṛta with its Bindu.

[Tattva Vicara Publications](https://tvpbooks.com), founded in 1997 by Nimai Pandit Das and Manjmedha Devi Dasi, publishes his biography Kṛṣṇāliṅgita-vigraha in several volumes, and offers many titles as free PDF files on its own website.

The books that can be read in this archive stand on the page [Books](/teachings/books).` },
];

type Full = ACard & { body: any[]; source: string; source_url: string; source_label: string; day: null };
const full = (seeds: Seed[], series: string): Full[] => seeds.map((s, i) => ({
  slug: s.slug, title: s.title, subtitle: null, author: AUTHOR, series, series_part: i + 1, section: s.section, date: null, day: null, summary: s.summary, cover: s.cover, topics: s.topics || null,
  minutes: Math.max(1, Math.round(s.text.replace(/\]\([^)]+\)/g, "]").length / 1100)), mag: null, mag_slug: null, issue: null, issue_slug: null, origin: "taptajivanam", made: "accounts", compiler: null, from: [], added: null, body: doc(s.text),
  source: s.source || "Ananda Sambada", source_url: s.url || `${AS}/${s.path}`, source_label: "Told in our own words. Main source:" }));
/** Every article kept in the code, both series. */
export const AS_ARTICLES: Full[] = [...full(SEEDS, SERIES), ...full(LIFE_SEEDS, LIFE_SERIES)];
export const AS_AUTHOR: Omit<Author, "n"> = { name: AUTHOR, slug: "taptajivanam", photo: null, role: "Prepared for this archive", bio: null };
