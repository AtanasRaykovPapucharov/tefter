/**
 * Seven questions about money, asked before the book and again after it.
 * The same questions both times, so the reader sees what the story taught.
 * The first five are the classic financial-literacy questions (interest,
 * inflation, diversification), the rest come from the book's own lessons.
 */
const L = (bg, en) => ({ bg, en })

export const QUIZ = [
  {
    id: 'compound',
    lesson: 'compound',
    q: L(
      'Влагаш 1000 € при 5% лихва годишно и не теглиш нищо. Колко ще имаш след две години?',
      'You put 1000 € in at 5% interest a year and take nothing out. How much will you have after two years?',
    ),
    options: [L('Точно 1100 €', 'Exactly 1100 €'), L('Повече от 1100 €', 'More than 1100 €'), L('По-малко от 1100 €', 'Less than 1100 €')],
    correct: 1,
    why: L('Втората година лихвата се смята и върху лихвата от първата: 1102,50 €.', 'In the second year interest is also paid on the first year’s interest: 1102.50 €.'),
  },
  {
    id: 'inflation',
    lesson: 'inflation',
    q: L(
      'Спестяванията ти носят 2% годишно, а цените растат с 4% годишно. Какво ще можеш да купиш с тях след година?',
      'Your savings earn 2% a year and prices rise 4% a year. What will they buy after a year?',
    ),
    options: [L('Повече от днес', 'More than today'), L('Колкото днес', 'The same as today'), L('По-малко от днес', 'Less than today')],
    correct: 2,
    why: L('Парите растат по-бавно от цените. Реалната доходност е около −2%.', 'The money grows slower than prices. The real return is about −2%.'),
  },
  {
    id: 'diversify',
    lesson: 'diversification',
    q: L('Кое обикновено е по-малко рисковано?', 'Which is usually less risky?'),
    options: [
      L('Акции на една-единствена компания', 'Shares of one single company'),
      L('Фонд с акции на стотици компании', 'A fund holding shares of hundreds of companies'),
      L('Двете са еднакво рискови', 'Both are equally risky'),
    ],
    correct: 1,
    why: L('Една лоша новина не може да срине стотици компании наведнъж.', 'One piece of bad news can’t sink hundreds of companies at once.'),
  },
  {
    id: 'fees',
    lesson: 'fundFees',
    q: L(
      'Два фонда носят еднаква доходност. Единият взима такса 0,2% годишно, другият 2%. Какво става за 20 години?',
      'Two funds earn the same return. One charges a 0.2% yearly fee, the other 2%. What happens over 20 years?',
    ),
    options: [
      L('Разликата е незначителна', 'The difference is negligible'),
      L('По-скъпият е по-добър, щом е по-скъп', 'The expensive one is better, since it costs more'),
      L('По-скъпата такса изяжда голяма част от печалбата', 'The higher fee eats a large part of the profit'),
    ],
    correct: 2,
    why: L('Таксата се плаща всяка година върху цялата сума и също се натрупва, но срещу теб.', 'The fee is paid every year on the whole amount, and it compounds too, against you.'),
  },
  {
    id: 'scam',
    lesson: 'ponzi',
    q: L(
      '„Гарантирани 10% на месец, а ако доведеш приятели, още повече.“ Какво е това?',
      '“Guaranteed 10% a month, and even more if you bring friends.” What is this?',
    ),
    options: [
      L('Добра сделка, ако приятел я препоръчва', 'A good deal if a friend recommends it'),
      L('Почти сигурна измама', 'Almost certainly a scam'),
      L('Нормална доходност за криптовалути', 'A normal return for crypto'),
    ],
    correct: 1,
    why: L('Гарантирана висока доходност и плащане за нови хора са белезите на пирамида.', 'Guaranteed high returns and pay for bringing new people are the marks of a pyramid.'),
  },
  {
    id: 'net',
    lesson: 'payslip',
    q: L('Предлагат ти работа за 1000 € брутна заплата. Колко ще получаваш на ръка?', 'You’re offered a job at 1000 € gross. How much will you take home?'),
    options: [L('1000 €', '1000 €'), L('По-малко от 1000 €', 'Less than 1000 €'), L('Повече от 1000 €', 'More than 1000 €')],
    correct: 1,
    why: L('От брутото се удържат осигуровки и данък. На ръка получаваш нетното.', 'Insurance and tax are taken from the gross. You take home the net.'),
  },
  {
    id: 'vat',
    lesson: 'vat',
    q: L('Книга струва 24 € с включен ДДС от 20%. Колко от цената е ДДС?', 'A book costs 24 € including 20% VAT. How much of the price is VAT?'),
    options: [L('4,80 €', '4.80 €'), L('4 €', '4 €'), L('2,40 €', '2.40 €')],
    correct: 1,
    why: L('Цената без ДДС е 24 ÷ 1,2 = 20 €, а ДДС е 20% от нея: 4 €.', 'The price before VAT is 24 ÷ 1.2 = 20 €, and VAT is 20% of that: 4 €.'),
  },
]

export const quizScore = (answers = []) => QUIZ.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0)
