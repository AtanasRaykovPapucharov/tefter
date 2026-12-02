import { L } from '../helpers.js'
import { pickFrom } from '../engine.js'

export default {
  id: 'ch1',
  number: 1,
  title: L('Тефтерът на дядо', 'Grandpa’s Ledger'),
  topic: L('Бюджет, нужди и желания, авариен фонд, кредит', 'Budget, needs and wants, emergency fund, credit'),
  start: 'ch1-start',
  passages: {
    'ch1-start': {
      text: [
        L(
          'Седмица след погребението нотариусът затвори папката и плъзна към Нела два предмета: тежък ключ и кафяв тефтер с месингова закопчалка. „Дядо ви Аурел ви оставя книжарница „Бялата сова“. И едно условие от наемодателя: шест месеца, за да покаже, че може да живее сама. Иначе договорът се прекратява.“',
          'A week after the funeral, the notary closed the folder and slid two things across to Nella: a heavy key and a brown ledger with a brass clasp. “Your grandfather Aurel leaves you the White Owl bookshop. And one condition from the landlord: six months to show it can stand on its own. Otherwise the lease ends.”',
        ),
        L(
          'Нела е на шестнайсет. В чекмеджето на касата има 200 евро и бележка с дядовия почерк: „Парите са като вода. Ако не знаеш откъде идват и накъде текат, ще те удавят.“',
          'Nella is sixteen. In the cash drawer there are 200 euros and a note in grandpa’s handwriting: “Money is like water. If you don’t know where it comes from and where it flows, it will drown you.”',
        ),
        L(
          'Братовчед ѝ не дойде на погребението. Поне така мислят всички.',
          'Her cousin didn’t come to the funeral. At least, that’s what everyone thinks.',
        ),
      ],
      choices: [{ text: L('Отвори тефтера', 'Open the ledger'), to: 'ch1-ledger' }],
    },

    'ch1-ledger': {
      // Different numbers in every game; easy level uses round hundreds
      vars: (rand, level) => {
        const rent = 900
        const books = level === 'easy' ? pickFrom(rand, [1000, 1100, 1200]) : pickFrom(rand, [980, 1060, 1140, 1210])
        const utilities = level === 'easy' ? 100 : pickFrom(rand, [130, 150, 170])
        const result = level === 'easy' ? pickFrom(rand, [200, 300]) : pickFrom(rand, [190, 240, 270, 310])
        return { rent, books, utilities, result, income: rent + books + utilities + result }
      },
      text: [
        L(
          'Страниците миришат на прах и кафе. Последният месец е разграфен грижливо: продажби {income} €. Отдолу разходите: наем {rent} €, нови книги {books} €, ток и вода {utilities} €.',
          'The pages smell of dust and coffee. Last month is neatly ruled: sales {income} €. Below, the expenses: rent {rent} €, new books {books} €, electricity and water {utilities} €.',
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
        answer: (v) => v.result,
        tolerance: 0,
        unit: '€',
        hint: L('Събери трите разхода и ги извади от продажбите.', 'Add up the three expenses and subtract them from sales.'),
        explain: L(
          '{income} − ({rent} + {books} + {utilities}) = {result} €. Книжарницата е на печалба, но тънка: една неочаквана сметка и месецът става на загуба.',
          '{income} − ({rent} + {books} + {utilities}) = {result} €. The shop makes a profit, but a thin one: one unexpected bill and the month turns into a loss.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Запиши отговора в тефтера', 'Write the answer in the ledger'), to: 'ch1-offer', requiresTask: true }],
    },

    'ch1-offer': {
      text: [
        L(
          'Звънчето над вратата издрънчава. Влиза господин Куил, антикварят от отсрещната улица, с очи право към витрината. Там стои първо издание на „Атласът на изгубените градове“, любимата книга на дядо.',
          'The bell above the door jingles. Mr. Quill, the antiquarian from across the street, walks in, his eyes going straight to the window. There stands a first edition of The Atlas of Lost Cities, grandpa’s favourite book.',
        ),
        L(
          '„Давам 300 евро. Веднага, в брой.“ Котаракът на книжарницата, Пенс, скача на щанда и го гледа подозрително.',
          '“I’ll give you 300 euros. Right now, in cash.” The shop cat, Pence, jumps onto the counter and eyes him suspiciously.',
        ),
      ],
      choices: [
        {
          text: L('Продай книгата за 300 €', 'Sell the book for 300 €'),
          to: 'ch1-wants',
          effects: { cash: 300, trust: { quill: 1 }, flags: { soldBook: true }, ledger: L('Продадено първо издание', 'Sold a first edition') },
        },
        {
          text: L('Откажи: някои неща струват повече от днешната цена', 'Refuse: some things are worth more than today’s price'),
          to: 'ch1-wants',
          effects: { knowledge: 1, trust: { quill: -1 }, flags: { keptBook: true } },
        },
      ],
    },

    'ch1-wants': {
      text: [
        L(
          'Табелата над входа е изгоряла наполовина: свети само „…ялата сова“. Майсторът иска 180 € за нова неонова. В тефтера, на отделна страница, дядо е залепил плик с надпис „За черни дни“. Празен е.',
          'The sign above the door is half burnt out: only “…ite Owl” lights up. The sign-maker wants 180 € for a new neon one. On a separate page of the ledger grandpa glued an envelope marked “For rainy days”. It is empty.',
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
          effects: { cash: -180, shop: { customers: 12 }, flags: { newSign: true }, ledger: L('Нова неонова табела', 'New neon sign') },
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
            shop: { customers: 12 },
            flags: { newSign: true, emergencyFund: true },
            ledger: L('Табела и авариен фонд', 'Sign and emergency fund'),
          },
        },
      ],
    },

    'ch1-storm': {
      text: [
        L(
          'Същата нощ над града се разразява буря. На сутринта Нела намира локва между рафтовете и мокро петно на тавана. Покривът тече. Майсторът казва: 140 € и до обяд е готово.',
          'That night a storm breaks over the city. In the morning Nella finds a puddle between the shelves and a wet stain on the ceiling. The roof is leaking. The roofer says: 140 € and it will be done by noon.',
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
            fail: { to: 'ch1-soaked', effects: { cash: -60, shop: { stock: -5 }, ledger: L('Подгизнали книги', 'Soaked books') } },
          },
        },
        {
          text: L('Няма пари: продай първото издание на Куил', 'No money: sell the first edition to Quill'),
          if: { flag: 'keptBook' },
          ifNot: { flag: 'emergencyFund' },
          to: 'ch1-forced',
          effects: {
            cash: 200,
            trust: { quill: 2 },
            flags: { soldBookCheap: true, keptBook: false },
            ledger: L('Принудителна продажба на първото издание', 'Forced sale of the first edition'),
          },
        },
        {
          text: L('Вземи бърз кредит от рекламата на стълба', 'Take a quick loan from the ad on the lamp post'),
          ifNot: { flag: 'emergencyFund' },
          to: 'ch1-loan',
          effects: { cash: 150, debt: 210, flags: { fastLoan: true }, ledger: L('Бърз кредит: 150 €, връщаш 210 €', 'Quick loan: 150 €, repay 210 €') },
        },
      ],
    },

    'ch1-loan': {
      text: [
        L(
          '„Пари за 15 минути, без документи!“ Наистина е бързо: 150 € влизат по сметката още преди майсторът да е слязъл от покрива. В договора с дребен шрифт пише: „Връщате 210 € на три месечни вноски по 70 €.“',
          '“Money in 15 minutes, no paperwork!” It really is fast: 150 € arrive before the roofer is even off the roof. The small print says: “You repay 210 € in three monthly instalments of 70 €.”',
        ),
      ],
      lesson: 'credit',
      task: {
        id: 'ch1-loan-cost',
        prompt: L('Колко евро плаща Нела само за това, че е взела парите назаем?', 'How many euros does Nella pay just for borrowing the money?'),
        answer: 60,
        tolerance: 0,
        unit: '€',
        hint: L('Върнатото минус взетото.', 'What she repays minus what she borrowed.'),
        explain: L(
          '210 − 150 = 60 €, тоест 40% от сумата за три месеца. А Нела връща парите на месечни вноски, значи ги държи средно само около два месеца. Затова годишният процент на разходите (ГПР) е около 700%. Банков кредит струва 8–12% годишно. Аварийният фонд струва 0%.',
          '210 − 150 = 60 €, which is 40% of the amount over three months. But Nella repays in monthly instalments, so on average she has the money for only about two months. That makes the annual percentage rate (APR) about 700%. A bank loan costs 8–12% a year. An emergency fund costs 0%.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [
        {
          text: L('Плати ремонта', 'Pay for the repair'),
          to: 'ch1-end',
          requiresTask: true,
          effects: { cash: -140, ledger: L('Ремонт на покрива', 'Roof repair') },
        },
      ],
    },

    'ch1-soaked': {
      text: [
        L(
          'Долният рафт е подгизнал. Шест детски книги са за изхвърляне: още 60 € загуба. Нела сяда на пода, а Пенс се отърква в коляното ѝ. В тефтера, под бурята, тя записва с главни букви: „ПЛИКЪТ НЕ ТРЯБВА ДА Е ПРАЗЕН.“',
          'The bottom shelf is soaked. Six children’s books have to go: another 60 € lost. Nella sits on the floor and Pence rubs against her knee. In the ledger, under the storm, she writes in capitals: “THE ENVELOPE MUST NOT BE EMPTY.”',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch1-end' }],
    },

    'ch1-forced': {
      text: [
        L(
          'Куил оглежда книгата бавно, после покрива. „Вчера давах 300. Днес — 200. Днес вие имате нужда от мен.“ Нела няма избор. Плаща ремонта и в касата остават 80 €.',
          'Quill examines the book slowly, then the roof. “Yesterday I offered 300. Today — 200. Today you need me.” Nella has no choice. She pays for the repair and 80 € remain in the drawer.',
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

    'ch1-safe': {
      text: [
        L(
          'До обяд покривът е закърпен, а книгите са сухи. Нела поглежда тефтера: сметката е неприятна, но не е бедствие. За пръв път разбира защо дядо е залепил онзи плик.',
          'By noon the roof is patched and the books are dry. Nella looks at the ledger: the bill is unpleasant, but not a disaster. For the first time she understands why grandpa glued that envelope in.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch1-end' }],
    },

    'ch1-end': {
      text: [
        L(
          'Вечерта Нела обръща страницата. Там дядо е написал само едно изречение, подчертано два пъти: „Първо плати на себе си.“ Под него има стрелка към следващата страница и плик от банка, който досега не е забелязала.',
          'In the evening Nella turns the page. Grandpa wrote a single sentence there, underlined twice: “Pay yourself first.” Under it there is an arrow to the next page and an envelope from a bank she hadn’t noticed before.',
        ),
        L(
          'Първият месец свършва. Време е да види какво е изкарала книжарницата и да реши къде да отидат парите.',
          'The first month ends. Time to see what the shop earned and decide where the money should go.',
        ),
      ],
      end: { next: 'ch2' },
    },
  },
}
