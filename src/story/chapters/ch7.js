import { L } from '../helpers.js'
import { cents } from '../../finance/formulas.js'

// Net worth thresholds for the endings (calibrated by tests/story.test.mjs)
export const THRIVE_FROM = 2500
export const SURVIVE_FROM = 1750
// A working café counts for a lot: it earns every month from now on
export const CAFE_FROM = 2200

const signed = (v, dec) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(0)}`.replace('.', dec)

const epilogue = {
  keptBook: {
    if: { flag: 'keptBook' },
    text: L(
      'Първото издание на „Под игото“ стои на витрината, под стъкло. Не се продава. Хората влизат да го видят и излизат с друга книга.',
      'The first edition of Under the Yoke sits in the window, under glass. It isn’t for sale. People come in to see it and leave with another book.',
    ),
  },
  club: { if: { flag: 'readingClub' }, text: L('Клубът за четене вече има листа на чакащи.', 'The reading club now has a waiting list.') },
  fund: {
    if: { flag: 'heldDip' },
    text: L(
      'Индексният фонд отдавна е над цената, на която Мира го купи. Тя още не го е продала и няма намерение.',
      'The index fund is long since above the price Mira paid. She hasn’t sold it, and doesn’t plan to.',
    ),
  },
  bobby: {
    if: { minTrust: { bobby: 3 } },
    text: L(
      'Боби вече не търси бързи пари. Помага в книжарницата и записва всеки свой разход в малко тефтерче, досущ като нейното.',
      'Bobby no longer chases quick money. He helps at the shop and writes down every expense in a little notebook, just like hers.',
    ),
  },
  niya: {
    if: { flag: 'recruited' },
    text: L(
      'Ния не идва вече. Мира ѝ връща по малко от парите, загубени в „Златен кръг“, всеки месец. Някои дългове не се записват в тефтера.',
      'Niya doesn’t come by anymore. Every month Mira pays back a little of the money lost in Golden Circle. Some debts aren’t written in the ledger.',
    ),
  },
  debt: {
    if: { debt: true },
    text: L('В тефтера още стои непогасен дълг. Всяка вноска е напомняне.', 'An unpaid debt still sits in the ledger. Every instalment is a reminder.'),
  },
  vera: {
    if: { minKnowledge: 24 },
    text: L(
      'Леля Вера оставя визитка на щанда: „Когато завършиш, ела на стаж при мен. Хора, които мислят като теб, са рядкост.“',
      'Aunt Vera leaves a card on the counter: “When you finish school, come and intern with me. People who think like you are rare.”',
    ),
  },
}
const allExtras = Object.values(epilogue)

export default {
  id: 'ch7',
  number: 7,
  title: L('Годишният отчет', 'The Annual Report'),
  topic: L('Отчет за приходите и разходите, финалът', 'The income statement, the finale'),
  start: 'ch7-start',
  passages: {
    'ch7-start': {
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
        { text: L('Отвори тефтера на първата страница', 'Open the ledger at the first page'), ifNot: { flag: 'heldDip' }, to: 'ch7-report' },
      ],
    },

    'ch7-report': {
      // The reader's own six months, from the shop's books
      vars: (rand, level, state) => {
        const profits = (state.monthLog || []).map((m) => m.profit)
        const list = profits.length ? profits : [250]
        const total = list.reduce((s, v) => s + v, 0)
        return {
          count: list.length,
          monthsBg: list.map((v) => `${signed(v, ',')} €`).join('; '),
          monthsEn: list.map((v) => `${signed(v, '.')} €`).join('; '),
          total,
          avg: cents(total / list.length),
        }
      },
      text: [
        L(
          'Резултатите на книжарницата за {count} месеца, на един ред: {monthsBg}. Господин Костов няма да пита дали е имало добър месец, а колко печели книжарницата средно.',
          'The shop’s results for {count} months, on one line: {monthsEn}. Mr. Kostov won’t ask whether there was a good month, but how much the shop makes on average.',
        ),
      ],
      lesson: 'incomeStatement',
      task: {
        id: 'ch7-average',
        prompt: L('Каква е средната месечна печалба? Закръгли до стотинки.', 'What is the average monthly profit? Round to cents.'),
        answer: (v) => v.avg,
        tolerance: 0.5,
        unit: '€',
        hint: L('Събери всички месеци ({total} €) и раздели на {count}.', 'Add up all the months ({total} €) and divide by {count}.'),
        explain: L(
          '{total} ÷ {count} = {avg} € на месец. Средната стойност казва повече от един добър или лош месец.',
          '{total} ÷ {count} = {avg} € a month. The average says more than one good or bad month.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Затвори тефтера и чакай понеделника', 'Close the ledger and wait for Monday'), to: 'ch7-monday', requiresTask: true }],
    },

    'ch7-monday': {
      text: [
        L(
          'Господин Костов е точен. Сяда, слага очилата си и прелиства тефтера страница по страница, без да бърза. Лихвар го наблюдава от рафта. Накрая той вдига поглед към сметките: каса, резерви, вложения, дългове.',
          'Mr. Kostov is punctual. He sits down, puts on his glasses and leafs through the ledger page by page, unhurried. Lihvar watches him from the shelf. At last he looks up at the accounts: cash, reserves, investments, debts.',
        ),
      ],
      choices: [
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { minNetWorth: CAFE_FROM, flag: 'cafe' }, to: 'ch7-cafe' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { minNetWorth: THRIVE_FROM, notFlag: 'cafe' }, to: 'ch7-thrive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { minNetWorth: SURVIVE_FROM, maxNetWorth: THRIVE_FROM, notFlag: 'cafe' }, to: 'ch7-survive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { minNetWorth: SURVIVE_FROM, maxNetWorth: CAFE_FROM, flag: 'cafe' }, to: 'ch7-survive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { maxNetWorth: SURVIVE_FROM, minTrust: { danev: 1 } }, to: 'ch7-sold' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { maxNetWorth: SURVIVE_FROM, maxTrust: { danev: 1 } }, to: 'ch7-close' },
      ],
    },

    'ch7-cafe': {
      text: [
        L(
          '„Не съм виждал книжарница с опашка за кафе“, казва Костов и си поръчва капучино. „Предлагам ви договор за пет години и съседното помещение, ако решите да разширите.“',
          '“I’ve never seen a bookshop with a queue for coffee,” says Kostov, and orders a cappuccino. “I’m offering you a five-year lease, and the room next door if you decide to expand.”',
        ),
        L(
          'Вечерта Мира закача на вратата нова табела, нарисувана на ръка: „Под липата. Книги и кафе.“',
          'In the evening Mira hangs a new hand-painted sign on the door: “Under the Linden Tree. Books and coffee.”',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'cafe' },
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
      extra: allExtras,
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
      extra: allExtras,
      end: { next: null, ending: 'survive' },
    },

    'ch7-sold': {
      text: [
        L(
          'Костов клати глава. Тогава звънчето над вратата издрънчава. Данев. „Чух, че имате затруднения. Купувам книжарницата и плащам честна цена. И ви предлагам да я управлявате.“',
          'Kostov shakes his head. Then the bell above the door jingles. Danev. “I hear you’re in difficulty. I’ll buy the bookshop, at a fair price. And I’m offering you the job of running it.”',
        ),
        L(
          'Мира не е собственичка вече, но „Под липата“ остава отворена. Данев се оказва по-добър шеф, отколкото купувач. Тефтерът остава у нея.',
          'Mira isn’t the owner anymore, but Under the Linden Tree stays open. Danev turns out to be a better boss than a buyer. The ledger stays with her.',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'sold' },
    },

    'ch7-close': {
      text: [
        L(
          'Костов затваря тефтера внимателно, почти нежно. „Книжарницата печели. Но парите ви изтекоха другаде: в обещания, в зарове, в чужди кошници. Без резерв не мога да рискувам.“',
          'Kostov closes the ledger carefully, almost gently. “The shop makes money. But your money leaked out elsewhere: into promises, dice rolls, other people’s baskets. Without a reserve I can’t take the risk.”',
        ),
        L(
          'В последния ден Мира подрежда книгите в кашони. Тефтерът отива в раницата ѝ. Следващия път ще знае откъде идват парите и накъде текат.',
          'On the last day Mira packs the books into boxes. The ledger goes into her backpack. Next time she’ll know where the money comes from and where it flows.',
        ),
      ],
      extra: [epilogue.keptBook, epilogue.niya, epilogue.debt, epilogue.vera],
      end: { next: null, ending: 'close' },
    },
  },
}
