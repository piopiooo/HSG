export interface StructureItem {
  key: string;
  form: string;
}

export interface StructureGroup {
  title: string;
  items: StructureItem[];
}

export interface WritingExercise {
  id: number;
  original: string;
  keyword: string;
  prefix: string;
  suffix: string;
  answer: string;
  alternatives: string[];
}

export const STRUCTURE_GROUPS: StructureGroup[] = [
  {
    "title": "1. Cấu trúc với TAKE",
    "items": [
      {
        "key": "ACCOUNT",
        "form": "take sth into account / be taken into account"
      },
      {
        "key": "CONSIDERATION",
        "form": "take sth into consideration"
      },
      {
        "key": "ADVANTAGE",
        "form": "take advantage of"
      },
      {
        "key": "CARE",
        "form": "take care of"
      },
      {
        "key": "NOTICE",
        "form": "take notice of"
      },
      {
        "key": "PART",
        "form": "take part in"
      },
      {
        "key": "PLACE",
        "form": "take place"
      },
      {
        "key": "GRANTED",
        "form": "take sth for granted"
      },
      {
        "key": "RISK",
        "form": "take the risk of"
      }
    ]
  },
  {
    "title": "2. Cấu trúc với HAVE",
    "items": [
      {
        "key": "DIFFICULTY",
        "form": "have difficulty (in) + V-ing"
      },
      {
        "key": "TROUBLE",
        "form": "have trouble + V-ing"
      },
      {
        "key": "FUN",
        "form": "have fun + V-ing"
      },
      {
        "key": "TIME",
        "form": "have a hard/difficult time + V-ing"
      },
      {
        "key": "COMMON",
        "form": "have nothing/little in common"
      },
      {
        "key": "INTENTION",
        "form": "have no intention of + V-ing"
      },
      {
        "key": "OBJECTION",
        "form": "have no objection to + V-ing"
      }
    ]
  },
  {
    "title": "3. Cấu trúc với MAKE",
    "items": [
      {
        "key": "DIFFERENCE",
        "form": "make no difference to sb"
      },
      {
        "key": "SENSE",
        "form": "make sense (of)"
      },
      {
        "key": "EFFORT",
        "form": "make an effort to + V"
      },
      {
        "key": "USE",
        "form": "make use of"
      },
      {
        "key": "FRIENDS",
        "form": "make friends with"
      },
      {
        "key": "MIND",
        "form": "make up one's mind"
      },
      {
        "key": "ROOM",
        "form": "make room for"
      }
    ]
  },
  {
    "title": "4. Cấu trúc với GET",
    "items": [
      {
        "key": "USED",
        "form": "get used to + V-ing"
      },
      {
        "key": "SWING",
        "form": "get into the swing of"
      },
      {
        "key": "RID",
        "form": "get rid of"
      },
      {
        "key": "TOUCH",
        "form": "get in touch with"
      },
      {
        "key": "TERMS",
        "form": "be on good/bad terms with"
      }
    ]
  },
  {
    "title": "5. Động từ + giới từ",
    "items": [
      {
        "key": "SUCCESS",
        "form": "succeed in + V-ing"
      },
      {
        "key": "PREVENT",
        "form": "prevent/stop sb from + V-ing"
      },
      {
        "key": "KEEP",
        "form": "keep sb from + V-ing"
      },
      {
        "key": "INTO",
        "form": "talk/persuade sb into + V-ing"
      },
      {
        "key": "OBJECT",
        "form": "object to + V-ing"
      },
      {
        "key": "INSIST",
        "form": "insist on + V-ing"
      },
      {
        "key": "APOLOGISE",
        "form": "apologise for + V-ing"
      },
      {
        "key": "BLAME",
        "form": "blame sb for"
      },
      {
        "key": "ACCUSE",
        "form": "accuse sb of + V-ing"
      },
      {
        "key": "CONGRATULATE",
        "form": "congratulate sb on + V-ing"
      },
      {
        "key": "WARN",
        "form": "warn sb against + V-ing"
      },
      {
        "key": "THANK",
        "form": "thank sb for + V-ing"
      },
      {
        "key": "FORGIVE",
        "form": "forgive sb for + V-ing"
      },
      {
        "key": "CRITICISE",
        "form": "criticise sb for + V-ing"
      },
      {
        "key": "PRAISE",
        "form": "praise sb for + V-ing"
      },
      {
        "key": "DEPEND",
        "form": "depend on"
      },
      {
        "key": "RELY",
        "form": "rely on"
      },
      {
        "key": "CONCENTRATE",
        "form": "concentrate on"
      }
    ]
  },
  {
    "title": "6. LOOK / FEEL",
    "items": [
      {
        "key": "FORWARD",
        "form": "look forward to + V-ing"
      },
      {
        "key": "AFTER",
        "form": "look after"
      },
      {
        "key": "FOR",
        "form": "look for"
      },
      {
        "key": "INTO",
        "form": "look into"
      },
      {
        "key": "UP TO",
        "form": "look up to"
      },
      {
        "key": "DOWN ON",
        "form": "look down on"
      },
      {
        "key": "FEEL LIKE",
        "form": "feel like + V-ing"
      }
    ]
  },
  {
    "title": "7. Khả năng / Xác suất",
    "items": [
      {
        "key": "LIKELY",
        "form": "be likely to + V"
      },
      {
        "key": "BOUND",
        "form": "be bound to + V"
      },
      {
        "key": "SUPPOSED",
        "form": "be supposed to + V"
      },
      {
        "key": "CHANCE",
        "form": "stand a chance of + V-ing"
      },
      {
        "key": "ODDS",
        "form": "the odds of / are"
      }
    ]
  },
  {
    "title": "8. RATHER / PREFER",
    "items": [
      {
        "key": "RATHER",
        "form": "would rather + V than + V"
      },
      {
        "key": "PREFER",
        "form": "prefer + V-ing + to + V-ing"
      },
      {
        "key": "BETTER",
        "form": "had better + V"
      }
    ]
  },
  {
    "title": "9. POINT / WORTH",
    "items": [
      {
        "key": "POINT",
        "form": "there is no point in + V-ing"
      },
      {
        "key": "WORTH",
        "form": "be worth + V-ing"
      },
      {
        "key": "USE",
        "form": "it's no use + V-ing"
      }
    ]
  },
  {
    "title": "10. Giới từ & cụm cố định",
    "items": [
      {
        "key": "SPITE",
        "form": "in spite of"
      },
      {
        "key": "RESULT",
        "form": "as a result of"
      },
      {
        "key": "ORDER",
        "form": "in order to"
      },
      {
        "key": "CASE",
        "form": "in case"
      },
      {
        "key": "EXCEPTION",
        "form": "with the exception of"
      },
      {
        "key": "COMPARISON",
        "form": "in comparison with"
      },
      {
        "key": "REGARD",
        "form": "with regard to"
      },
      {
        "key": "ADDITION",
        "form": "in addition to"
      },
      {
        "key": "MEANS",
        "form": "by means of"
      },
      {
        "key": "VIRTUE",
        "form": "by virtue of"
      },
      {
        "key": "VIEW",
        "form": "in view of"
      },
      {
        "key": "LIGHT",
        "form": "in the light of"
      },
      {
        "key": "FAVOUR",
        "form": "in favour of"
      },
      {
        "key": "NEED",
        "form": "in need of"
      },
      {
        "key": "DANGER",
        "form": "in danger of"
      },
      {
        "key": "CHARGE",
        "form": "in charge of"
      },
      {
        "key": "STEAD",
        "form": "instead of"
      }
    ]
  },
  {
    "title": "11. Cấu trúc khác",
    "items": [
      {
        "key": "LET",
        "form": "let alone"
      },
      {
        "key": "TIME",
        "form": "it's time + S + V2"
      },
      {
        "key": "CAPABLE",
        "form": "be capable of + V-ing"
      },
      {
        "key": "AWARE",
        "form": "be aware of"
      },
      {
        "key": "TIRED",
        "form": "be tired of + V-ing"
      },
      {
        "key": "FED UP",
        "form": "be fed up with"
      },
      {
        "key": "KEEN",
        "form": "be keen on + V-ing"
      },
      {
        "key": "INTERESTED",
        "form": "be interested in"
      },
      {
        "key": "GOOD",
        "form": "be good at"
      },
      {
        "key": "BAD",
        "form": "be bad at"
      },
      {
        "key": "FAMOUS",
        "form": "be famous for"
      },
      {
        "key": "RESPONSIBLE",
        "form": "be responsible for"
      },
      {
        "key": "SIMILAR",
        "form": "be similar to"
      },
      {
        "key": "DIFFERENT",
        "form": "be different from"
      },
      {
        "key": "SHORT",
        "form": "be short of"
      },
      {
        "key": "SPEND",
        "form": "spend + time + V-ing"
      },
      {
        "key": "WASTE",
        "form": "waste + time + V-ing"
      },
      {
        "key": "BUSY",
        "form": "be busy + V-ing"
      }
    ]
  }
];

