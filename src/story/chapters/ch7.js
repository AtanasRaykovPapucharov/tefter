import { L } from '../helpers.js'
import { average, cents } from '../../finance/formulas.js'

const MONTHS = [250, 310, 240] // the quarter, from the shop's books
// Net worth thresholds for the three endings (calibrated with tests/story.test.mjs)
export const THRIVE_FROM = 2700
export const SURVIVE_FROM = 2250

const shared = {
  keptBook: {
    if: { flag: 'keptBook' },
    text: L(
      'Първото издание на „Под игото“ стои на витрината, под стъкло. Не се продава. Хората влизат да го видят и излизат с друга книга.',
      'The first edition of Under the Yoke sits in the window, under glass. It isn’t for sale. People come in to see it and leave with another book.',
    ),
  },
  club: {
    if: { flag: 'readingClub' },
    text: L('Клубът за четене вече има листа на чакащи.', 'The reading club now has a waiting list.'),
  },
  fund: {
    if: { flag: 'heldDip' },
    text: L(
      'Индексният фонд отдавна е над цената, на която Мира го купи. Тя още не го е продала и няма намерение.',
      'The index fund is long since above the price Mira paid. She hasn’t sold it, and doesn’t plan to.',
    ),
  },
  vera: {
    if: { minKnowledge: 24 },
    text: L(
      'Леля Вера оставя визитка на щанда: „Когато завършиш, ела на стаж при мен. Хора, които мислят като теб, са рядкост.“',
      'Aunt Vera leaves a card on the counter: “When you finish school, come and intern with me. People who think like you are rare.”',
    ),
  },
}

