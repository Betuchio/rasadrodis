import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const questions = [
  {
    text: 'რომელი ქვეყნის დედაქალაქია რეიკიავიკი?',
    answer: 'ისლანდია',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'რა ჰქვია ყველაზე დიდ ოკეანეს დედამიწაზე?',
    answer: 'წყნარი ოკეანე',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'ვინ დაწერა "ვეფხისტყაოსანი"?',
    answer: 'შოთა რუსთაველი',
    category: 'ლიტერატურა',
    difficulty: 1,
  },
  {
    text: 'რომელი ქიმიური ელემენტის სიმბოლოა Au?',
    answer: 'ოქრო',
    category: 'მეცნიერება',
    difficulty: 1,
  },
  {
    text: 'რომელ წელს გამოცხადდა საქართველოს დამოუკიდებლობა (პირველი რესპუბლიკა)?',
    answer: '1918',
    category: 'ისტორია',
    difficulty: 2,
  },
  {
    text: 'რა ჰქვია ადამიანის სხეულის ყველაზე დიდ ორგანოს?',
    answer: 'კანი',
    category: 'მეცნიერება',
    difficulty: 1,
  },
  {
    text: 'რომელი პლანეტა არის მზის სისტემაში ყველაზე დიდი?',
    answer: 'იუპიტერი',
    category: 'მეცნიერება',
    difficulty: 1,
  },
  {
    text: 'რა ენაზე არის დაწერილი "ილიადა" და "ოდისეა"?',
    answer: 'ძველ ბერძნულად',
    category: 'ლიტერატურა',
    difficulty: 2,
  },
  {
    text: 'რომელი მდინარე გაედინება ლონდონში?',
    answer: 'ტემზა',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'რამდენი კბილი აქვს ზრდასრულ ადამიანს?',
    answer: '32',
    category: 'მეცნიერება',
    difficulty: 1,
  },
  {
    text: 'ვინ აღმოაჩინა პენიცილინი?',
    answer: 'ალექსანდერ ფლემინგი',
    category: 'მეცნიერება',
    difficulty: 2,
  },
  {
    text: 'რომელი ქვეყნის დროშა არის მსოფლიოში ერთადერთი არამართკუთხა ფორმის?',
    answer: 'ნეპალი',
    category: 'გეოგრაფია',
    difficulty: 2,
  },
  {
    text: 'რომელ წელს დაეშვა ადამიანი პირველად მთვარეზე?',
    answer: '1969',
    category: 'ისტორია',
    difficulty: 1,
  },
  {
    text: 'რა ჰქვია მსოფლიოს ყველაზე მაღალ მთას?',
    answer: 'ევერესტი',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'რომელ ქალაქში მდებარეობს კოლიზეუმი?',
    answer: 'რომი',
    category: 'ისტორია',
    difficulty: 1,
  },
  {
    text: 'რამდენი სიმბოლოა ქართულ ანბანში?',
    answer: '33',
    category: 'კულტურა',
    difficulty: 1,
  },
  {
    text: 'რომელი ცხოველი არის ყველაზე სწრაფი ხმელეთზე?',
    answer: 'გეპარდი',
    category: 'ბუნება',
    difficulty: 1,
  },
  {
    text: 'რა ჰქვია ფიზიკის კანონს, რომლის მიხედვითაც ყოველ მოქმედებას აქვს თანაბარი და საპირისპირო რეაქცია?',
    answer: 'ნიუტონის მესამე კანონი',
    category: 'მეცნიერება',
    difficulty: 2,
  },
  {
    text: 'რომელი ქვეყნის სასმელია საკე?',
    answer: 'იაპონია',
    category: 'კულტურა',
    difficulty: 1,
  },
  {
    text: 'ვინ დახატა "მონა ლიზა"?',
    answer: 'ლეონარდო და ვინჩი',
    category: 'ხელოვნება',
    difficulty: 1,
  },
  {
    text: 'რა არის Pi (პი) რიცხვის მნიშვნელობა ორ ათწილადამდე?',
    answer: '3.14',
    category: 'მათემატიკა',
    difficulty: 1,
  },
  {
    text: 'რომელ კონტინენტზე მდებარეობს სახარის უდაბნო?',
    answer: 'აფრიკა',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'რა ჰქვია ნივთიერებას, რომელიც მცენარეებს მწვანე ფერს აძლევს?',
    answer: 'ქლოროფილი',
    category: 'მეცნიერება',
    difficulty: 2,
  },
  {
    text: 'რომელ წელს დაიწყო პირველი მსოფლიო ომი?',
    answer: '1914',
    category: 'ისტორია',
    difficulty: 2,
  },
  {
    text: 'რომელი ლითონი არის ყველაზე მძიმე?',
    answer: 'ოსმიუმი',
    category: 'მეცნიერება',
    difficulty: 3,
  },
  {
    text: 'რა ჰქვია საქართველოს ყველაზე გრძელ მდინარეს?',
    answer: 'მტკვარი',
    category: 'გეოგრაფია',
    difficulty: 1,
  },
  {
    text: 'რომელი მუსიკოსმა შექმნა "მეცხრე სიმფონია" სიყრუის მდგომარეობაში?',
    answer: 'ლუდვიგ ვან ბეთჰოვენი',
    category: 'ხელოვნება',
    difficulty: 2,
  },
  {
    text: 'რამდენი გვერდი აქვს კუბს?',
    answer: '6',
    category: 'მათემატიკა',
    difficulty: 1,
  },
  {
    text: 'რომელი ელემენტი შეადგენს ატმოსფეროს ყველაზე დიდ ნაწილს?',
    answer: 'აზოტი',
    category: 'მეცნიერება',
    difficulty: 2,
  },
  {
    text: 'რომელი ქართველი მეფე გააერთიანა საქართველო?',
    answer: 'დავით აღმაშენებელი',
    category: 'ისტორია',
    difficulty: 2,
  },
];

async function main() {
  console.log('Seeding questions...');

  for (const q of questions) {
    await prisma.question.create({ data: q });
  }

  console.log(`Seeded ${questions.length} questions.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