export const WRITING_EXERCISES: WritingExercise[] = [
  {
    "id": 1,
    "original": "It’s important to consider everyone’s opinion before a final decision is made.",
    "keyword": "ACCOUNT",
    "prefix": "Everyone’s opinion must",
    "suffix": "before a final decision is made.",
    "answer": "be taken into account",
    "alternatives": [
      "be taken into account"
    ]
  },
  {
    "id": 2,
    "original": "You should consider all the options carefully.",
    "keyword": "ACCOUNT",
    "prefix": "You should",
    "suffix": "carefully.",
    "answer": "take all the options into account",
    "alternatives": [
      "take all the options into account"
    ]
  },
  {
    "id": 3,
    "original": "The two theories appear to be completely different.",
    "keyword": "COMMON",
    "prefix": "The two theories",
    "suffix": ".",
    "answer": "have nothing in common",
    "alternatives": [
      "have nothing in common",
      "have little in common"
    ]
  },
  {
    "id": 4,
    "original": "My brother and I don’t share any similar interests.",
    "keyword": "COMMON",
    "prefix": "My brother and I",
    "suffix": ".",
    "answer": "have nothing in common",
    "alternatives": [
      "have nothing in common"
    ]
  },
  {
    "id": 5,
    "original": "My boss doesn’t mind what time I start or finish work.",
    "keyword": "DIFFERENCE",
    "prefix": "It",
    "suffix": "boss what time I start or finish work.",
    "answer": "makes no difference to my",
    "alternatives": [
      "makes no difference to my"
    ]
  },
  {
    "id": 6,
    "original": "It doesn’t matter to her whether we go or stay.",
    "keyword": "DIFFERENCE",
    "prefix": "It",
    "suffix": "her whether we go or stay.",
    "answer": "makes no difference to",
    "alternatives": [
      "makes no difference to"
    ]
  },
  {
    "id": 7,
    "original": "I prefer driving home to staying in a hotel overnight.",
    "keyword": "RATHER",
    "prefix": "I’d",
    "suffix": "in a hotel overnight.",
    "answer": "rather drive home than stay",
    "alternatives": [
      "rather drive home than stay"
    ]
  },
  {
    "id": 8,
    "original": "She prefers reading books to watching television.",
    "keyword": "RATHER",
    "prefix": "She’d",
    "suffix": "television.",
    "answer": "rather read books than watch",
    "alternatives": [
      "rather read books than watch"
    ]
  },
  {
    "id": 9,
    "original": "She finally persuaded her father to lend her his car.",
    "keyword": "INTO",
    "prefix": "She finally",
    "suffix": "her his car.",
    "answer": "talked her father into lending",
    "alternatives": [
      "talked her father into lending"
    ]
  },
  {
    "id": 10,
    "original": "They persuaded me to join the sports club.",
    "keyword": "INTO",
    "prefix": "They",
    "suffix": "the sports club.",
    "answer": "talked me into joining",
    "alternatives": [
      "talked me into joining"
    ]
  },
  {
    "id": 11,
    "original": "Tony does not get on well with his colleagues.",
    "keyword": "TERMS",
    "prefix": "Tony",
    "suffix": "his colleagues.",
    "answer": "is not on good terms with",
    "alternatives": [
      "is not on good terms with",
      "isn't on good terms with"
    ]
  },
  {
    "id": 12,
    "original": "I have a friendly relationship with my neighbors.",
    "keyword": "TERMS",
    "prefix": "I",
    "suffix": "my neighbors.",
    "answer": "am on good terms with",
    "alternatives": [
      "am on good terms with",
      "I'm on good terms with"
    ]
  },
  {
    "id": 13,
    "original": "He managed to pass the difficult exam.",
    "keyword": "SUCCESS",
    "prefix": "He",
    "suffix": "the difficult exam.",
    "answer": "succeeded in passing",
    "alternatives": [
      "succeeded in passing"
    ]
  },
  {
    "id": 14,
    "original": "She managed to finish the project on time.",
    "keyword": "SUCCESS",
    "prefix": "She",
    "suffix": "the project on time.",
    "answer": "succeeded in finishing",
    "alternatives": [
      "succeeded in finishing"
    ]
  },
  {
    "id": 15,
    "original": "The heavy rain stopped us from going out.",
    "keyword": "PREVENT",
    "prefix": "The heavy rain",
    "suffix": "out.",
    "answer": "prevented us from going",
    "alternatives": [
      "prevented us from going"
    ]
  },
  {
    "id": 16,
    "original": "His parents stopped him from playing computer games.",
    "keyword": "PREVENT",
    "prefix": "His parents",
    "suffix": "computer games.",
    "answer": "prevented him from playing",
    "alternatives": [
      "prevented him from playing"
    ]
  },
  {
    "id": 17,
    "original": "This book is useful to read.",
    "keyword": "WORTH",
    "prefix": "This book",
    "suffix": ".",
    "answer": "is worth reading",
    "alternatives": [
      "is worth reading"
    ]
  },
  {
    "id": 18,
    "original": "It’s useful to visit that old museum.",
    "keyword": "WORTH",
    "prefix": "That old museum",
    "suffix": ".",
    "answer": "is worth visiting",
    "alternatives": [
      "is worth visiting"
    ]
  },
  {
    "id": 19,
    "original": "It’s useless to wait for him any longer.",
    "keyword": "POINT",
    "prefix": "There is",
    "suffix": "for him any longer.",
    "answer": "no point in waiting",
    "alternatives": [
      "no point in waiting"
    ]
  },
  {
    "id": 20,
    "original": "There’s no use in arguing with her about this.",
    "keyword": "POINT",
    "prefix": "There is",
    "suffix": "with her about this.",
    "answer": "no point in arguing",
    "alternatives": [
      "no point in arguing"
    ]
  },
  {
    "id": 21,
    "original": "I’m really excited about seeing you next week.",
    "keyword": "FORWARD",
    "prefix": "I",
    "suffix": "you next week.",
    "answer": "look forward to seeing",
    "alternatives": [
      "look forward to seeing"
    ]
  },
  {
    "id": 22,
    "original": "She is excited about starting her new job.",
    "keyword": "FORWARD",
    "prefix": "She",
    "suffix": "her new job.",
    "answer": "looks forward to starting",
    "alternatives": [
      "looks forward to starting"
    ]
  },
  {
    "id": 23,
    "original": "He refused to pay the bill.",
    "keyword": "OBJECT",
    "prefix": "He",
    "suffix": "the bill.",
    "answer": "objected to paying",
    "alternatives": [
      "objected to paying"
    ]
  },
  {
    "id": 24,
    "original": "They were against the idea of moving.",
    "keyword": "OBJECT",
    "prefix": "They",
    "suffix": "moving.",
    "answer": "objected to",
    "alternatives": [
      "objected to"
    ]
  },
  {
    "id": 25,
    "original": "She demanded that we leave immediately.",
    "keyword": "INSIST",
    "prefix": "She",
    "suffix": "immediately.",
    "answer": "insisted on our leaving",
    "alternatives": [
      "insisted on our leaving",
      "insisted on leaving"
    ]
  },
  {
    "id": 26,
    "original": "He demanded to speak to the manager.",
    "keyword": "INSIST",
    "prefix": "He",
    "suffix": "to the manager.",
    "answer": "insisted on speaking",
    "alternatives": [
      "insisted on speaking"
    ]
  },
  {
    "id": 27,
    "original": "I’m sorry that I was late.",
    "keyword": "APOLOGISE",
    "prefix": "I",
    "suffix": "late.",
    "answer": "apologise for being",
    "alternatives": [
      "apologise for being",
      "apologize for being"
    ]
  },
  {
    "id": 28,
    "original": "She said sorry for breaking the vase.",
    "keyword": "APOLOGISE",
    "prefix": "She",
    "suffix": "the vase.",
    "answer": "apologised for breaking",
    "alternatives": [
      "apologised for breaking",
      "apologized for breaking"
    ]
  },
  {
    "id": 29,
    "original": "They said he was responsible for the mistake.",
    "keyword": "BLAME",
    "prefix": "They",
    "suffix": "the mistake.",
    "answer": "blamed him for",
    "alternatives": [
      "blamed him for"
    ]
  },
  {
    "id": 30,
    "original": "She said I caused the accident.",
    "keyword": "BLAME",
    "prefix": "She",
    "suffix": "the accident.",
    "answer": "blamed me for",
    "alternatives": [
      "blamed me for"
    ]
  },
  {
    "id": 31,
    "original": "They said he had stolen the money.",
    "keyword": "ACCUSE",
    "prefix": "They",
    "suffix": "the money.",
    "answer": "accused him of stealing",
    "alternatives": [
      "accused him of stealing"
    ]
  },
  {
    "id": 32,
    "original": "The police said she committed the crime.",
    "keyword": "ACCUSE",
    "prefix": "The police",
    "suffix": "the crime.",
    "answer": "accused her of committing",
    "alternatives": [
      "accused her of committing"
    ]
  },
  {
    "id": 33,
    "original": "We told him he had done well in the exam.",
    "keyword": "CONGRATULATE",
    "prefix": "We",
    "suffix": "well in the exam.",
    "answer": "congratulated him on doing",
    "alternatives": [
      "congratulated him on doing"
    ]
  },
  {
    "id": 34,
    "original": "Everyone told her she sang beautifully.",
    "keyword": "CONGRATULATE",
    "prefix": "Everyone",
    "suffix": "beautifully.",
    "answer": "congratulated her on singing",
    "alternatives": [
      "congratulated her on singing"
    ]
  },
  {
    "id": 35,
    "original": "I found it difficult to understand the lecture.",
    "keyword": "DIFFICULTY",
    "prefix": "I",
    "suffix": "the lecture.",
    "answer": "had difficulty understanding",
    "alternatives": [
      "had difficulty understanding",
      "had difficulty in understanding"
    ]
  },
  {
    "id": 36,
    "original": "She found it hard to solve the problem.",
    "keyword": "DIFFICULTY",
    "prefix": "She",
    "suffix": "the problem.",
    "answer": "had difficulty solving",
    "alternatives": [
      "had difficulty solving",
      "had difficulty in solving"
    ]
  },
  {
    "id": 37,
    "original": "He found it hard to sleep last night.",
    "keyword": "TROUBLE",
    "prefix": "He",
    "suffix": "last night.",
    "answer": "had trouble sleeping",
    "alternatives": [
      "had trouble sleeping"
    ]
  },
  {
    "id": 38,
    "original": "They found it difficult to find a taxi.",
    "keyword": "TROUBLE",
    "prefix": "They",
    "suffix": "a taxi.",
    "answer": "had trouble finding",
    "alternatives": [
      "had trouble finding"
    ]
  },
  {
    "id": 39,
    "original": "You should use this opportunity.",
    "keyword": "ADVANTAGE",
    "prefix": "You should",
    "suffix": "this opportunity.",
    "answer": "take advantage of",
    "alternatives": [
      "take advantage of"
    ]
  },
  {
    "id": 40,
    "original": "She used the chance to improve her English.",
    "keyword": "ADVANTAGE",
    "prefix": "She",
    "suffix": "to improve her English.",
    "answer": "took advantage of the chance",
    "alternatives": [
      "took advantage of the chance"
    ]
  },
  {
    "id": 41,
    "original": "He was finally able to adjust to the new working conditions.",
    "keyword": "SWING",
    "prefix": "He finally",
    "suffix": "the new working conditions.",
    "answer": "got into the swing of",
    "alternatives": [
      "got into the swing of"
    ]
  },
  {
    "id": 42,
    "original": "It took me a long time to adapt to the new school.",
    "keyword": "SWING",
    "prefix": "It took me a long time to",
    "suffix": "the new school.",
    "answer": "get into the swing of",
    "alternatives": [
      "get into the swing of"
    ]
  },
  {
    "id": 43,
    "original": "It’s probable that she will win the prize.",
    "keyword": "LIKELY",
    "prefix": "She",
    "suffix": "the prize.",
    "answer": "is likely to win",
    "alternatives": [
      "is likely to win"
    ]
  },
  {
    "id": 44,
    "original": "The team will probably lose the match.",
    "keyword": "LIKELY",
    "prefix": "The team",
    "suffix": "the match.",
    "answer": "is likely to lose",
    "alternatives": [
      "is likely to lose"
    ]
  },
  {
    "id": 45,
    "original": "I’m sure he will succeed.",
    "keyword": "BOUND",
    "prefix": "He",
    "suffix": "succeed.",
    "answer": "is bound to",
    "alternatives": [
      "is bound to"
    ]
  },
  {
    "id": 46,
    "original": "The plan will certainly fail.",
    "keyword": "BOUND",
    "prefix": "The plan",
    "suffix": "fail.",
    "answer": "is bound to",
    "alternatives": [
      "is bound to"
    ]
  },
  {
    "id": 47,
    "original": "People believe that he is a good doctor.",
    "keyword": "SUPPOSED",
    "prefix": "He",
    "suffix": "a good doctor.",
    "answer": "is supposed to be",
    "alternatives": [
      "is supposed to be"
    ]
  },
  {
    "id": 48,
    "original": "You should arrive at 8 o’clock.",
    "keyword": "SUPPOSED",
    "prefix": "You",
    "suffix": "at 8 o’clock.",
    "answer": "are supposed to arrive",
    "alternatives": [
      "are supposed to arrive"
    ]
  },
  {
    "id": 49,
    "original": "She is not accustomed to getting up early.",
    "keyword": "USED",
    "prefix": "She is not",
    "suffix": "getting up early.",
    "answer": "used to",
    "alternatives": [
      "used to"
    ]
  },
  {
    "id": 50,
    "original": "I have adapted to living in a big city.",
    "keyword": "USED",
    "prefix": "I have",
    "suffix": "living in a big city.",
    "answer": "got used to",
    "alternatives": [
      "got used to",
      "gotten used to"
    ]
  },
  {
    "id": 51,
    "original": "Although it rained heavily, we went out.",
    "keyword": "SPITE",
    "prefix": "We went out",
    "suffix": "the heavy rain.",
    "answer": "in spite of",
    "alternatives": [
      "in spite of"
    ]
  },
  {
    "id": 52,
    "original": "Even though he was tired, he continued working.",
    "keyword": "SPITE",
    "prefix": "He continued working",
    "suffix": "his tiredness.",
    "answer": "in spite of",
    "alternatives": [
      "in spite of"
    ]
  },
  {
    "id": 53,
    "original": "He was late because of the traffic jam.",
    "keyword": "RESULT",
    "prefix": "He was late",
    "suffix": "the traffic jam.",
    "answer": "as a result of",
    "alternatives": [
      "as a result of"
    ]
  },
  {
    "id": 54,
    "original": "The flight was delayed because of the bad weather.",
    "keyword": "RESULT",
    "prefix": "The flight was delayed",
    "suffix": "the bad weather.",
    "answer": "as a result of",
    "alternatives": [
      "as a result of"
    ]
  },
  {
    "id": 55,
    "original": "She studied hard so that she could pass the exam.",
    "keyword": "ORDER",
    "prefix": "She studied hard",
    "suffix": "pass the exam.",
    "answer": "in order to",
    "alternatives": [
      "in order to"
    ]
  },
  {
    "id": 56,
    "original": "He left early so that he would not miss the train.",
    "keyword": "ORDER",
    "prefix": "He left early",
    "suffix": "miss the train.",
    "answer": "in order not to",
    "alternatives": [
      "in order not to"
    ]
  },
  {
    "id": 57,
    "original": "Bring an umbrella because it might rain.",
    "keyword": "CASE",
    "prefix": "Bring an umbrella",
    "suffix": "it rains.",
    "answer": "in case",
    "alternatives": [
      "in case"
    ]
  },
  {
    "id": 58,
    "original": "Take some money because you might need it.",
    "keyword": "CASE",
    "prefix": "Take some money",
    "suffix": "you need it.",
    "answer": "in case",
    "alternatives": [
      "in case"
    ]
  },
  {
    "id": 59,
    "original": "Everyone came to the party except Tom.",
    "keyword": "EXCEPTION",
    "prefix": "Everyone came to the party",
    "suffix": "Tom.",
    "answer": "with the exception of",
    "alternatives": [
      "with the exception of"
    ]
  },
  {
    "id": 60,
    "original": "All the students passed except Mai.",
    "keyword": "EXCEPTION",
    "prefix": "All the students passed",
    "suffix": "Mai.",
    "answer": "with the exception of",
    "alternatives": [
      "with the exception of"
    ]
  },
  {
    "id": 61,
    "original": "This car is more expensive than that one.",
    "keyword": "COMPARISON",
    "prefix": "This car is more expensive",
    "suffix": "that one.",
    "answer": "in comparison with",
    "alternatives": [
      "in comparison with",
      "in comparison to"
    ]
  },
  {
    "id": 62,
    "original": "Her results are better than last year’s.",
    "keyword": "COMPARISON",
    "prefix": "Her results are better",
    "suffix": "last year’s.",
    "answer": "in comparison with",
    "alternatives": [
      "in comparison with",
      "in comparison to"
    ]
  },
  {
    "id": 63,
    "original": "I am writing about your recent application.",
    "keyword": "REGARD",
    "prefix": "I am writing",
    "suffix": "your recent application.",
    "answer": "with regard to",
    "alternatives": [
      "with regard to",
      "in regard to"
    ]
  },
  {
    "id": 64,
    "original": "We need to discuss the new plan.",
    "keyword": "REGARD",
    "prefix": "We need to talk",
    "suffix": "the new plan.",
    "answer": "with regard to",
    "alternatives": [
      "with regard to"
    ]
  },
  {
    "id": 65,
    "original": "People often assume that he is rich.",
    "keyword": "GRANTED",
    "prefix": "People often",
    "suffix": "that he is rich.",
    "answer": "take it for granted",
    "alternatives": [
      "take it for granted"
    ]
  },
  {
    "id": 66,
    "original": "Don’t assume that I will always help you.",
    "keyword": "GRANTED",
    "prefix": "Don’t",
    "suffix": "that I will always help you.",
    "answer": "take it for granted",
    "alternatives": [
      "take it for granted"
    ]
  },
  {
    "id": 67,
    "original": "She participated in the competition.",
    "keyword": "PART",
    "prefix": "She",
    "suffix": "the competition.",
    "answer": "took part in",
    "alternatives": [
      "took part in"
    ]
  },
  {
    "id": 68,
    "original": "Many students joined the campaign.",
    "keyword": "PART",
    "prefix": "Many students",
    "suffix": "the campaign.",
    "answer": "took part in",
    "alternatives": [
      "took part in"
    ]
  },
  {
    "id": 69,
    "original": "Can you look after my cat while I’m away?",
    "keyword": "CARE",
    "prefix": "Can you",
    "suffix": "my cat while I’m away?",
    "answer": "take care of",
    "alternatives": [
      "take care of"
    ]
  },
  {
    "id": 70,
    "original": "She looks after her younger brother.",
    "keyword": "CARE",
    "prefix": "She",
    "suffix": "her younger brother.",
    "answer": "takes care of",
    "alternatives": [
      "takes care of"
    ]
  },
  {
    "id": 71,
    "original": "He didn’t pay attention to the warning.",
    "keyword": "NOTICE",
    "prefix": "He didn’t",
    "suffix": "the warning.",
    "answer": "take notice of",
    "alternatives": [
      "take notice of"
    ]
  },
  {
    "id": 72,
    "original": "Nobody paid attention to her complaint.",
    "keyword": "NOTICE",
    "prefix": "Nobody",
    "suffix": "her complaint.",
    "answer": "took notice of",
    "alternatives": [
      "took notice of"
    ]
  },
  {
    "id": 73,
    "original": "What he said was reasonable.",
    "keyword": "SENSE",
    "prefix": "What he said",
    "suffix": ".",
    "answer": "made sense",
    "alternatives": [
      "made sense"
    ]
  },
  {
    "id": 74,
    "original": "I can’t understand this explanation.",
    "keyword": "SENSE",
    "prefix": "I can’t",
    "suffix": "this explanation.",
    "answer": "make sense of",
    "alternatives": [
      "make sense of"
    ]
  },
  {
    "id": 75,
    "original": "She tried hard to finish the work on time.",
    "keyword": "EFFORT",
    "prefix": "She",
    "suffix": "to finish the work on time.",
    "answer": "made an effort",
    "alternatives": [
      "made an effort"
    ]
  },
  {
    "id": 76,
    "original": "You should try to improve your English.",
    "keyword": "EFFORT",
    "prefix": "You should",
    "suffix": "to improve your English.",
    "answer": "make an effort",
    "alternatives": [
      "make an effort"
    ]
  },
  {
    "id": 77,
    "original": "You should use this dictionary.",
    "keyword": "USE",
    "prefix": "You should",
    "suffix": "this dictionary.",
    "answer": "make use of",
    "alternatives": [
      "make use of"
    ]
  },
  {
    "id": 78,
    "original": "They used all the available resources.",
    "keyword": "USE",
    "prefix": "They",
    "suffix": "all the available resources.",
    "answer": "made use of",
    "alternatives": [
      "made use of"
    ]
  },
  {
    "id": 79,
    "original": "I want to eliminate these old clothes.",
    "keyword": "RID",
    "prefix": "I want to",
    "suffix": "these old clothes.",
    "answer": "get rid of",
    "alternatives": [
      "get rid of"
    ]
  },
  {
    "id": 80,
    "original": "She eliminated all the unnecessary files.",
    "keyword": "RID",
    "prefix": "She",
    "suffix": "all the unnecessary files.",
    "answer": "got rid of",
    "alternatives": [
      "got rid of"
    ]
  },
  {
    "id": 81,
    "original": "Please contact me when you arrive.",
    "keyword": "TOUCH",
    "prefix": "Please",
    "suffix": "me when you arrive.",
    "answer": "get in touch with",
    "alternatives": [
      "get in touch with"
    ]
  },
  {
    "id": 82,
    "original": "I contacted my old teacher last week.",
    "keyword": "TOUCH",
    "prefix": "I",
    "suffix": "my old teacher last week.",
    "answer": "got in touch with",
    "alternatives": [
      "got in touch with"
    ]
  },
  {
    "id": 83,
    "original": "She can solve this difficult problem.",
    "keyword": "CAPABLE",
    "prefix": "She",
    "suffix": "solving this difficult problem.",
    "answer": "is capable of",
    "alternatives": [
      "is capable of"
    ]
  },
  {
    "id": 84,
    "original": "He can complete the task alone.",
    "keyword": "CAPABLE",
    "prefix": "He",
    "suffix": "completing the task alone.",
    "answer": "is capable of",
    "alternatives": [
      "is capable of"
    ]
  },
  {
    "id": 85,
    "original": "I know about the new regulations.",
    "keyword": "AWARE",
    "prefix": "I",
    "suffix": "the new regulations.",
    "answer": "am aware of",
    "alternatives": [
      "am aware of"
    ]
  },
  {
    "id": 86,
    "original": "She didn’t know about the changes.",
    "keyword": "AWARE",
    "prefix": "She",
    "suffix": "the changes.",
    "answer": "was not aware of",
    "alternatives": [
      "was not aware of",
      "wasn't aware of"
    ]
  },
  {
    "id": 87,
    "original": "I’m bored with doing the same thing every day.",
    "keyword": "TIRED",
    "prefix": "I’m",
    "suffix": "doing the same thing every day.",
    "answer": "tired of",
    "alternatives": [
      "tired of"
    ]
  },
  {
    "id": 88,
    "original": "She’s bored with waiting for him.",
    "keyword": "TIRED",
    "prefix": "She’s",
    "suffix": "waiting for him.",
    "answer": "tired of",
    "alternatives": [
      "tired of"
    ]
  },
  {
    "id": 89,
    "original": "He really likes playing football.",
    "keyword": "KEEN",
    "prefix": "He",
    "suffix": "playing football.",
    "answer": "is keen on",
    "alternatives": [
      "is keen on"
    ]
  },
  {
    "id": 90,
    "original": "She really likes learning languages.",
    "keyword": "KEEN",
    "prefix": "She",
    "suffix": "learning languages.",
    "answer": "is keen on",
    "alternatives": [
      "is keen on"
    ]
  },
  {
    "id": 91,
    "original": "I’m curious about the new project.",
    "keyword": "INTERESTED",
    "prefix": "I’m",
    "suffix": "the new project.",
    "answer": "interested in",
    "alternatives": [
      "interested in"
    ]
  },
  {
    "id": 92,
    "original": "They are curious about space science.",
    "keyword": "INTERESTED",
    "prefix": "They are",
    "suffix": "space science.",
    "answer": "interested in",
    "alternatives": [
      "interested in"
    ]
  },
  {
    "id": 93,
    "original": "She can play the piano very well.",
    "keyword": "GOOD",
    "prefix": "She",
    "suffix": "playing the piano.",
    "answer": "is good at",
    "alternatives": [
      "is good at"
    ]
  },
  {
    "id": 94,
    "original": "He can’t cook at all.",
    "keyword": "BAD",
    "prefix": "He",
    "suffix": "cooking.",
    "answer": "is bad at",
    "alternatives": [
      "is bad at"
    ]
  },
  {
    "id": 95,
    "original": "He is the person in charge of the project.",
    "keyword": "RESPONSIBLE",
    "prefix": "He",
    "suffix": "the project.",
    "answer": "is responsible for",
    "alternatives": [
      "is responsible for"
    ]
  },
  {
    "id": 96,
    "original": "Who is in charge of this department?",
    "keyword": "RESPONSIBLE",
    "prefix": "Who",
    "suffix": "this department?",
    "answer": "is responsible for",
    "alternatives": [
      "is responsible for"
    ]
  },
  {
    "id": 97,
    "original": "The city is well-known for its historic buildings.",
    "keyword": "FAMOUS",
    "prefix": "The city",
    "suffix": "its historic buildings.",
    "answer": "is famous for",
    "alternatives": [
      "is famous for"
    ]
  },
  {
    "id": 98,
    "original": "This region is well-known for growing tea.",
    "keyword": "FAMOUS",
    "prefix": "This region",
    "suffix": "growing tea.",
    "answer": "is famous for",
    "alternatives": [
      "is famous for"
    ]
  },
  {
    "id": 99,
    "original": "This book is almost the same as that one.",
    "keyword": "SIMILAR",
    "prefix": "This book",
    "suffix": "that one.",
    "answer": "is similar to",
    "alternatives": [
      "is similar to"
    ]
  },
  {
    "id": 100,
    "original": "My opinion is not the same as yours.",
    "keyword": "DIFFERENT",
    "prefix": "My opinion",
    "suffix": "yours.",
    "answer": "is different from",
    "alternatives": [
      "is different from"
    ]
  },
  {
    "id": 101,
    "original": "She used two hours to finish the report.",
    "keyword": "SPEND",
    "prefix": "She",
    "suffix": "the report.",
    "answer": "spent two hours finishing",
    "alternatives": [
      "spent two hours finishing"
    ]
  },
  {
    "id": 102,
    "original": "Don’t use your time playing games all day.",
    "keyword": "WASTE",
    "prefix": "Don’t",
    "suffix": "playing games all day.",
    "answer": "waste your time",
    "alternatives": [
      "waste your time"
    ]
  },
  {
    "id": 103,
    "original": "She was occupied with preparing for the exam.",
    "keyword": "BUSY",
    "prefix": "She was",
    "suffix": "preparing for the exam.",
    "answer": "busy",
    "alternatives": [
      "busy"
    ]
  },
  {
    "id": 104,
    "original": "He was occupied with writing the report.",
    "keyword": "BUSY",
    "prefix": "He was",
    "suffix": "writing the report.",
    "answer": "busy",
    "alternatives": [
      "busy"
    ]
  },
  {
    "id": 105,
    "original": "He can’t speak English, and he certainly can’t speak French.",
    "keyword": "LET",
    "prefix": "He can’t speak English,",
    "suffix": "French.",
    "answer": "let alone",
    "alternatives": [
      "let alone"
    ]
  },
  {
    "id": 106,
    "original": "She can’t ride a bicycle, and she certainly can’t drive a car.",
    "keyword": "LET",
    "prefix": "She can’t ride a bicycle,",
    "suffix": "drive a car.",
    "answer": "let alone",
    "alternatives": [
      "let alone"
    ]
  },
  {
    "id": 107,
    "original": "You should go to bed now.",
    "keyword": "TIME",
    "prefix": "It’s",
    "suffix": "to bed.",
    "answer": "time you went",
    "alternatives": [
      "time you went"
    ]
  },
  {
    "id": 108,
    "original": "He should start studying now.",
    "keyword": "TIME",
    "prefix": "It’s",
    "suffix": "studying.",
    "answer": "time he started",
    "alternatives": [
      "time he started"
    ]
  },
  {
    "id": 109,
    "original": "You should leave now or you’ll miss the bus.",
    "keyword": "BETTER",
    "prefix": "You",
    "suffix": "now or you’ll miss the bus.",
    "answer": "had better leave",
    "alternatives": [
      "had better leave"
    ]
  },
  {
    "id": 110,
    "original": "She should apologise to him.",
    "keyword": "BETTER",
    "prefix": "She",
    "suffix": "to him.",
    "answer": "had better apologise",
    "alternatives": [
      "had better apologise",
      "had better apologize"
    ]
  },
  {
    "id": 111,
    "original": "I want to go out for a walk.",
    "keyword": "FEEL",
    "prefix": "I",
    "suffix": "out for a walk.",
    "answer": "feel like going",
    "alternatives": [
      "feel like going"
    ]
  },
  {
    "id": 112,
    "original": "She doesn’t want to eat anything.",
    "keyword": "FEEL",
    "prefix": "She doesn’t",
    "suffix": "anything.",
    "answer": "feel like eating",
    "alternatives": [
      "feel like eating"
    ]
  },
  {
    "id": 113,
    "original": "She is the person who manages this office.",
    "keyword": "CHARGE",
    "prefix": "She is",
    "suffix": "this office.",
    "answer": "in charge of",
    "alternatives": [
      "in charge of"
    ]
  },
  {
    "id": 114,
    "original": "Who manages the sales department?",
    "keyword": "CHARGE",
    "prefix": "Who is",
    "suffix": "the sales department?",
    "answer": "in charge of",
    "alternatives": [
      "in charge of"
    ]
  },
  {
    "id": 115,
    "original": "The room needs cleaning.",
    "keyword": "NEED",
    "prefix": "The room is",
    "suffix": "cleaning.",
    "answer": "in need of",
    "alternatives": [
      "in need of"
    ]
  },
  {
    "id": 116,
    "original": "The company needs more staff.",
    "keyword": "NEED",
    "prefix": "The company is",
    "suffix": "more staff.",
    "answer": "in need of",
    "alternatives": [
      "in need of"
    ]
  },
  {
    "id": 117,
    "original": "The building might collapse.",
    "keyword": "DANGER",
    "prefix": "The building is",
    "suffix": "collapsing.",
    "answer": "in danger of",
    "alternatives": [
      "in danger of"
    ]
  },
  {
    "id": 118,
    "original": "He might lose his job.",
    "keyword": "DANGER",
    "prefix": "He is",
    "suffix": "losing his job.",
    "answer": "in danger of",
    "alternatives": [
      "in danger of"
    ]
  },
  {
    "id": 119,
    "original": "Most people support the new law.",
    "keyword": "FAVOUR",
    "prefix": "Most people are",
    "suffix": "the new law.",
    "answer": "in favour of",
    "alternatives": [
      "in favour of",
      "in favor of"
    ]
  },
  {
    "id": 120,
    "original": "I support your decision.",
    "keyword": "FAVOUR",
    "prefix": "I am",
    "suffix": "your decision.",
    "answer": "in favour of",
    "alternatives": [
      "in favour of",
      "in favor of"
    ]
  },
  {
    "id": 121,
    "original": "Besides English, she also speaks French.",
    "keyword": "ADDITION",
    "prefix": "She speaks French",
    "suffix": "English.",
    "answer": "in addition to",
    "alternatives": [
      "in addition to"
    ]
  },
  {
    "id": 122,
    "original": "As well as the main course, we ordered dessert.",
    "keyword": "ADDITION",
    "prefix": "We ordered dessert",
    "suffix": "the main course.",
    "answer": "in addition to",
    "alternatives": [
      "in addition to"
    ]
  },
  {
    "id": 123,
    "original": "He succeeded by working extremely hard.",
    "keyword": "MEANS",
    "prefix": "He succeeded",
    "suffix": "working extremely hard.",
    "answer": "by means of",
    "alternatives": [
      "by means of"
    ]
  },
  {
    "id": 124,
    "original": "They escaped by using a secret tunnel.",
    "keyword": "MEANS",
    "prefix": "They escaped",
    "suffix": "a secret tunnel.",
    "answer": "by means of",
    "alternatives": [
      "by means of"
    ]
  },
  {
    "id": 125,
    "original": "Because of the current situation, we should wait.",
    "keyword": "VIEW",
    "prefix": "We should wait",
    "suffix": "the current situation.",
    "answer": "in view of",
    "alternatives": [
      "in view of"
    ]
  },
  {
    "id": 126,
    "original": "Because of his experience, he got the job.",
    "keyword": "VIEW",
    "prefix": "He got the job",
    "suffix": "his experience.",
    "answer": "in view of",
    "alternatives": [
      "in view of"
    ]
  },
  {
    "id": 127,
    "original": "We don’t have enough time.",
    "keyword": "SHORT",
    "prefix": "We are",
    "suffix": "time.",
    "answer": "short of",
    "alternatives": [
      "short of"
    ]
  },
  {
    "id": 128,
    "original": "The company doesn’t have enough money.",
    "keyword": "SHORT",
    "prefix": "The company is",
    "suffix": "money.",
    "answer": "short of",
    "alternatives": [
      "short of"
    ]
  },
  {
    "id": 129,
    "original": "I’m very tired of his complaints.",
    "keyword": "FED",
    "prefix": "I’m",
    "suffix": "his complaints.",
    "answer": "fed up with",
    "alternatives": [
      "fed up with"
    ]
  },
  {
    "id": 130,
    "original": "She’s very tired of waiting.",
    "keyword": "FED",
    "prefix": "She’s",
    "suffix": "waiting.",
    "answer": "fed up with",
    "alternatives": [
      "fed up with"
    ]
  },
  {
    "id": 131,
    "original": "I don’t intend to leave early.",
    "keyword": "INTENTION",
    "prefix": "I have",
    "suffix": "leaving early.",
    "answer": "no intention of",
    "alternatives": [
      "no intention of"
    ]
  },
  {
    "id": 132,
    "original": "She doesn’t intend to sell the house.",
    "keyword": "INTENTION",
    "prefix": "She has",
    "suffix": "selling the house.",
    "answer": "no intention of",
    "alternatives": [
      "no intention of"
    ]
  },
  {
    "id": 133,
    "original": "I don’t mind if you open the window.",
    "keyword": "OBJECTION",
    "prefix": "I have",
    "suffix": "your opening the window.",
    "answer": "no objection to",
    "alternatives": [
      "no objection to"
    ]
  },
  {
    "id": 134,
    "original": "She doesn’t mind if we use her car.",
    "keyword": "OBJECTION",
    "prefix": "She has",
    "suffix": "our using her car.",
    "answer": "no objection to",
    "alternatives": [
      "no objection to"
    ]
  },
  {
    "id": 135,
    "original": "He is unlikely to win the race.",
    "keyword": "CHANCE",
    "prefix": "He doesn’t",
    "suffix": "winning the race.",
    "answer": "stand a chance of",
    "alternatives": [
      "stand a chance of"
    ]
  },
  {
    "id": 136,
    "original": "They are unlikely to finish on time.",
    "keyword": "CHANCE",
    "prefix": "They don’t",
    "suffix": "finishing on time.",
    "answer": "stand a chance of",
    "alternatives": [
      "stand a chance of"
    ]
  },
  {
    "id": 137,
    "original": "It is extremely unlikely that the team will win.",
    "keyword": "ODDS",
    "prefix": "The",
    "suffix": "the team winning are very slim.",
    "answer": "odds of",
    "alternatives": [
      "odds of"
    ]
  },
  {
    "id": 138,
    "original": "It is very unlikely that she will accept the offer.",
    "keyword": "ODDS",
    "prefix": "The",
    "suffix": "her accepting the offer are low.",
    "answer": "odds of",
    "alternatives": [
      "odds of"
    ]
  },
  {
    "id": 139,
    "original": "I like coffee more than tea.",
    "keyword": "PREFER",
    "prefix": "I",
    "suffix": "tea.",
    "answer": "prefer coffee to",
    "alternatives": [
      "prefer coffee to"
    ]
  },
  {
    "id": 140,
    "original": "She likes swimming more than running.",
    "keyword": "PREFER",
    "prefix": "She",
    "suffix": "running.",
    "answer": "prefers swimming to",
    "alternatives": [
      "prefers swimming to"
    ]
  },
  {
    "id": 141,
    "original": "The noise stopped me from sleeping.",
    "keyword": "KEEP",
    "prefix": "The noise",
    "suffix": "sleeping.",
    "answer": "kept me from",
    "alternatives": [
      "kept me from"
    ]
  },
  {
    "id": 142,
    "original": "His injury stopped him from playing.",
    "keyword": "KEEP",
    "prefix": "His injury",
    "suffix": "playing.",
    "answer": "kept him from",
    "alternatives": [
      "kept him from"
    ]
  },
  {
    "id": 143,
    "original": "I told him not to swim in that river.",
    "keyword": "WARN",
    "prefix": "I",
    "suffix": "swimming in that river.",
    "answer": "warned him against",
    "alternatives": [
      "warned him against"
    ]
  },
  {
    "id": 144,
    "original": "They told us not to touch the wire.",
    "keyword": "WARN",
    "prefix": "They",
    "suffix": "touching the wire.",
    "answer": "warned us against",
    "alternatives": [
      "warned us against"
    ]
  },
  {
    "id": 145,
    "original": "She was grateful that he had helped her.",
    "keyword": "THANK",
    "prefix": "She",
    "suffix": "helping her.",
    "answer": "thanked him for",
    "alternatives": [
      "thanked him for"
    ]
  },
  {
    "id": 146,
    "original": "I am grateful that you came.",
    "keyword": "THANK",
    "prefix": "I",
    "suffix": "coming.",
    "answer": "thank you for",
    "alternatives": [
      "thank you for"
    ]
  },
  {
    "id": 147,
    "original": "Please excuse me for being late.",
    "keyword": "FORGIVE",
    "prefix": "Please",
    "suffix": "being late.",
    "answer": "forgive me for",
    "alternatives": [
      "forgive me for"
    ]
  },
  {
    "id": 148,
    "original": "She excused him for the mistake.",
    "keyword": "FORGIVE",
    "prefix": "She",
    "suffix": "the mistake.",
    "answer": "forgave him for",
    "alternatives": [
      "forgave him for"
    ]
  },
  {
    "id": 149,
    "original": "They said he was wrong to leave early.",
    "keyword": "CRITICISE",
    "prefix": "They",
    "suffix": "leaving early.",
    "answer": "criticised him for",
    "alternatives": [
      "criticised him for",
      "criticized him for"
    ]
  },
  {
    "id": 150,
    "original": "She said I was wrong to argue.",
    "keyword": "CRITICISE",
    "prefix": "She",
    "suffix": "arguing.",
    "answer": "criticised me for",
    "alternatives": [
      "criticised me for",
      "criticized me for"
    ]
  },
  {
    "id": 151,
    "original": "They said she had done excellent work.",
    "keyword": "PRAISE",
    "prefix": "They",
    "suffix": "her excellent work.",
    "answer": "praised her for",
    "alternatives": [
      "praised her for"
    ]
  },
  {
    "id": 152,
    "original": "The teacher said he had written a good essay.",
    "keyword": "PRAISE",
    "prefix": "The teacher",
    "suffix": "writing a good essay.",
    "answer": "praised him for",
    "alternatives": [
      "praised him for"
    ]
  },
  {
    "id": 153,
    "original": "You can trust him to help you.",
    "keyword": "DEPEND",
    "prefix": "You can",
    "suffix": "him to help you.",
    "answer": "depend on",
    "alternatives": [
      "depend on"
    ]
  },
  {
    "id": 154,
    "original": "She can trust her colleagues.",
    "keyword": "RELY",
    "prefix": "She can",
    "suffix": "her colleagues.",
    "answer": "rely on",
    "alternatives": [
      "rely on"
    ]
  },
  {
    "id": 155,
    "original": "Please focus on your work.",
    "keyword": "CONCENTRATE",
    "prefix": "Please",
    "suffix": "your work.",
    "answer": "concentrate on",
    "alternatives": [
      "concentrate on"
    ]
  },
  {
    "id": 156,
    "original": "He needs to focus on his studies.",
    "keyword": "CONCENTRATE",
    "prefix": "He needs to",
    "suffix": "his studies.",
    "answer": "concentrate on",
    "alternatives": [
      "concentrate on"
    ]
  },
  {
    "id": 157,
    "original": "Can you take care of the children?",
    "keyword": "AFTER",
    "prefix": "Can you",
    "suffix": "the children?",
    "answer": "look after",
    "alternatives": [
      "look after"
    ]
  },
  {
    "id": 158,
    "original": "I’m searching for my keys.",
    "keyword": "FOR",
    "prefix": "I’m",
    "suffix": "my keys.",
    "answer": "looking for",
    "alternatives": [
      "looking for"
    ]
  },
  {
    "id": 159,
    "original": "The police are investigating the case.",
    "keyword": "INTO",
    "prefix": "The police are",
    "suffix": "the case.",
    "answer": "looking into",
    "alternatives": [
      "looking into"
    ]
  },
  {
    "id": 160,
    "original": "He respects his father very much.",
    "keyword": "UP",
    "prefix": "He",
    "suffix": "his father.",
    "answer": "looks up to",
    "alternatives": [
      "looks up to"
    ]
  },
  {
    "id": 161,
    "original": "She considers poor people inferior.",
    "keyword": "DOWN",
    "prefix": "She",
    "suffix": "poor people.",
    "answer": "looks down on",
    "alternatives": [
      "looks down on"
    ]
  },
  {
    "id": 162,
    "original": "I drank tea rather than coffee.",
    "keyword": "INSTEAD",
    "prefix": "I drank tea",
    "suffix": "coffee.",
    "answer": "instead of",
    "alternatives": [
      "instead of"
    ]
  },
  {
    "id": 163,
    "original": "We used butter rather than margarine.",
    "keyword": "PLACE",
    "prefix": "We used butter",
    "suffix": "margarine.",
    "answer": "in place of",
    "alternatives": [
      "in place of"
    ]
  },
  {
    "id": 164,
    "original": "He got the job because of his experience.",
    "keyword": "VIRTUE",
    "prefix": "He got the job",
    "suffix": "his experience.",
    "answer": "by virtue of",
    "alternatives": [
      "by virtue of"
    ]
  },
  {
    "id": 165,
    "original": "She succeeded because of her hard work.",
    "keyword": "VIRTUE",
    "prefix": "She succeeded",
    "suffix": "her hard work.",
    "answer": "by virtue of",
    "alternatives": [
      "by virtue of"
    ]
  },
  {
    "id": 166,
    "original": "We changed the plan because of new information.",
    "keyword": "LIGHT",
    "prefix": "We changed the plan",
    "suffix": "new information.",
    "answer": "in the light of",
    "alternatives": [
      "in the light of"
    ]
  },
  {
    "id": 167,
    "original": "They reviewed the policy because of recent events.",
    "keyword": "LIGHT",
    "prefix": "They reviewed the policy",
    "suffix": "recent events.",
    "answer": "in the light of",
    "alternatives": [
      "in the light of"
    ]
  },
  {
    "id": 168,
    "original": "She can’t decide whether to go or not.",
    "keyword": "MIND",
    "prefix": "She can’t",
    "suffix": "whether to go or not.",
    "answer": "make up her mind",
    "alternatives": [
      "make up her mind"
    ]
  },
  {
    "id": 169,
    "original": "He finally decided to accept the offer.",
    "keyword": "MIND",
    "prefix": "He finally",
    "suffix": "to accept the offer.",
    "answer": "made up his mind",
    "alternatives": [
      "made up his mind"
    ]
  },
  {
    "id": 170,
    "original": "She became friendly with her new classmates.",
    "keyword": "FRIENDS",
    "prefix": "She",
    "suffix": "her new classmates.",
    "answer": "made friends with",
    "alternatives": [
      "made friends with"
    ]
  },
  {
    "id": 171,
    "original": "It’s easy for him to become friendly with others.",
    "keyword": "FRIENDS",
    "prefix": "It’s easy for him to",
    "suffix": "others.",
    "answer": "make friends with",
    "alternatives": [
      "make friends with"
    ]
  },
  {
    "id": 172,
    "original": "Can you create space for one more person?",
    "keyword": "ROOM",
    "prefix": "Can you",
    "suffix": "one more person?",
    "answer": "make room for",
    "alternatives": [
      "make room for"
    ]
  },
  {
    "id": 173,
    "original": "We need to create space for the new sofa.",
    "keyword": "ROOM",
    "prefix": "We need to",
    "suffix": "the new sofa.",
    "answer": "make room for",
    "alternatives": [
      "make room for"
    ]
  },
  {
    "id": 174,
    "original": "She was about to leave when the phone rang.",
    "keyword": "POINT",
    "prefix": "She was",
    "suffix": "leaving when the phone rang.",
    "answer": "on the point of",
    "alternatives": [
      "on the point of"
    ]
  },
  {
    "id": 175,
    "original": "The company was about to collapse.",
    "keyword": "POINT",
    "prefix": "The company was",
    "suffix": "collapsing.",
    "answer": "on the point of",
    "alternatives": [
      "on the point of"
    ]
  },
  {
    "id": 176,
    "original": "We haven’t got enough sugar.",
    "keyword": "SHORT",
    "prefix": "We are",
    "suffix": "sugar.",
    "answer": "short of",
    "alternatives": [
      "short of"
    ]
  },
  {
    "id": 177,
    "original": "I’m really bored with this weather.",
    "keyword": "FED",
    "prefix": "I’m really",
    "suffix": "this weather.",
    "answer": "fed up with",
    "alternatives": [
      "fed up with"
    ]
  },
  {
    "id": 178,
    "original": "It’s very unlikely that he will pass.",
    "keyword": "CHANCE",
    "prefix": "He doesn’t",
    "suffix": "passing.",
    "answer": "stand a chance of",
    "alternatives": [
      "stand a chance of"
    ]
  },
  {
    "id": 179,
    "original": "Don’t assume that everything will be easy.",
    "keyword": "GRANTED",
    "prefix": "Don’t",
    "suffix": "that everything will be easy.",
    "answer": "take it for granted",
    "alternatives": [
      "take it for granted"
    ]
  },
  {
    "id": 180,
    "original": "Although the weather was bad, they continued.",
    "keyword": "SPITE",
    "prefix": "They continued",
    "suffix": "the bad weather.",
    "answer": "in spite of",
    "alternatives": [
      "in spite of"
    ]
  }
];
