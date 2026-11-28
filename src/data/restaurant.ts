export const restaurant = {
  name: "Surya",
  fullName: "Surya Indisches Restaurant",
  tagline: "Authentische indische Küche in Salzburg",
  address: {
    street: "Klessheimer Allee 78",
    city: "5020 Salzburg",
    country: "Österreich",
  },
  phone: "0662 422921",
  phoneHref: "tel:+43662422921",
  email: "info@surya-restaurant.at",
  hours: [
    { days: "Mittwoch – Montag", times: ["11:30 – 14:00 Uhr", "17:30 – 22:00 Uhr"] },
    { days: "Dienstag", times: ["Ruhetag"] },
  ],
  offer: "10 % Rabatt bei Abholung",
  rating: { score: "4.8", count: "250+", source: "Google Bewertungen" },
  chef: {
    name: "Sonia Sahani",
    role: "Chefköchin & Inhaberin",
    since: 2015,
    quote:
      "Kochen ist für mich wie Poesie – jede Zutat ein Wort, jedes Gericht eine Geschichte.",
  },
  orderUrl: "https://surya-restaurant.at/shop",
} as const;

export const reviews = [
  {
    text: "Das beste indische Restaurant in Salzburg! Die Currys sind authentisch und der Service ist erstklassig.",
    author: "Maria S.",
    when: "vor 2 Wochen",
  },
  {
    text: "Immer wieder gerne! Das Chicken Tikka Masala ist ein Traum und das Ambiente ist wunderschön.",
    author: "Thomas K.",
    when: "vor 1 Monat",
  },
  {
    text: "Fantastisches Essen und super freundliches Personal. Absolut empfehlenswert!",
    author: "Sarah M.",
    when: "vor 3 Wochen",
  },
];
