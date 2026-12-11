type Stars = 1 | 2 | 3 | 4 | 5;

export type DemoGig = {
  owner: string;
  category: "design" | "tech" | "errands" | "photo" | "language" | "other";
  title: string;
  description: string;
  dollars: number;
  postedHoursAgo: number;
  worker?: string;
  acceptedAfterHours?: number;
  done?: {
    afterHours: number;
    ownerRates?: Stars;
    workerRates?: Stars;
  };
  cancelledAfterHours?: number;
};

const DAY = 24;

export const GIGS: DemoGig[] = [
  {
    owner: "aaliyah",
    category: "other",
    title: "Quiz me with flashcards for my A&P exam",
    description:
      "I have about 120 cards on Quizlet. Need someone to quiz me for an hour at the library, Thursday after 4 PM.",
    dollars: 12,
    postedHoursAgo: 2,
  },
  {
    owner: "ethan",
    category: "design",
    title: "Clean up the slides for my capstone presentation",
    description:
      "12 slides, content is done. Need consistent fonts, colors and a simple title slide. Due Monday.",
    dollars: 20,
    postedHoursAgo: 3,
  },
  {
    owner: "luis",
    category: "photo",
    title: "Photos of three dishes for my culinary portfolio",
    description:
      "Plated dishes, natural light, about 30 minutes. I'll cook, you shoot. Phone photos are fine if they look good.",
    dollars: 25,
    postedHoursAgo: 5,
  },
  {
    owner: "valeria",
    category: "errands",
    title: "Help me carry a mini fridge to my apartment",
    description:
      "Second floor, no elevator. It's about 10 minutes from campus. Saturday morning works best.",
    dollars: 15,
    postedHoursAgo: 7,
  },
  {
    owner: "camila",
    category: "language",
    title: "English practice before my job interview",
    description:
      "Mock interview in English, 45 minutes. I want to sound more natural answering common questions.",
    dollars: 15,
    postedHoursAgo: 20,
  },
  {
    owner: "jordan",
    category: "tech",
    title: "Set up Microsoft Office on my new laptop",
    description:
      "I have the student license but the install keeps failing. Should take 20 minutes for someone who knows it.",
    dollars: 8,
    postedHoursAgo: 1.5 * DAY,
  },
  {
    owner: "priya",
    category: "language",
    title: "French basics before a summer trip",
    description:
      "Greetings, ordering food, asking for directions. Two 30-minute sessions over video call.",
    dollars: 12,
    postedHoursAgo: 2 * DAY,
  },
  {
    owner: "marcus",
    category: "errands",
    title: "Pick up a print order from the library",
    description:
      "Poster for my project fair, already paid. Just need it brought to the student lounge by 2 PM.",
    dollars: 6,
    postedHoursAgo: 2.5 * DAY,
  },
  {
    owner: "daniel",
    category: "other",
    title: "Proofread my scholarship essay",
    description:
      "One page, 600 words. Looking for grammar and clarity, not a rewrite. Can share it as a Google Doc.",
    dollars: 12,
    postedHoursAgo: 3 * DAY,
  },
  {
    owner: "karen",
    category: "design",
    title: "Flyer for the spring volunteer fair",
    description:
      "One-page flyer for print and Instagram. I'll send the text and logos. Clean and readable is the goal.",
    dollars: 25,
    postedHoursAgo: 4 * DAY,
  },
  {
    owner: "daniel",
    category: "tech",
    title: "Set up dual monitors on my laptop",
    description:
      "One monitor works, the second one doesn't show anything. I have both cables.",
    dollars: 10,
    postedHoursAgo: 1.2 * DAY,
    worker: "marcus",
    acceptedAfterHours: 1,
  },
  {
    owner: "ethan",
    category: "other",
    title: "Teach me to make a budget in Google Sheets",
    description:
      "Monthly budget with categories and a simple chart. I want to understand it, not just get a template.",
    dollars: 10,
    postedHoursAgo: 2 * DAY,
    worker: "daniel",
    acceptedAfterHours: 3,
  },
  {
    owner: "aaliyah",
    category: "photo",
    title: "Headshot for my LinkedIn profile",
    description:
      "Outdoor, natural light, scrubs and business casual. 20 minutes near the main entrance.",
    dollars: 25,
    postedHoursAgo: 3 * DAY,
    worker: "priya",
    acceptedAfterHours: 2,
  },
  {
    owner: "daniel",
    category: "design",
    title: "Logo for my sneaker resale page",
    description:
      "Simple wordmark, black and white. I have a rough sketch and two fonts I like.",
    dollars: 30,
    postedHoursAgo: 40 * DAY,
    worker: "sofia",
    acceptedAfterHours: 2,
    done: { afterHours: 3 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "aaliyah",
    category: "design",
    title: "Make my resume fit on one page",
    description:
      "Nursing resume, two pages right now. Need a cleaner layout that keeps everything readable.",
    dollars: 15,
    postedHoursAgo: 33 * DAY,
    worker: "sofia",
    acceptedAfterHours: 1,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "ethan",
    category: "design",
    title: "Instagram post templates for the accounting club",
    description:
      "Three templates in Canva we can reuse for events. Club colors are navy and white.",
    dollars: 20,
    postedHoursAgo: 25 * DAY,
    worker: "sofia",
    acceptedAfterHours: 4,
    done: { afterHours: 2 * DAY, ownerRates: 4, workerRates: 5 },
  },
  {
    owner: "valeria",
    category: "design",
    title: "Cover page for my psychology research poster",
    description: "Title block and a simple visual. Poster prints at 24x36.",
    dollars: 15,
    postedHoursAgo: 18 * DAY,
    worker: "sofia",
    acceptedAfterHours: 2,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "luis",
    category: "design",
    title: "Simple menu design for a class pop-up",
    description:
      "One page, five dishes with prices. Rustic look, easy to read from a distance.",
    dollars: 18,
    postedHoursAgo: 9 * DAY,
    worker: "sofia",
    acceptedAfterHours: 1,
    done: { afterHours: 2 * DAY, ownerRates: 5, workerRates: 4 },
  },
  {
    owner: "daniel",
    category: "tech",
    title: "Wi-Fi keeps dropping on my Windows laptop",
    description:
      "Works on my phone, drops every few minutes on the laptop. Already restarted everything.",
    dollars: 10,
    postedHoursAgo: 35 * DAY,
    worker: "marcus",
    acceptedAfterHours: 1,
    done: { afterHours: 4, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "valeria",
    category: "tech",
    title: "Back up my phone photos to Google Drive",
    description:
      "About 3,000 photos. I want them safe before I reset my phone.",
    dollars: 8,
    postedHoursAgo: 28 * DAY,
    worker: "marcus",
    acceptedAfterHours: 3,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "camila",
    category: "tech",
    title: "Walk me through SQL joins before Friday's quiz",
    description:
      "I get the idea but mix up LEFT and INNER. One hour with examples would help a lot.",
    dollars: 15,
    postedHoursAgo: 20 * DAY,
    worker: "marcus",
    acceptedAfterHours: 2,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "aaliyah",
    category: "tech",
    title: "My laptop is really slow, can you take a look?",
    description:
      "It takes forever to open anything. I think it's full of junk from my last semester.",
    dollars: 12,
    postedHoursAgo: 14 * DAY,
    worker: "marcus",
    acceptedAfterHours: 5,
    done: { afterHours: 1 * DAY, ownerRates: 4, workerRates: 5 },
  },
  {
    owner: "jordan",
    category: "tech",
    title: "Connect my printer to the apartment Wi-Fi",
    description: "HP printer, it only works with a cable right now.",
    dollars: 8,
    postedHoursAgo: 6 * DAY,
    worker: "marcus",
    acceptedAfterHours: 1,
    done: { afterHours: 6, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "ethan",
    category: "errands",
    title: "Help me move boxes into my new apartment",
    description: "About 15 boxes and a small bookshelf. Ground floor.",
    dollars: 25,
    postedHoursAgo: 30 * DAY,
    worker: "jordan",
    acceptedAfterHours: 2,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "priya",
    category: "errands",
    title: "Assemble an IKEA desk",
    description: "MALM desk, still in the box. I have the tools.",
    dollars: 20,
    postedHoursAgo: 22 * DAY,
    worker: "jordan",
    acceptedAfterHours: 3,
    done: { afterHours: 1 * DAY, ownerRates: 4, workerRates: 5 },
  },
  {
    owner: "camila",
    category: "errands",
    title: "Return a package at the post office",
    description: "Already labeled. The post office is 5 minutes from campus.",
    dollars: 6,
    postedHoursAgo: 12 * DAY,
    worker: "jordan",
    acceptedAfterHours: 1,
    done: { afterHours: 5, ownerRates: 5, workerRates: 4 },
  },
  {
    owner: "valeria",
    category: "photo",
    title: "Photos at my sister's graduation dinner",
    description:
      "Small family dinner, about 15 people. Two hours on a Saturday evening.",
    dollars: 40,
    postedHoursAgo: 26 * DAY,
    worker: "priya",
    acceptedAfterHours: 4,
    done: { afterHours: 4 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "karen",
    category: "photo",
    title: "Short video of the fall resource fair",
    description: "60 seconds of clips we can post on social media.",
    dollars: 35,
    postedHoursAgo: 16 * DAY,
    worker: "priya",
    acceptedAfterHours: 2,
    done: { afterHours: 2 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "marcus",
    category: "language",
    title: "Spanish conversation practice, 30 minutes",
    description:
      "I'm at a basic level. Just want to practice talking without freezing.",
    dollars: 10,
    postedHoursAgo: 24 * DAY,
    worker: "valeria",
    acceptedAfterHours: 2,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "jordan",
    category: "language",
    title: "Practice my class presentation in English",
    description:
      "Ten-minute presentation. I want feedback on pace and clarity.",
    dollars: 12,
    postedHoursAgo: 10 * DAY,
    worker: "valeria",
    acceptedAfterHours: 1,
    done: { afterHours: 1 * DAY, ownerRates: 4, workerRates: 5 },
  },
  {
    owner: "sofia",
    category: "other",
    title: "Walk my dog during a long studio day",
    description:
      "Friendly golden retriever, 30-minute walk around 1 PM. I'll leave the leash with my roommate.",
    dollars: 12,
    postedHoursAgo: 15 * DAY,
    worker: "camila",
    acceptedAfterHours: 1,
    done: { afterHours: 6, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "luis",
    category: "other",
    title: "Help me study for my food safety certification",
    description: "Practice questions, about an hour. The exam is next week.",
    dollars: 10,
    postedHoursAgo: 8 * DAY,
    worker: "aaliyah",
    acceptedAfterHours: 3,
    done: { afterHours: 1 * DAY, ownerRates: 5, workerRates: 5 },
  },
  {
    owner: "camila",
    category: "errands",
    title: "Pick up a bookshelf from a Marketplace seller",
    description:
      "The seller is 10 minutes away and I don't have a car. It fits in an SUV.",
    dollars: 20,
    postedHoursAgo: 11 * DAY,
    cancelledAfterHours: 20,
  },
];
