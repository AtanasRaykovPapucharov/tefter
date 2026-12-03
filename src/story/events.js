/**
 * End-of-month event cards. One is drawn per month (never the same twice).
 * `if` limits when a card can appear; `options` lets the reader decide.
 */
import { L } from './helpers.js'

export const EVENTS = [
  {
    id: 'schoolStart',
    icon: 'backpack',
    title: L('Училищата започват', 'School starts'),
    text: L(
      'Родители търсят задължителните книги за лятото. Който има заглавията на рафта, печели.',
      'Parents hunt for the required summer reading. Whoever has the titles on the shelf wins.',
    ),
    if: { minShop: { stock: 50 } },
    effects: { cash: 220, shop: { stock: -10 }, ledger: L('Учебни книги', 'School books') },
  },
  {
    id: 'emptyShelves',
    icon: 'remove_shopping_cart',
    title: L('Празни рафтове', 'Empty shelves'),
    text: L(
      'Клиентите питат за нови книги, а рафтовете са полупразни. Някои си тръгват с празни ръце и не се връщат.',
      'Customers ask for new books, but the shelves are half empty. Some leave empty-handed and don’t come back.',
    ),
    weight: 3,
    if: { maxShop: { stock: 40 } },
    effects: { shop: { customers: -12, reputation: -5 } },
  },
  {
    id: 'onlineSale',
    icon: 'local_offer',
    title: L('Разпродажба онлайн', 'Online sale'),
    text: L(
      'Големият онлайн магазин пуска −30% на всичко. Част от клиентите отиват там.',
      'The big online store runs −30% on everything. Some customers go there.',
    ),
    effects: { cash: -120, shop: { customers: -5 }, ledger: L('Загубени продажби', 'Lost sales') },
  },
  {
    id: 'loyalCustomers',
    icon: 'favorite',
    title: L('Верните клиенти', 'Loyal customers'),
    text: L(
      'Онлайн магазинът пуска разпродажба, но редовните клиенти остават. „Тук някой ни познава по име“, казва една баба.',
      'The online store runs a sale, but the regulars stay. “Here someone knows us by name,” says one grandmother.',
    ),
    if: { minShop: { reputation: 50 } },
    weight: 2,
    effects: { shop: { reputation: 3 } },
  },
  {
    id: 'leak',
    icon: 'water_drop',
    title: L('Отново тече', 'Leaking again'),
    text: L(
      'Старата тръба в банята се спуква. Водопроводчикът иска 120 €.',
      'The old pipe in the washroom bursts. The plumber wants 120 €.',
    ),
    effects: { cash: -120, ledger: L('Водопроводчик', 'Plumber') },
  },
  // The autumn storm: the same night, two very different mornings
  {
    id: 'storm',
    art: 'storm',
    icon: 'thunderstorm',
    lesson: 'insurance',
    if: { notFlag: 'insured' },
    title: L('Бурята', 'The storm'),
    text: L(
      'През нощта градушка счупва витрината. Дъждът намокря два рафта книги. Нова витрина и подмокрени книги: 200 € и празни рафтове.',
      'In the night hail breaks the shop window. The rain soaks two shelves of books. A new window and wet books: 200 € and empty shelves.',
    ),
    effects: { cash: -200, shop: { stock: -15 }, ledger: L('Буря: нова витрина', 'Storm: a new window') },
  },
  {
    id: 'stormInsured',
    art: 'stormInsured',
    icon: 'thunderstorm',
    lesson: 'insurance',
    if: { flag: 'insured' },
    title: L('Бурята', 'The storm'),
    text: L(
      'През нощта градушка счупва витрината и намокря книги. Нела звъни на застрахователя. Той покрива щетата, а тя плаща само самоучастието от 40 €.',
      'In the night hail breaks the shop window and soaks some books. Nella calls the insurer. It covers the damage, and she pays only the 40 € excess.',
    ),
    effects: { cash: -40, ledger: L('Буря: самоучастие', 'Storm: the excess') },
  },
  {
    id: 'teacherOrder',
    icon: 'school',
    title: L('Поръчка от учителка', 'An order from a teacher'),
    text: L(
      'Учителката по литература поръчва 25 книги за класа си. „Чух, че при вас се отнасят сериозно към четенето.“',
      'The literature teacher orders 25 books for her class. “I heard you take reading seriously here.”',
    ),
    if: { minShop: { reputation: 40 } },
    effects: { cash: 260, shop: { stock: -8, reputation: 3 }, ledger: L('Поръчка за клас', 'Class order') },
  },
  {
    id: 'electricity',
    icon: 'bolt',
    title: L('Токът поскъпва', 'Electricity goes up'),
    text: L(
      'Новата сметка за ток е по-висока, и така ще остане. Постоянните разходи растат с 20 € на месец.',
      'The new electricity bill is higher, and it will stay that way. Fixed costs rise by 20 € a month.',
    ),
    effects: { shop: { utilities: 20 } },
  },
  {
    id: 'phishing',
    art: 'phishing',
    icon: 'sms_failed',
    lesson: 'phishing',
    title: L('SMS от „банката“', 'A text from “the bank”'),
    text: L(
      '„Сметката ви е блокирана. Потвърдете данните си тук: bnk-sigurnost.info“. Изглежда спешно и истинско.',
      '“Your account has been blocked. Confirm your details here: bnk-security.info”. It looks urgent and real.',
    ),
    options: [
      {
        text: L('Влез и въведи данните', 'Open it and enter your details'),
        // they take up to 150 € of what they can reach: the fund first, then the drawer.
        // (Never more than is there: a thief doesn't leave you an overdraft.)
        effects: (v, s) => {
          const fromFund = Math.min(150, Math.max(0, s.savings || 0))
          const fromCash = Math.min(150 - fromFund, Math.max(0, s.cash || 0))
          return {
            savings: -fromFund,
            cash: -fromCash,
            flags: { phished: true, phishedAmount: fromFund + fromCash },
            ledger: L('Откраднати от измамници', 'Stolen by fraudsters'),
          }
        },
        result: L(
          'На следващия ден от сметките липсват пари. Банката обяснява, че никога не праща такива връзки.',
          'The next day money is missing from the accounts. The bank explains it never sends links like that.',
        ),
      },
      {
        text: L('Не натискай нищо, обади се на банката', 'Don’t tap anything, call the bank'),
        effects: { knowledge: 1, flags: { phishSafe: true } },
        result: L(
          '„Не сме ви писали ние“, казват от банката. „Браво, че се обадихте.“',
          '“That wasn’t us,” the bank says. “Well done for calling.”',
        ),
      },
    ],
  },
  {
    id: 'bookFair',
    icon: 'storefront',
    title: L('Панаир на книгата', 'Book fair'),
    text: L(
      'Общината организира панаир на книгата. Щанд струва 150 €.',
      'The city organises a book fair. A stand costs 150 €.',
    ),
    options: [
      {
        text: L('Наеми щанд (150 €)', 'Rent a stand (150 €)'),
        effects: { cash: -150, shop: { reputation: 12, customers: 10 }, ledger: L('Щанд на панаира', 'Book fair stand') },
        result: L('Хиляди хора минават покрай щанда. Мнозина за пръв път чуват за книжарницата.', 'Thousands walk past the stand. Many hear of the shop for the first time.'),
      },
      {
        text: L('Пропусни тази година', 'Skip it this year'),
        effects: {},
        result: L('Нела остава в книжарницата. Денят е тих.', 'Nella stays at the shop. The day is quiet.'),
      },
    ],
  },
  {
    id: 'authorShoutout',
    icon: 'record_voice_over',
    title: L('Известна авторка', 'A famous author'),
    text: L(
      'Авторка, гостувала в клуба за четене, разказва за книжарницата в телевизионно интервю.',
      'An author who visited the reading club talks about the shop in a TV interview.',
    ),
    if: { flag: 'readingClub' },
    weight: 2,
    effects: { shop: { customers: 18, reputation: 10 } },
  },
  {
    id: 'tokenUnlock',
    icon: 'lock_open',
    lesson: 'tokenUnlock',
    title: L('Отключване на токени', 'A token unlock'),
    text: L(
      'Създателите на Лумен отключват по график огромно количество нови монети. Предлагането се увеличава за ден и цената пада.',
      'Lumen’s creators unlock a huge batch of new coins, on schedule. Supply jumps in a day and the price falls.',
    ),
    if: { flag: 'cryptoKept' },
    weight: 3,
    effects: (v, s) => ({ crypto: -Math.round((s.crypto || 0) * 0.2), ledger: L('Лумен −20% (отключване)', 'Lumen −20% (unlock)') }),
  },
  {
    id: 'quiet',
    icon: 'nights_stay',
    title: L('Тих месец', 'A quiet month'),
    text: L('Нищо особено не се случва. Понякога това е най-добрата новина.', 'Nothing special happens. Sometimes that’s the best news.'),
  },
]
