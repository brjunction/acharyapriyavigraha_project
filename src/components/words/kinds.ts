/** The kinds of his words, in the order of the tabs. */
export const WORD_KINDS = [
  { kind: "quote", tab: "Quotes", title: "Quotes", intro: "Śrīla Gurudeva’s own words, each with the book or lecture it is from.", one: "quote", many: "quotes", find: "Search his words", per: 30 },
  { kind: "instruction", tab: "Instructions", title: "Instructions", intro: "What he asked of those who want to walk the path of bhakti, by subject.", one: "instruction", many: "instructions", find: "Search his instructions", per: 40 },
  { kind: "desire", tab: "Desires", title: "Desires", intro: "The wishes and prayers of his heart, as he himself spoke or wrote them.", one: "desire", many: "desires", find: "Search his desires", per: 20 },
  { kind: "nectar", tab: "Nectar drops", title: "Nectar drops", intro: "A few of his words at a time, to carry through the day.", one: "nectar drop", many: "nectar drops", find: "Search the nectar drops", per: 36 },
  { kind: "verse", tab: "Verses", title: "Verses", intro: "Verses of scripture he spoke on, with his own explanation.", one: "verse", many: "verses", find: "Search by reference or words", per: 15 },
  { kind: "story", tab: "Stories", title: "Stories", intro: "Stories and pastimes, told in his own words.", one: "story", many: "stories", find: "Search the stories", per: 19 },
  { kind: "analogy", tab: "Analogies", title: "Analogies", intro: "Deep truths, made plain by things everyone knows.", one: "analogy", many: "analogies", find: "Search the analogies", per: 24 },
  { kind: "qa", tab: "Q&A", title: "Questions and answers", intro: "What he was asked, and what he answered.", one: "question", many: "questions", find: "Search the questions", per: 30 },
] as const;
export type WordKind = (typeof WORD_KINDS)[number];
export const wordKind = (kind: string) => WORD_KINDS.find((k) => k.kind === kind)!;
