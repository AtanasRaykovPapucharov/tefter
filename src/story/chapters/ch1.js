import { L } from '../helpers.js'
import { monthlyResult } from '../../finance/formulas.js'

// Last month in grandpa's ledger
const INCOME = 2400
const EXPENSES = [900, 1100, 150] // rent, new books, utilities

export default {
  id: 'ch1',
  number: 1,
  title: L('Тефтерът на дядо', 'Grandpa’s Ledger'),
  topic: L('Бюджет, нужди и желания, авариен фонд', 'Budget, needs and wants, emergency fund'),
  start: 'ch1-start',
  passages: {
    'ch1-start': {
      text: [
        L(
          'Нотариусът затвори папката и плъзна към Мира два предмета: тежък ключ и кафяв тефтер с месингова закопчалка. „Дядо ви Петър ви оставя книжарница „Под липата“. И едно условие от наемодателя: три месеца, за да покаже печалба. Иначе договорът се прекратява.“',
          'The notary closed the folder and slid two things across to Mira: a heavy key and a brown ledger with a brass clasp. “Your grandfather Petar leaves you the bookshop Under the Linden Tree. And one condition from the landlord: three months to show a profit. Otherwise the lease ends.”',
        ),
        L(
          'Мира е на шестнайсет. В чекмеджето на касата има 200 евро и бележка с дядовия почерк: „Парите са като вода. Ако не знаеш откъде идват и накъде текат, ще те удавят.“',
          'Mira is sixteen. In the cash drawer there are 200 euros and a note in grandpa’s handwriting: “Money is like water. If you don’t know where it comes from and where it flows, it will drown you.”',
        ),
      ],
      choices: [{ text: L('Отвори тефтера', 'Open the ledger'), to: 'ch1-ledger' }],
    },

    'ch1-ledger': {
      text: [
        L(
          'Страниците миришат на прах и кафе. Последният месец е разграфен грижливо: продажби 2 400 €. Отдолу разходите: наем 900 €, нови книги 1 100 €, ток и вода 150 €.',
          'The pages smell of dust and coffee. Last month is neatly ruled: sales 2,400 €. Below, the expenses: rent 900 €, new books 1,100 €, electricity and water 150 €.',
        ),
        L(
          'В края на реда дядо е оставил празно място и въпрос с молив: „Колко остава?“',
          'At the end of the line grandpa left an empty space and a pencilled question: “How much is left?”',
        ),
      ],
      lesson: 'budget',
      task: {
        id: 'ch1-budget',
        prompt: L('Колко е резултатът на книжарницата за месеца (в евро)?', 'What was the bookshop’s result for the month (in euros)?'),
        answer: monthlyResult(INCOME, EXPENSES),
        tolerance: 0,
        unit: '€',
        hint: L('Събери трите разхода и ги извади от продажбите.', 'Add up the three expenses and subtract them from sales.'),
        explain: L(
          '2 400 − (900 + 1 100 + 150) = 250 €. Книжарницата е на печалба, но тънка: една неочаквана сметка и месецът става на загуба.',
          '2,400 − (900 + 1,100 + 150) = 250 €. The shop makes a profit, but a thin one: one unexpected bill and the month turns into a loss.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Запиши отговора в тефтера', 'Write the answer in the ledger'), to: 'ch1-offer', requiresTask: true }],
    },

    'ch1-offer': {
      text: [
        L(
          'Звънчето над вратата издрънчава. Влиза господин Данев, антикварят от отсрещната улица, с очи право към витрината. Там стои първо издание на „Под игото“, любимата книга на дядо.',
          'The bell above the door jingles. Mr. Danev, the antiquarian from across the street, walks in, his eyes going straight to the window. There stands a first edition of Under the Yoke, grandpa’s favourite book.',
        ),
        L(
          '„Давам 300 евро. Веднага, в брой.“ Котаракът на книжарницата, Лихвар, скача на щанда и го гледа подозрително.',
          '“I’ll give you 300 euros. Right now, in cash.” The shop cat, Lihvar, jumps onto the counter and eyes him suspiciously.',
        ),
      ],
      choices: [
        {
          text: L('Продай книгата за 300 €', 'Sell the book for 300 €'),
          to: 'ch1-wants',
          effects: { cash: 300, flags: { soldBook: true }, ledger: L('Продадено първо издание', 'Sold a first edition') },
        },
        {
          text: L('Откажи: някои неща струват повече от днешната цена', 'Refuse: some things are worth more than today’s price'),
          to: 'ch1-wants',
          effects: { knowledge: 1, flags: { keptBook: true } },
        },
      ],
    },

    'ch1-wants': {
      text: [
        L(
          'Табелата над входа е изгоряла наполовина: свети само „…од липата“. Майсторът иска 180 € за нова неонова. В тефтера, на отделна страница, дядо е залепил плик с надпис „За черни дни“. Празен е.',
          'The sign above the door is half burnt out: only “…der the Linden” lights up. The sign-maker wants 180 € for a new neon one. On a separate page of the ledger grandpa glued an envelope marked “For rainy days”. It is empty.',
        ),
      ],
      extra: [
        { if: { flag: 'soldBook' }, text: L('След продажбата в касата има 500 €.', 'After the sale there are 500 € in the drawer.') },
        { if: { flag: 'keptBook' }, text: L('В касата все още има само 200 €.', 'The drawer still holds only 200 €.') },
      ],
      lesson: 'needsWants',
      choices: [
        {
          text: L('Поръчай новата табела (180 €)', 'Order the new sign (180 €)'),
          to: 'ch1-storm',
          effects: { cash: -180, flags: { newSign: true }, ledger: L('Нова неонова табела', 'New neon sign') },
        },
        {
          text: L('Сложи 150 € в плика „За черни дни“', 'Put 150 € in the “rainy days” envelope'),
          to: 'ch1-storm',
          effects: { cash: -150, savings: 150, flags: { emergencyFund: true }, ledger: L('Към аварийния фонд', 'To the emergency fund') },
        },
        {
          text: L('И двете: табела и 150 € в плика', 'Both: the sign and 150 € in the envelope'),
          to: 'ch1-storm',
          minCash: 330,
          effects: {
            cash: -330,
            savings: 150,
            flags: { newSign: true, emergencyFund: true },
            ledger: L('Табела и авариен фонд', 'Sign and emergency fund'),
          },
        },
      ],
    },

    'ch1-storm': {
      text: [
        L(
          'Същата нощ над града се разразява буря. На сутринта Мира намира локва между рафтовете и мокро петно на тавана. Покривът тече. Майсторът казва: 140 € и до обяд е готово.',
          'That night a storm breaks over the city. In the morning Mira finds a puddle between the shelves and a wet stain on the ceiling. The roof is leaking. The roofer says: 140 € and it will be done by noon.',
        ),
      ],
      lesson: 'emergencyFund',
      choices: [
        {
          text: L('Плати от плика „За черни дни“', 'Pay from the “rainy days” envelope'),
          if: { flag: 'emergencyFund' },
          to: 'ch1-safe',
          effects: { savings: -140, ledger: L('Ремонт на покрива (от фонда)', 'Roof repair (from the fund)') },
        },
        {
          text: L('Плати от касата и се надявай, че книгите са оцелели', 'Pay from the drawer and hope the books survived'),
          ifNot: { flag: 'emergencyFund' },
          minCash: 140,
          to: 'ch1-safe',
          effects: { cash: -140, ledger: L('Ремонт на покрива', 'Roof repair') },
          roll: {
            need: 4,
            bonus: { knowledge: 3 },
            label: L('Оцелели ли са книгите на долния рафт?', 'Did the books on the bottom shelf survive?'),
            success: { to: 'ch1-safe' },
            fail: { to: 'ch1-soaked', effects: { cash: -60, ledger: L('Подгизнали книги', 'Soaked books') } },
          },
        },
        {
          text: L('Няма пари: продай първото издание на Данев', 'No money: sell the first edition to Danev'),
          if: { flag: 'keptBook' },
          ifNot: { flag: 'emergencyFund' },
          to: 'ch1-forced',
          effects: {
            cash: 200,
            flags: { soldBookCheap: true, keptBook: false },
            ledger: L('Принудителна продажба на първото издание', 'Forced sale of the first edition'),
          },
        },
      ],
    },

    'ch1-forced': {
      text: [
        L(
          'Данев оглежда книгата бавно, после покрива. „Вчера давах 300. Днес — 200. Днес вие имате нужда от мен.“ Мира няма избор. Плаща ремонта и в касата остават 80 €.',
          'Danev examines the book slowly, then the roof. “Yesterday I offered 300. Today — 200. Today you need me.” Mira has no choice. She pays for the repair and 80 € remain in the drawer.',
        ),
        L(
          'Тя записва в тефтера: „Без резерв продаваш, когато купувачът определя цената.“',
          'She writes in the ledger: “Without a reserve you sell when the buyer sets the price.”',
        ),
      ],
      choices: [
        {
          text: L('Плати ремонта', 'Pay for the repair'),
          to: 'ch1-end',
          effects: { cash: -140, knowledge: 1, ledger: L('Ремонт на покрива', 'Roof repair') },
        },
      ],
    },

    'ch1-soaked': {
      text: [
        L(
          'Долният рафт е подгизнал. Шест детски книги са за изхвърляне: още 60 € загуба. Мира сяда на пода, а Лихвар се отърква в коляното ѝ. В тефтера, под бурята, тя записва с главни букви: „ПЛИКЪТ НЕ ТРЯБВА ДА Е ПРАЗЕН.“',
          'The bottom shelf is soaked. Six children’s books have to go: another 60 € lost. Mira sits on the floor and Lihvar rubs against her knee. In the ledger, under the storm, she writes in capitals: “THE ENVELOPE MUST NOT BE EMPTY.”',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch1-end' }],
    },

    'ch1-safe': {
      text: [
        L(
          'До обяд покривът е закърпен, а книгите са сухи. Мира поглежда тефтера: сметката е неприятна, но не е бедствие. За пръв път разбира защо дядо е залепил онзи плик.',
          'By noon the roof is patched and the books are dry. Mira looks at the ledger: the bill is unpleasant, but not a disaster. For the first time she understands why grandpa glued that envelope in.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch1-end' }],
    },

    'ch1-end': {
      text: [
        L(
          'Вечерта Мира обръща страницата. Там дядо е написал само едно изречение, подчертано два пъти: „Първо плати на себе си.“ Под него има стрелка към следващата страница и плик от банка, който досега не е забелязала.',
          'In the evening Mira turns the page. Grandpa wrote a single sentence there, underlined twice: “Pay yourself first.” Under it there is an arrow to the next page and an envelope from a bank she hadn’t noticed before.',
        ),
      ],
      end: { next: 'ch2' },
    },
  },
}