export default {
  id: 'ch7',
  number: 7,
  title: L('Годишният отчет', 'The Annual Report'),
  topic: L('Отчет за приходите и разходите, финалът', 'The income statement, the finale'),
  start: 'ch7-start',
  passages: {
    'ch7-start': {
      onEnter: { cash: 250, ledger: L('Печалба на книжарницата за месеца', 'Bookshop profit for the month') },
      text: [
        L(
          'Неделя вечер. Мира сяда зад касата с тефтера, калкулатор и голяма чаша чай. Утре е понеделник. Навън вали тихо, както в нощта на бурята.',
          'Sunday evening. Mira sits behind the till with the ledger, a calculator and a big mug of tea. Tomorrow is Monday. Outside it’s raining softly, like the night of the storm.',
        ),
      ],
      choices: [
        {
          text: L('Първо провери индексния фонд', 'Check the index fund first'),
          if: { flag: 'heldDip' },
          ifNot: { flag: 'smallFund' },
          to: 'ch7-report',
          effects: { stocks: 190, ledger: L('Пазарът се възстанови', 'The market recovered') },
        },
        {
          text: L('Първо провери индексния фонд', 'Check the index fund first'),
          if: { flag: ['heldDip', 'smallFund'] },
          to: 'ch7-report',
          effects: { stocks: 63, ledger: L('Пазарът се възстанови', 'The market recovered') },
        },
        {
          text: L('Отвори тефтера на първата страница', 'Open the ledger at the first page'),
          ifNot: { flag: 'heldDip' },
          to: 'ch7-report',
        },
      ],
    },

    'ch7-report': {
      text: [
        L(
          'Тримесечието е подредено на един ред: първият месец 250 € печалба, вторият 310 €, третият 240 €. Господин Костов ще иска да знае не дали е имало добър месец, а колко печели книжарницата средно.',
          'The quarter fits on one line: 250 € profit in the first month, 310 € in the second, 240 € in the third. Mr. Kostov won’t want to know whether there was a good month, but how much the shop makes on average.',
        ),
      ],
      extra: [
        {
          if: { flag: 'heldDip' },
          text: L(
            'Фондът, който Мира не продаде в паниката, вече е над цената на покупката.',
            'The fund Mira didn’t sell in the panic is now above its purchase price.',
          ),
        },
      ],
      lesson: 'incomeStatement',
      task: {
        id: 'ch7-average',
        prompt: L('Каква е средната месечна печалба за тримесечието? Закръгли до стотинки.', 'What is the average monthly profit for the quarter? Round to cents.'),
        answer: cents(average(MONTHS)),
        tolerance: 0.5,
        unit: '€',
        hint: L('Събери трите месеца и раздели на 3.', 'Add the three months and divide by 3.'),
        explain: L(
          '(250 + 310 + 240) ÷ 3 = 266,67 € на месец. Книжарницата печели всеки месец, не само веднъж. Точно това доказва отчетът.',
          '(250 + 310 + 240) ÷ 3 = 266.67 € a month. The shop makes money every month, not just once. That is exactly what the report proves.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Затвори тефтера и чакай понеделника', 'Close the ledger and wait for Monday'), to: 'ch7-monday', requiresTask: true }],
    },

    'ch7-monday': {
      text: [
        L(
          'Господин Костов е точен. Сяда, слага очилата си и прелиства тефтера страница по страница, без да бърза. Лихвар го наблюдава от рафта. Накрая той вдига поглед към сметките: каса, резерви, вложения.',
          'Mr. Kostov is punctual. He sits down, puts on his glasses and leafs through the ledger page by page, unhurried. Lihvar watches him from the shelf. At last he looks up at the accounts: cash, reserves, investments.',
        ),
      ],
      choices: [
        {
          text: L('Чакай присъдата', 'Wait for the verdict'),
          if: { minNetWorth: THRIVE_FROM },
          to: 'ch7-thrive',
        },
        {
          text: L('Чакай присъдата', 'Wait for the verdict'),
          if: { minNetWorth: SURVIVE_FROM, maxNetWorth: THRIVE_FROM },
          to: 'ch7-survive',
        },
        {
          text: L('Чакай присъдата', 'Wait for the verdict'),
          if: { maxNetWorth: SURVIVE_FROM },
          to: 'ch7-close',
        },
      ],
    },

    'ch7-thrive': {
      text: [
        L(
          '„Печелите всеки месец. Имате резерв за лоши дни и пари, които работят“, казва Костов. „Предлагам ви договор за пет години, на същия наем.“ На излизане купува книга, първата си от години.',
          '“You make a profit every month. You have a reserve for bad days and money that works,” says Kostov. “I’m offering you a five-year lease, at the same rent.” On his way out he buys a book, his first in years.',
        ),
        L(
          'Вечерта Мира отваря нова страница в тефтера и пише първия ред с нейния почерк: „Книжарница „Под липата“. Година втора.“',
          'In the evening Mira opens a new page in the ledger and writes the first line in her own handwriting: “Under the Linden Tree bookshop. Year two.”',
        ),
      ],
      extra: [shared.keptBook, shared.club, shared.fund, shared.vera],
      end: { next: null, ending: 'thrive' },
    },

    'ch7-survive': {
      text: [
        L(
          '„Печелите, но резервът ви е тънък“, казва Костов. „Една лоша зима и сте на загуба. Ще подпиша, но само за година. Догодина искам да видя повече.“',
          '“You’re making a profit, but your reserve is thin,” says Kostov. “One bad winter and you’re in the red. I’ll sign, but only for a year. Next year I want to see more.”',
        ),
        L(
          'Мира изпраща Костов до вратата. После обръща тефтера на страницата с бурята и пише отдолу: „Догодина — пликът първо.“',
          'Mira sees Kostov to the door. Then she turns the ledger to the page with the storm and writes underneath: “Next year — the envelope first.”',
        ),
      ],
      extra: [shared.keptBook, shared.club, shared.fund, shared.vera],
      end: { next: null, ending: 'survive' },
    },

    'ch7-close': {
      text: [
        L(
          'Костов затваря тефтера внимателно, почти нежно. „Книжарницата печели. Но парите ви изтекоха другаде: в обещания, в зарове, в чужди кошници. Без резерв не мога да рискувам.“',
          'Kostov closes the ledger carefully, almost gently. “The shop makes money. But your money leaked out elsewhere: into promises, dice rolls, other people’s baskets. Without a reserve I can’t take the risk.”',
        ),
        L(
          'В последния ден Мира подрежда книгите в кашони. Тефтерът отива в раницата ѝ. Дядо го е започнал с една фраза за водата, а тя вече знае какво значи. Следващия път ще знае откъде идват парите и накъде текат.',
          'On the last day Mira packs the books into boxes. The ledger goes into her backpack. Grandpa began it with a sentence about water, and now she knows what it means. Next time she’ll know where the money comes from and where it flows.',
        ),
      ],
      extra: [shared.keptBook, shared.vera],
      end: { next: null, ending: 'close' },
    },
  },
}
