export type DemoPerson = {
  key: string;
  name: string;
  local: string;
  staff?: true;
  memberDaysAgo: number;
  avatarSeed: string;
  profile: {
    major: string;
    year: "freshman" | "sophomore" | "junior" | "senior" | "graduate" | null;
    goodAt: string[];
    hobbies: string[];
    funFact: string | null;
    about: string | null;
  };
};

export const PEOPLE: DemoPerson[] = [
  {
    key: "sofia",
    name: "Sofia Ramirez",
    local: "demo.sofia.ramirez",
    memberDaysAgo: 96,
    avatarSeed: "sofia-r",
    profile: {
      major: "Graphic Arts and Design",
      year: "junior",
      goodAt: ["Logo design", "Canva", "Photoshop"],
      hobbies: ["Film photography", "Salsa"],
      funFact: "I've designed menus for two local coffee shops.",
      about:
        "Design student who loves clean layouts. Happy to help with flyers, logos and slides. I usually reply the same day.",
    },
  },
  {
    key: "marcus",
    name: "Marcus Chen",
    local: "demo.marcus.chen",
    memberDaysAgo: 88,
    avatarSeed: "marcus-c",
    profile: {
      major: "Software Engineering",
      year: "senior",
      goodAt: ["Windows setup", "Python", "Wi-Fi fixes"],
      hobbies: ["Chess", "Cycling"],
      funFact: "I built my first PC at 13.",
      about:
        "Senior in Software Engineering. If your laptop is acting up or you're stuck on a concept, I can walk you through it.",
    },
  },
  {
    key: "daniel",
    name: "Daniel Ortiz",
    local: "demo.daniel.ortiz",
    memberDaysAgo: 74,
    avatarSeed: "daniel-o",
    profile: {
      major: "Business Administration",
      year: "senior",
      goodAt: ["Excel", "Presentations"],
      hobbies: ["Soccer", "Cooking"],
      funFact: "I run a small sneaker resale side business.",
      about:
        "Busy senior juggling classes and a part-time job, so I post gigs when I need an extra hand.",
    },
  },
  {
    key: "aaliyah",
    name: "Aaliyah Johnson",
    local: "demo.aaliyah.johnson",
    memberDaysAgo: 61,
    avatarSeed: "aaliyah-j",
    profile: {
      major: "Nursing",
      year: "sophomore",
      goodAt: ["Study guides", "Flashcards"],
      hobbies: ["Gospel choir", "Baking"],
      funFact: null,
      about:
        "Nursing student. Clinical days are long, so quick help means a lot.",
    },
  },
  {
    key: "valeria",
    name: "Valeria Gomez",
    local: "demo.valeria.gomez",
    memberDaysAgo: 55,
    avatarSeed: "valeria-g",
    profile: {
      major: "Psychology",
      year: "freshman",
      goodAt: ["Spanish", "Proofreading"],
      hobbies: ["Reading", "Yoga"],
      funFact: "I grew up speaking Spanish and English at home.",
      about:
        "Native Spanish speaker. I like helping people practice conversation without pressure.",
    },
  },
  {
    key: "jordan",
    name: "Jordan Williams",
    local: "demo.jordan.williams",
    memberDaysAgo: 49,
    avatarSeed: "jordan-w",
    profile: {
      major: "Criminal Justice",
      year: "sophomore",
      goodAt: ["Moving", "Furniture assembly"],
      hobbies: ["Basketball", "Gym"],
      funFact: "I can assemble an IKEA desk without the manual.",
      about: "Strong arms, own a truck, free most afternoons.",
    },
  },
  {
    key: "priya",
    name: "Priya Patel",
    local: "demo.priya.patel",
    memberDaysAgo: 43,
    avatarSeed: "priya-p",
    profile: {
      major: "Information Technology",
      year: "junior",
      goodAt: ["Photography", "Video editing", "Lightroom"],
      hobbies: ["Travel", "Hiking"],
      funFact: "I shoot all my photos on a 10-year-old Canon.",
      about:
        "IT student by day, photographer by weekend. Headshots, events and short videos.",
    },
  },
  {
    key: "ethan",
    name: "Ethan Brooks",
    local: "demo.ethan.brooks",
    memberDaysAgo: 37,
    avatarSeed: "ethan-b",
    profile: {
      major: "Accounting",
      year: "graduate",
      goodAt: ["Budgets", "Google Sheets"],
      hobbies: ["Running"],
      funFact: null,
      about: "Grad student in Accounting. Numbers are my thing.",
    },
  },
  {
    key: "camila",
    name: "Camila Torres",
    local: "demo.camila.torres",
    memberDaysAgo: 30,
    avatarSeed: "camila-t",
    profile: {
      major: "Sports Medicine",
      year: "junior",
      goodAt: ["Dog walking", "Errands"],
      hobbies: ["Beach volleyball", "Dogs"],
      funFact: "My dog has more Instagram followers than I do.",
      about: null,
    },
  },
  {
    key: "luis",
    name: "Luis Hernandez",
    local: "demo.luis.hernandez",
    memberDaysAgo: 21,
    avatarSeed: "luis-h",
    profile: {
      major: "Culinary Arts",
      year: "freshman",
      goodAt: [],
      hobbies: ["Cooking", "Music"],
      funFact: null,
      about: null,
    },
  },
  {
    key: "karen",
    name: "Karen Mitchell",
    local: "demo.karen.mitchell",
    staff: true,
    memberDaysAgo: 80,
    avatarSeed: "karen-m",
    profile: {
      major: "Student Services",
      year: null,
      goodAt: ["Event planning"],
      hobbies: ["Gardening"],
      funFact: null,
      about:
        "I work in Student Services and sometimes post small jobs for campus events.",
    },
  },
];
