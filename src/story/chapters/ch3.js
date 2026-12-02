import { L } from '../helpers.js'
import { realReturn, bondPrice } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'


export default {
  id: 'ch3',
  number: 3,
  title: L('Невидимият крадец', 'The Invisible Thief'),
  topic: L('Инфлация, реална доходност, ценова сила', 'Inflation, real return, pricing power'),
  start: 'ch3-start',
  passages: {
    'ch3-start': {
      vars: (rand, level) => {
        const old = level === 'easy' ? pickFrom(rand, [1000, 1200]) : pickFrom(rand, [1100, 1200, 1250]) // every increase in whole euros
        const pct = level === 'easy' ? pickFrom(rand, [5, 10]) : pickFrom(rand, [4, 5, 6, 8])
        return { old, pct, now: Math.round(old * (1 + pct / 100)), diff: Math.round((old * pct) / 100) }
      },
      text: [
        L(
          'Миналия месец кашонът с нови книги струваше {old} €. Днес фактурата за абсолютно същите заглавия е {now} €. „Всичко поскъпва“, свива рамене куриерът. „Хлябът, токът, хартията.“',
          'Last month the carton of new books cost {old} €. Today the invoice for exactly the same titles is {now} €. “Everything’s getting pricier,” the courier shrugs. “Bread, electricity, paper.”',
        ),
      ],
      lesson: 'inflation',
      task: {
        id: 'ch3-inflation',
        prompt: L('С колко процента са поскъпнали книгите?', 'By what percentage did the books get more expensive?'),
        answer: (v) => v.pct,
        tolerance: 0.05,
        unit: '%',
        hint: L('Раздели разликата ({diff} €) на старата цена ({old} €) и умножи по 100.', 'Divide the difference ({diff} €) by the old price ({old} €) and multiply by 100.'),
        explain: L(
          '{diff} ÷ {old} × 100 = {pct}%. Ако заплатите и цените в книжарницата не растат със същото темпо, всеки месец остава по-малко.',
          '{diff} ÷ {old} × 100 = {pct}%. If wages and the shop’s prices don’t grow at the same pace, there is less left every month.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Помисли какво значи това за спестяванията', 'Think about what this means for savings'), to: 'ch3-real', requiresTask: true }],
    },

    'ch3-real': {
      vars: (rand, level) => {
        const [dep, inf] = level === 'easy' ? pickFrom(rand, [[2, 5], [3, 6]]) : pickFrom(rand, [[3, 5], [2, 6], [4, 7], [3, 8]])
        const exact = realReturn(dep, inf)
        return { dep, inf, real: dep - inf, exactBg: exact.toFixed(1).replace('.', ','), exactEn: exact.toFixed(1) }
      },
      text: [
        L(
          'Нела се сеща за спестовната сметка на квартала: {dep}% годишно. „Сигурни пари“, казва рекламата. Но ако цените растат с {inf}% годишно…',
          'Nella thinks of the neighbourhood savings account: {dep}% a year. “Safe money,” says the advert. But if prices rise {inf}% a year…',
        ),
      ],
      extra: [
        {
          if: { flag: 'keptCash' },
          text: L(
            'А 1 000-те евро в чекмеджето не носят дори тези {dep}%. Те само губят стойност.',
            'And the 1,000 euros in the drawer don’t even earn those {dep}%. They only lose value.',
          ),
        },
      ],
      lesson: 'realReturn',
      task: {
        id: 'ch3-real-return',
        prompt: L(
          'Приблизително каква е реалната доходност на сметката в проценти? (Може да е отрицателна.)',
          'Roughly what is the account’s real return in percent? (It can be negative.)',
        ),
        answer: (v) => v.real,
        tolerance: 0.45, // the rough answer and the exact one are both right
        unit: '%',
        hint: L('Номинална доходност минус инфлацията.', 'Nominal return minus inflation.'),
        explain: L(
          '{dep} − {inf} = {real}%. Точната сметка дава {exactBg}%. Числото в сметката расте, но купува все по-малко.',
          '{dep} − {inf} = {real}%. The exact calculation gives {exactEn}%. The number in the account grows, but it buys less and less.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Обърни страницата', 'Turn the page'), to: 'ch3-bonds', requiresTask: true }],
    },

    // ── Grandpa's bonds: when rates rise, bond prices fall ─────────────────
    'ch3-bonds': {
      vars: (rand, level) => {
        const face = level === 'easy' ? 1000 : pickFrom(rand, [800, 1000, 1200])
        const coupon = level === 'easy' ? 4 : pickFrom(rand, [3, 4])
        const market = coupon + 2
        const price = Math.round(bondPrice(face, coupon, 3, market))
        return { face, coupon, market, price, income: (face * coupon) / 100, loss: face - price }
      },
      tools: ['bonds'],
      text: [
        L(
          'Между страниците за инфлацията е пъхнат зелен плик с герб: държавни облигации за {face} €, купени от дядо в годината, когато Нела се е родила. Всяка година носят {coupon}% лихва, т.нар. купон, а след три години държавата връща всичките {face} €.',
          'Tucked between the pages on inflation is a green envelope with a coat of arms: government bonds worth {face} €, bought by grandpa the year Nella was born. Every year they pay {coupon}% interest, the coupon, and in three years the state pays back the full {face} €.',
        ),
        L(
          'Банката обаче казва, че днес новите облигации носят {market}%. Затова някой, който иска да купи дядовите сега, ще даде за тях само {price} €. Толкова струват и в тефтера, докато не наближи падежът.',
          'The bank says, though, that new bonds now pay {market}%. So anyone buying grandpa’s bonds today would pay only {price} € for them. That is also what they are worth in the ledger until maturity comes closer.',
        ),
      ],
      lesson: 'bonds',
      task: {
        id: 'ch3-coupon',
        prompt: L('Колко евро купон носят облигациите на година?', 'How many euros of coupon do the bonds pay a year?'),
        answer: (v) => v.income,
        tolerance: 0,
        unit: '€',
        hint: L('{coupon}% от {face} €', '{coupon}% of {face} €'),
        explain: L(
          '{face} × {coupon}% = {income} € на година. Цената пада, защото новите облигации носят {market}%: никой няма да плати пълна цена за {coupon}%. Но ако ги задържиш до падежа, получаваш всички купони и пълните {face} €.',
          '{face} × {coupon}% = {income} € a year. The price falls because new bonds pay {market}%: nobody pays full price for {coupon}%. But if you hold them to maturity, you get every coupon and the full {face} €.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [
        {
          text: L('Задръж ги до падежа', 'Hold them to maturity'),
          to: 'ch3-vat',
          requiresTask: true,
          // counted at today's market price; it climbs back to the face value by maturity
          effects: (v) => ({
            invested: v.price,
            cash: v.income,
            flags: { bondsHeld: true },
            ledger: L(`Облигациите на дядо (днес ${v.price} €, на падежа ${v.face} €) + купон`, `Grandpa’s bonds (${v.price} € today, ${v.face} € at maturity) + coupon`),
          }),
        },
        {
          text: L('Продай ги сега на пазара', 'Sell them now on the market'),
          to: 'ch3-vat',
          requiresTask: true,
          effects: (v) => ({ cash: v.price, flags: { bondsSold: true }, ledger: L('Облигациите на дядо, продадени под номинала', 'Grandpa’s bonds, sold below face value') }),
        },
      ],
    },

    // ── VAT: what part of the price belongs to the state ────────────────────
    'ch3-vat': {
      vars: (rand, level) => {
        const price = level === 'easy' ? pickFrom(rand, [12, 24]) : pickFrom(rand, [18, 24, 30, 36])
        return { price, net: price / 1.2, vat: price / 6, wrong: Math.round(price * 20) / 100 }
      },
      text: [
        L(
          'До касата Нела продава и тефтери, като този на дядо. Един струва {price} €, с включен ДДС от 20%. Куриерът, който чака подпис, подхвърля: „ДДС-то значи е 20% от цената, нали?“',
          'Next to the till Nella also sells notebooks like grandpa’s. One costs {price} €, including 20% VAT. The courier waiting for a signature remarks: “So the VAT is 20% of the price, right?”',
        ),
      ],
      lesson: 'vat',
      task: {
        id: 'ch3-vat',
        tool: 'calc',
        prompt: L('Колко евро от цената на един тефтер са ДДС?', 'How many euros of a notebook’s price are VAT?'),
        answer: (v) => v.vat,
        tolerance: 0.05,
        unit: '€',
        hint: L('ДДС е 20% от цената без ДДС. Цената без ДДС е {price} ÷ 1,2.', 'VAT is 20% of the price before VAT. The price before VAT is {price} ÷ 1.2.'),
        explain: L(
          '{price} ÷ 1,2 = {net} € е цената без ДДС, а ДДС е {vat} €. Не {wrong} €: двайсетте процента са от цената преди данъка, не от крайната. Тези пари не са на книжарницата. Тя само ги събира за държавата.',
          '{price} ÷ 1.2 = {net} € is the price before VAT, and the VAT is {vat} €. Not {wrong} €: the twenty percent is of the price before tax, not of the final one. That money isn’t the shop’s. It only collects it for the state.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Обърни страницата', 'Turn the page'), to: 'ch3-prices', requiresTask: true }],
    },

    'ch3-prices': {
      text: [
        L(
          'Ако цените на книгите останат същите, по-скъпите доставки ще изядат печалбата. Ако ги вдигне, клиентите може да отидат в големия онлайн магазин. Пенс зяпа от рафта, сякаш чака решението.',
          'If book prices stay the same, the pricier deliveries will eat the profit. If she raises them, customers may go to the big online store. Pence stares down from the shelf as if waiting for the decision.',
        ),
      ],
      lesson: 'pricing',
      choices: [
        {
          text: L('Вдигни цените с 5%', 'Raise prices by 5%'),
          to: 'ch3-end',
          roll: {
            need: 4,
            bonus: { knowledge: 6 },
            label: L('Ще приемат ли клиентите новите цени?', 'Will customers accept the new prices?'),
            success: { to: 'ch3-end', effects: { shop: { basket: 1 } } },
            fail: { to: 'ch3-end', effects: { shop: { basket: 1, customers: -15 }, flags: { lostCustomers: true } } },
          },
        },
        {
          text: L('Запази цените и поеми поскъпването', 'Keep prices and absorb the increase'),
          to: 'ch3-end',
          effects: { shop: { cogsPct: 2 } },
        },
        {
          text: L('Създай нещо, което онлайн магазинът няма: съботен клуб за четене с чай', 'Create something the online store can’t: a Saturday reading club with tea'),
          to: 'ch3-club',
          effects: { cash: -40, knowledge: 1, shop: { reputation: 15 }, flags: { readingClub: true }, ledger: L('Чай и бисквити за клуба', 'Tea and biscuits for the club') },
        },
      ],
    },

    'ch3-club': {
      text: [
        L(
          'В първата събота идват седем души, във втората четиринайсет. Хората купуват книгата на месеца тук, на пълна цена, защото искат да са част от разговора. Никой не пита защо не е по-евтино онлайн.',
          'On the first Saturday seven people come, on the second fourteen. People buy the book of the month here, at full price, because they want to be part of the conversation. Nobody asks why it isn’t cheaper online.',
        ),
      ],
      choices: [
        {
          text: L('Запиши приходите от клуба', 'Record the club’s income'),
          to: 'ch3-end',
          effects: { cash: 90, shop: { customers: 15 }, ledger: L('Продажби от първия клуб', 'First club sales') },
        },
      ],
    },

    'ch3-end': {
      text: [
        L(
          'В петък на вратата чука непозната жена с дълго палто и телефон, на който светят зелени и червени свещи. „Аз съм леля ти Одил. Дядо ти ме помоли да те науча на едно нещо. Най-опасното.“',
          'On Friday a woman in a long coat knocks on the door, her phone glowing with green and red candles. “I’m your aunt Odile. Your grandfather asked me to teach you one thing. The most dangerous one.”',
        ),
      ],
      end: { next: 'ch4' },
    },
  },
}
