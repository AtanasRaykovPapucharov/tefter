import { L } from '../helpers.js'
import { cents, monthlySaving, mortgagePayment } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'

// Net worth thresholds for the endings (calibrated by tests/story.test.mjs)
export const THRIVE_FROM = 4300
export const SURVIVE_FROM = 3000
// A working café counts for a lot: it earns every month from now on
export const CAFE_FROM = 3800
// Owning needs more than thriving: a plan and real strength
export const OWNER_FROM = 5200

/** The reader's average monthly profit (what Orrin reads in the ledger). */
const avgProfit = (state) => {
  const list = (state.monthLog || []).map((m) => m.profit)
  return list.length ? Math.round(list.reduce((sum, v) => sum + v, 0) / list.length) : 0
}
const verdictVars = (rand, level, state) => ({ avg: avgProfit(state) })
// money that leaked away: scams, gambles, panic, expensive credit
const LEAKS = ['fomo', 'goldenCircle', 'allIn', 'lunaTech', 'overconfident', 'seedScam', 'phished', 'fastLoan', 'movedStop', 'panicSold']

const signed = (v, dec) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(0)}`.replace('.', dec)

const epilogue = {
  keptBook: {
    if: { flag: 'keptBook' },
    text: L(
      'Първото издание на „Атласът на изгубените градове“ стои на витрината, под стъкло. Не се продава. Хората влизат да го видят и излизат с друга книга.',
      'The first edition of The Atlas of Lost Cities sits in the window, under glass. It isn’t for sale. People come in to see it and leave with another book.',
    ),
  },
  club: { if: { flag: 'readingClub' }, text: L('Клубът за четене вече има листа на чакащи.', 'The reading club now has a waiting list.') },
  fund: {
    if: { flag: 'heldDip' },
    text: L(
      'Индексният фонд отдавна е над цената, на която Нела го купи. Тя още не го е продала и няма намерение.',
      'The index fund is long since above the price Nella paid. She hasn’t sold it, and doesn’t plan to.',
    ),
  },
  teo: {
    if: { minTrust: { teo: 3 } },
    text: L(
      'Тео вече не търси бързи пари. Помага в книжарницата и записва всеки свой разход в малко тефтерче, досущ като нейното.',
      'Teo no longer chases quick money. He helps at the shop and writes down every expense in a little notebook, just like hers.',
    ),
  },
  juno: {
    if: { flag: 'recruited' },
    text: L(
      'Джуно не идва вече. Нела ѝ връща по малко от парите, загубени в „Златен кръг“, всеки месец. Някои дългове не се записват в тефтера.',
      'Juno doesn’t come by anymore. Every month Nella pays back a little of the money lost in Golden Circle. Some debts aren’t written in the ledger.',
    ),
  },
  crypto: {
    if: { flag: 'cryptoKept' },
    text: L(
      'Дванайсетте думи остават в полетата на тефтера, както ги е оставил дядо. Нела не проверява цената всяка сутрин вече. Змията захапва опашката си, а тя се научи да не гледа.',
      'The twelve words stay in the margins of the ledger, where grandpa left them. Nella no longer checks the price every morning. The snake bites its tail, and she has learned not to watch.',
    ),
  },
  debt: {
    if: { debt: true },
    text: L('В тефтера още стои непогасен дълг. Всяка вноска е напомняне.', 'An unpaid debt still sits in the ledger. Every instalment is a reminder.'),
  },
  odile: {
    if: { minKnowledge: 24 },
    text: L(
      'Леля Одил оставя визитка на щанда: „Когато завършиш, ела на стаж при мен. Хора, които мислят като теб, са рядкост.“',
      'Aunt Odile leaves a card on the counter: “When you finish school, come and intern with me. People who think like you are rare.”',
    ),
  },
}
epilogue.partner = {
  if: { flag: 'partnerTeo' },
  text: L('Тео внася своята част всеки месец, точно на първо число. Сам си е направил тефтер.', 'Teo pays in his share every month, right on the first. He has made himself a ledger.'),
}
// The cousin from the prologue laughs again — this time with her
epilogue.cousin = {
  text: L(
    'На вратата стои братовчед ѝ, мокър от дъжда, и се смее. Този път Нела се смее с него.',
    'Her cousin stands in the doorway, wet from the rain, laughing. This time Nella laughs with him.',
  ),
}
// The letter from the end of „Изпращам те с усмивка“ — Nella writes it into the ledger
const letter = {
  text: {
    ...L(
      'Вечерта Нела отваря тефтера на последната страница и пише:\n„Скъпи дядо,\nИзпращам те с усмивка, каквато приживе честичко даряваше на всички нас. Ще помним твоята щедрост и безмерната ти доброта. Докато сме тук, ще живееш в нашите сърца. Където и да си, преследвай светлината.\nПочивай в мир. Амин.”',
      'That evening Nella opens the ledger at the last page and writes:\n“Dear Grandpa,\nI see you off with a smile, the kind you so often gave to all of us in life. We will remember your generosity and your boundless kindness. As long as we are here, you will live in our hearts. Wherever you are, follow the light.\nRest in peace. Amen.”',
    ),
    kind: 'verse',
  },
}
const allExtras = [...Object.values(epilogue), letter]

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
          'Неделя вечер. Нела сяда зад касата с тефтера, калкулатор и голяма чаша чай. Утре е понеделник. Навън вали тихо, както в нощта на бурята.',
          'Sunday evening. Nella sits behind the till with the ledger, a calculator and a big mug of tea. Tomorrow is Monday. Outside it’s raining softly, like the night of the storm.',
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
          'Резултатите на книжарницата за {count} месеца, на един ред: {monthsBg}. Господин Орин няма да пита дали е имало добър месец, а колко печели книжарницата средно.',
          'The shop’s results for {count} months, on one line: {monthsEn}. Mr. Orrin won’t ask whether there was a good month, but how much the shop makes on average.',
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
      choices: [{ text: L('Отвори писмото от господин Орин', 'Open the letter from Mr. Orrin'), to: 'ch7-offer', requiresTask: true }],
    },

    // ── Rent or own? ─────────────────────────────────────────────────────────
    'ch7-offer': {
      vars: (rand, level) => {
        const price = level === 'easy' ? 120000 : pickFrom(rand, [100000, 120000, 140000])
        const down = price * 0.2
        return {
          price, down, years: 5, rate: 4,
          saving: Math.round(monthlySaving(down, 4, 5)),
          plain: Math.round(down / 60),
          mortgage: Math.round(mortgagePayment(price - down, 5, 20)),
          rent: 900,
        }
      },
      tools: ['compound'],
      text: [
        L(
          'Под вратата е пъхнат плик с почерка на господин Орин: „Остарявам. След пет години ще продам помещението за {price} €. Ако тогава имате 20% първоначална вноска — {down} € — то е ваше. Банката ще даде остатъка.“',
          'An envelope in Mr. Orrin’s handwriting has been slipped under the door: “I’m getting old. In five years I’ll sell the premises for {price} €. If by then you have a 20% down payment — {down} € — it’s yours. The bank will lend the rest.”',
        ),
        L(
          'Нела смята в тефтера. Сега плаща {rent} € наем всеки месец, завинаги. Ипотеката за остатъка би струвала около {mortgage} € на месец за 20 години, но после помещението е нейно. Дядо е бил наемател цял живот.',
          'Nella works it out in the ledger. Right now she pays {rent} € rent every month, forever. A mortgage on the rest would cost about {mortgage} € a month for 20 years, but then the premises are hers. Grandpa was a tenant all his life.',
        ),
      ],
      lesson: 'rentVsBuy',
      task: {
        id: 'ch7-saving',
        tool: 'compound',
        prompt: L(
          'Колко евро на месец трябва да спестява Нела, за да събере {down} € за 5 години при 4% годишна лихва?',
          'How many euros a month does Nella need to save to reach {down} € in 5 years at 4% a year?',
        ),
        answer: (v) => v.saving,
        tolerance: 3,
        unit: '€',
        hint: L(
          'Без лихва биха били {down} ÷ 60 = {plain} € на месец. Лихвата помага малко: отговорът е по-нисък.',
          'Without interest it would be {down} ÷ 60 = {plain} € a month. Interest helps a little: the answer is lower.',
        ),
        explain: L(
          'Около {saving} € на месец. Без лихва щяха да са {plain} €: разликата е работата на сложната лихва за пет години. Целта с дата и сума се превръща в месечна вноска, а месечната вноска е нещо, което човек може да направи.',
          'About {saving} € a month. Without interest it would be {plain} €: the difference is five years of compound interest at work. A goal with a date and an amount turns into a monthly saving, and a monthly saving is something a person can actually do.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [
        {
          text: L('Приеми: отваря отделна сметка „Помещение“ още днес', 'Accept: open a separate “Premises” account today'),
          to: 'ch7-monday',
          requiresTask: true,
          effects: { flags: { ownerPlan: true }, trust: { odile: 1 } },
        },
        {
          text: L('Предложи на Тео да стане съдружник и да спестяват заедно', 'Ask Teo to become a partner and save together'),
          to: 'ch7-monday',
          requiresTask: true,
          if: { minTrust: { teo: 2 } },
          effects: { flags: { ownerPlan: true, partnerTeo: true }, trust: { teo: 1 } },
        },
        {
          text: L('Остани под наем: парите да работят в книжарницата', 'Stay a tenant: let the money work in the shop'),
          to: 'ch7-monday',
          requiresTask: true,
          effects: { flags: { renter: true } },
        },
      ],
    },

    'ch7-monday': {
      lesson: 'savingsGoal',
      text: [
        L(
          'Господин Орин е точен. Сяда, слага очилата си и прелиства тефтера страница по страница, без да бърза. Пенс го наблюдава от рафта. Накрая той вдига поглед към сметките: каса, резерви, вложения, дългове.',
          'Mr. Orrin is punctual. He sits down, puts on his glasses and leafs through the ledger page by page, unhurried. Pence watches him from the shelf. At last he looks up at the accounts: cash, reserves, investments, debts.',
        ),
      ],
      choices: [
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { flag: 'ownerPlan', minNetWorth: OWNER_FROM }, to: 'ch7-owner' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { flag: 'cafe', notFlag: 'ownerPlan', minNetWorth: CAFE_FROM }, to: 'ch7-cafe' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { flag: ['cafe', 'ownerPlan'], minNetWorth: CAFE_FROM, maxNetWorth: OWNER_FROM }, to: 'ch7-cafe' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { notFlag: ['cafe', 'ownerPlan'], minNetWorth: THRIVE_FROM }, to: 'ch7-thrive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { flag: 'ownerPlan', notFlag: 'cafe', minNetWorth: THRIVE_FROM, maxNetWorth: OWNER_FROM }, to: 'ch7-thrive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { notFlag: 'cafe', minNetWorth: SURVIVE_FROM, maxNetWorth: THRIVE_FROM }, to: 'ch7-survive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { flag: 'cafe', minNetWorth: SURVIVE_FROM, maxNetWorth: CAFE_FROM }, to: 'ch7-survive' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { maxNetWorth: SURVIVE_FROM, minTrust: { quill: 1 } }, to: 'ch7-sold' },
        { text: L('Чакай присъдата', 'Wait for the verdict'), if: { maxNetWorth: SURVIVE_FROM, maxTrust: { quill: 1 } }, to: 'ch7-close' },
      ],
    },

    'ch7-owner': {
      vars: verdictVars,
      text: [
        L(
          '„Печелите средно по {avg} € на месец, имате резерв и вече спестявате за помещението“, казва Орин и сваля очилата си. „Тогава да не чакаме пет години. Ще ви го продам на изплащане: вноските ще са колкото наема, а след двайсет години то е ваше.“',
          '“You make {avg} € a month on average, you have a reserve and you’re already saving for the premises,” says Orrin, taking off his glasses. “Then let’s not wait five years. I’ll sell it to you in instalments: the payments will be the same as the rent, and in twenty years it’s yours.”',
        ),
        L(
          'Вечерта Нела пише на първата празна страница на тефтера: „Собственичка на „Бялата сова“. Вноска 1 от 240.“ Дядо е бил наемател цял живот. Тя няма да бъде.',
          'That evening Nella writes on the first blank page of the ledger: “Owner of the White Owl. Instalment 1 of 240.” Grandpa was a tenant all his life. She won’t be.',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'owner' },
    },

    'ch7-cafe': {
      vars: verdictVars,
      text: [
        L(
          '„Не съм виждал книжарница с опашка за кафе“, казва Орин и си поръчва капучино. „Предлагам ви договор за пет години и съседното помещение, ако решите да разширите.“',
          '“I’ve never seen a bookshop with a queue for coffee,” says Orrin, and orders a cappuccino. “I’m offering you a five-year lease, and the room next door if you decide to expand.”',
        ),
        L(
          'Вечерта Нела закача на вратата нова табела, нарисувана на ръка: „Бялата сова. Книги и кафе.“',
          'In the evening Nella hangs a new hand-painted sign on the door: “The White Owl. Books and coffee.”',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'cafe' },
    },

    'ch7-thrive': {
      vars: verdictVars,
      text: [
        L(
          '„Печелите средно по {avg} € на месец. Имате резерв за лоши дни и пари, които работят“, казва Орин. „Предлагам ви договор за пет години, на същия наем.“ На излизане купува книга, първата си от години.',
          '“You make {avg} € a month on average. You have a reserve for bad days and money that works,” says Orrin. “I’m offering you a five-year lease, at the same rent.” On his way out he buys a book, his first in years.',
        ),
        L(
          'Вечерта Нела отваря нова страница в тефтера и пише първия ред с нейния почерк: „Книжарница „Бялата сова“. Година втора.“',
          'In the evening Nella opens a new page in the ledger and writes the first line in her own handwriting: “The White Owl bookshop. Year two.”',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'thrive' },
    },

    'ch7-survive': {
      vars: verdictVars,
      text: [
        L(
          '„Печелите средно по {avg} € на месец, но резервът ви е тънък“, казва Орин. „Една лоша зима и сте на загуба. Ще подпиша, но само за година. Догодина искам да видя повече.“',
          '“You make {avg} € a month on average, but your reserve is thin,” says Orrin. “One bad winter and you’re in the red. I’ll sign, but only for a year. Next year I want to see more.”',
        ),
        L(
          'Нела изпраща Орин до вратата. После обръща тефтера на страницата с бурята и пише отдолу: „Догодина — пликът първо.“',
          'Nella sees Orrin to the door. Then she turns the ledger to the page with the storm and writes underneath: “Next year — the envelope first.”',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'survive' },
    },

    'ch7-sold': {
      vars: verdictVars,
      text: [
        L(
          'Орин клати глава. Тогава звънчето над вратата издрънчава. Куил. „Чух, че имате затруднения. Купувам книжарницата и плащам честна цена. И ви предлагам да я управлявате.“',
          'Orrin shakes his head. Then the bell above the door jingles. Quill. “I hear you’re in difficulty. I’ll buy the bookshop, at a fair price. And I’m offering you the job of running it.”',
        ),
        L(
          'Нела не е собственичка вече, но „Бялата сова“ остава отворена. Куил се оказва по-добър шеф, отколкото купувач. Тефтерът остава у нея.',
          'Nella isn’t the owner anymore, but the White Owl stays open. Quill turns out to be a better boss than a buyer. The ledger stays with her.',
        ),
      ],
      extra: allExtras,
      end: { next: null, ending: 'sold' },
    },

    'ch7-close': {
      vars: verdictVars,
      text: [
        L(
          'Орин затваря тефтера внимателно, почти нежно. „Книжарницата печели средно по {avg} € на месец. Но това не стига, за да има резерв. Без резерв не мога да рискувам.“',
          'Orrin closes the ledger carefully, almost gently. “The shop makes {avg} € a month on average. But that isn’t enough to build a reserve. Without a reserve I can’t take the risk.”',
        ),
      ],
      extra: [
        {
          if: { anyFlag: LEAKS },
          text: L(
            'Той почуква по няколко реда в тефтера. „А част от парите ви изтекоха другаде: в обещания, в зарове, в чужди кошници.“',
            'He taps a few lines in the ledger. “And some of your money leaked out elsewhere: into promises, dice rolls, other people’s baskets.”',
          ),
        },
        {
          text: L(
            'В последния ден Нела подрежда книгите в кашони. Тефтерът отива в раницата ѝ. Следващия път ще знае откъде идват парите и накъде текат.',
            'On the last day Nella packs the books into boxes. The ledger goes into her backpack. Next time she’ll know where the money comes from and where it flows.',
          ),
        },
        epilogue.keptBook,
        epilogue.juno,
        epilogue.debt,
        epilogue.odile,
        letter,
      ],
      end: { next: null, ending: 'close' },
    },
  },
}
