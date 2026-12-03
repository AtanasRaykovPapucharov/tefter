import { L } from '../helpers.js'
import { annualizeMonthly } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'


export default {
  id: 'ch6',
  number: 6,
  title: L('Измамата', 'The Scam'),
  topic: L('Финансови пирамиди, червени флагове', 'Ponzi schemes, red flags'),
  start: 'ch6-start',
  passages: {
    'ch6-start': {
      vars: (rand, level, state) => {
        const pct = level === 'easy' ? pickFrom(rand, [10, 20]) : pickFrom(rand, [8, 10, 12, 15])
        const annual = Math.round(annualizeMonthly(pct) * 100) / 100
        const factor = (1 + pct / 100) ** 12
        return {
          pct,
          annual,
          depRate: state?.vars?.['ch2-start']?.rate ?? 4, // the deposit from chapter 2
          payout: 3 * pct, // the first month's "profit" on 300 €
          annualRound: Math.round(annual),
          growth: { bg: (1 + pct / 100).toFixed(2).replace('.', ','), en: (1 + pct / 100).toFixed(2) },
          factorBg: factor.toFixed(2).replace('.', ','),
          factorEn: factor.toFixed(2),
        }
      },
      text: [
        L(
          '„Златен кръг“, обяснява Тео с блеснали очи. „Влагаш колкото искаш и получаваш гарантирани {pct}% всеки месец. А за всеки приятел, когото доведеш, ти дават бонус 50 €. Вече имам шестима!“',
          '“Golden Circle,” Teo explains with shining eyes. “You put in as much as you want and get a guaranteed {pct}% every month. And for every friend you bring, they give you a 50 € bonus. I already have six!”',
        ),
        L(
          'Нела пита с какво се занимава фирмата. „Търговия… с изкуствен интелект… международна“, отговаря Тео. „Важното е, че плаща.“',
          'Nella asks what the company actually does. “Trading… with artificial intelligence… international,” Teo replies. “What matters is that it pays.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'routeTrader' },
          text: L(
            'Нела мисли за дневника на Одил. Най-добрият търговец, когото познава, печели в по-малко от половината сделки. „Гарантирано всеки месец“ не съществува в нито един истински дневник.',
            'Nella thinks of Odile’s journal. The best trader she knows wins fewer than half her trades. “Guaranteed every month” doesn’t exist in any real journal.',
          ),
        },
        {
          if: { flag: 'routeInvestor' },
          text: L(
            'Нела сравнява наум. Световният индексен фонд расте средно с около 7% на година, и то с години на спадове. Тук обещават {pct}% всеки месец.',
            'Nella compares in her head. The world index fund grows by about 7% a year on average, with down years along the way. Here they promise {pct}% every month.',
          ),
        },
        {
          if: { flag: 'routeEntrepreneur' },
          text: L(
            'Нела знае колко кафета трябват, за да се изплати една машина. А тук никой не може да каже какво изобщо продава фирмата.',
            'Nella knows how many coffees it takes to pay off one machine. Here nobody can even say what the company sells.',
          ),
        },
        {
          if: { flag: 'fomo' },
          text: L(
            'Нела си спомня МЕГАМУН и как Тео тогава също казваше, че „този път е различно“.',
            'Nella remembers MEGAMOON, and how Teo said back then too that “this time it’s different”.',
          ),
        },
      ],
      lesson: 'ponzi',
      task: {
        id: 'ch6-annual',
        prompt: L(
          'Ако {pct}% на месец наистина се натрупват 12 месеца, на колко процента годишна доходност отговаря това?',
          'If {pct}% a month really compounds for 12 months, what yearly return in percent is that?',
        ),
        answer: (v) => v.annual,
        tolerance: 1,
        unit: '%',
        hint: L('(1 + {pct}/100) на 12-та степен, минус 1, по 100.', '(1 + {pct}/100) to the power of 12, minus 1, times 100.'),
        explain: L(
          'Множителят за година е {factorBg}, значи около {annualRound}% годишно. Депозитът от банката носеше {depRate}% годишно. Нищо законно не гарантира такава доходност. Ако го обещават, парите идват от следващите вложители.',
          'The yearly multiplier is {factorEn}, so about {annualRound}% a year. The bank deposit paid {depRate}% a year. Nothing legal guarantees a return like that. If someone promises it, the money comes from the next investors.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Реши какво да направиш', 'Decide what to do'), to: 'ch6-choice', requiresTask: true }],
    },

    'ch6-choice': {
      text: [
        L(
          'Тео оставя брошурата на щанда. На гърба с дребен шрифт пише: „Изтегляне на средства до 90 работни дни.“ Пенс ляга точно върху нея.',
          'Teo leaves the brochure on the counter. On the back, in small print: “Withdrawals within 90 working days.” Pence lies down right on top of it.',
        ),
      ],
      choices: [
        {
          text: L('Покажи на Тео сметката и откажи', 'Show Teo the calculation and refuse'),
          to: 'ch6-warn',
          effects: { knowledge: 1, trust: { teo: 1 } },
        },
        {
          text: L('Пробвай с 300 €: ако плати, значи е истинско', 'Try it with 300 €: if it pays, it must be real'),
          to: 'ch6-bait',
          minCash: 300,
          effects: { cash: -300, flags: { goldenCircle: true }, ledger: L('300 € в „Златен кръг“', '300 € into “Golden Circle”') },
        },
        {
          text: L('Подай сигнал до финансовия регулатор', 'Report it to the financial regulator'),
          to: 'ch6-report',
          effects: { knowledge: 2, trust: { teo: 1 }, shop: { reputation: 10 }, flags: { reported: true } },
        },
        // only the trader asks for a track record
        {
          text: L('Поискай им дневника: всяка сделка, с дата и резултат', 'Ask for their journal: every trade, with a date and a result'),
          if: { flag: 'routeTrader' },
          to: 'ch6-journal',
          effects: { knowledge: 1 },
        },
        // only a shop with a café has a room to rent out
        {
          text: L('Дай им кафенето за вечерна презентация срещу 200 € наем', 'Rent them the café for an evening presentation, for 200 €'),
          if: { anyFlag: ['cafe', 'teaCorner'] },
          to: 'ch6-venue',
          effects: { cash: 200, flags: { hostedScam: true }, ledger: L('Наем за презентацията на „Златен кръг“', 'Rent for the “Golden Circle” presentation') },
        },
      ],
    },

    'ch6-journal': {
      text: [
        L(
          'Тео пита в чата на „Златен кръг“. Отговорът идва веднага: „Стратегията е тайна. Ето отзиви от доволни клиенти.“ Следват снимки на екрани с огромни печалби. Нито една загуба.',
          'Teo asks in the Golden Circle chat. The answer comes at once: “The strategy is secret. Here are reviews from happy clients.” Then screenshots of huge profits. Not a single loss.',
        ),
        L(
          'Нела отваря собствения си дневник. Половината редове в него са червени. „Истинският дневник винаги има загуби, Тео. Дневник без загуби е реклама.“',
          'Nella opens her own journal. Half its lines are red. “A real journal always has losses, Teo. A journal without losses is an advert.”',
        ),
      ],
      lesson: 'trackRecord',
      choices: [
        { text: L('Покажи на Тео сметката и откажи', 'Show Teo the calculation and refuse'), to: 'ch6-warn', effects: { trust: { teo: 1 }, flags: { skeptic: true } } },
        {
          text: L('Подай сигнал до финансовия регулатор', 'Report it to the financial regulator'),
          to: 'ch6-report',
          effects: { knowledge: 2, trust: { teo: 1 }, shop: { reputation: 10 }, flags: { reported: true } },
        },
      ],
    },

    'ch6-venue': {
      text: [
        L(
          'Вечерта книжарницата е пълна с хора със златни значки. Говорителят обещава яхти. Нела брои 200-те евро и си казва, че тя само дава стаята под наем.',
          'That evening the shop is full of people with golden badges. The speaker promises yachts. Nella counts the 200 euros and tells herself she is only renting out a room.',
        ),
        L(
          'Две седмици по-късно „Златен кръг“ се срива. В новините снимката е от нейното кафене, с табелата на „Бялата сова“ зад говорителя. Хората не помнят кой ги е измамил. Помнят къде.',
          'Two weeks later Golden Circle collapses. In the news, the photo is from her café, with the White Owl sign behind the speaker. People don’t remember who cheated them. They remember where.',
        ),
      ],
      onEnter: { shop: { reputation: -25, customers: -20 } },
      lesson: 'reputation',
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-payslip' }],
    },

    'ch6-bait': {
      vars: (rand, level, state) => state.vars?.['ch6-start'] || { pct: 10, payout: 30 },
      text: [
        L(
          'След месец в сметката на Нела наистина пристигат {payout} €, точно {pct}%. „Видя ли!“, пише Тео. В приложението на „Златен кръг“ има голям зелен бутон „Вложи още“ и малък сив „Заяви изтегляне“.',
          'A month later {payout} € really arrive in Nella’s account, exactly {pct}%. “See!” Teo writes. The Golden Circle app has a big green “Invest more” button and a small grey “Request withdrawal”.',
        ),
      ],
      onEnter: (v) => ({ cash: v.payout, ledger: L('Първа „печалба“ от „Златен кръг“', 'First “profit” from “Golden Circle”') }),
      choices: [
        {
          text: L('Заяви изтегляне на всичко, веднага', 'Request a withdrawal of everything, right away'),
          to: 'ch6-frozen',
          roll: {
            need: 4,
            bonus: { knowledge: 12 },
            label: L('Ще ти върнат ли парите, преди да е станало късно?', 'Will they return your money before it’s too late?'),
            success: { to: 'ch6-out', effects: { cash: 300, ledger: L('Изтеглени от „Златен кръг“', 'Withdrawn from “Golden Circle”') } },
            fail: { to: 'ch6-frozen' },
          },
        },
        {
          text: L('Вложи още 500 €: щом плаща, защо не', 'Invest 500 € more: it pays, so why not'),
          to: 'ch6-collapse',
          minCash: 500,
          effects: { cash: -500, flags: { greedy: true }, ledger: L('Още 500 € в „Златен кръг“', '500 € more into “Golden Circle”') },
        },
        {
          text: L('Доведи приятелка за бонуса от 50 €', 'Bring a friend for the 50 € bonus'),
          to: 'ch6-collapse',
          effects: { cash: 50, trust: { juno: -3 }, shop: { reputation: -10 }, flags: { recruited: true }, ledger: L('Бонус за доведен приятел', 'Bonus for a referred friend') },
        },
      ],
    },

    'ch6-out': {
      text: [
        L(
          'Пет дни по-късно парите се връщат: 300 €. Седмица след това приложението на „Златен кръг“ спира да работи. Нела е от малкото, които са излезли навреме, и знае, че е било на косъм.',
          'Five days later the money comes back: 300 €. A week after that, the Golden Circle app stops working. Nella is one of the few who got out in time, and she knows it was close.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-collapse-news', effects: { trust: { teo: 1 } } }],
    },

    'ch6-frozen': {
      text: [
        L(
          'Отговорът идва автоматично: „Поради голям интерес тегленията са временно спрени. Благодарим за търпението!“ На следващия ден същото пише и на всички останали.',
          'The reply is automatic: “Due to high demand, withdrawals are temporarily suspended. Thank you for your patience!” The next day everyone else gets the same message.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-collapse' }],
    },

    'ch6-collapse': {
      art: 'collapse',
      vars: (rand, level, state) => state.vars?.['ch6-start'] || { payout: 30 },
      text: [
        L(
          'В новините казват, че „Златен кръг“ е бил пирамида: старите участници са получавали „печалби“ от парите на новите. Когато новите хора свършили, свършили и парите. Основателите са в чужбина.',
          'The news says Golden Circle was a Ponzi scheme: old members received “profits” from new members’ money. When new people ran out, so did the money. The founders are abroad.',
        ),
      ],
      extra: [
        {
          if: { flag: 'greedy' },
          text: L('Нела е загубила 800 €. Първите {payout} € „печалба“ са били стръвта.', 'Nella has lost 800 €. The first {payout} € of “profit” were the bait.'),
        },
        {
          if: { flag: 'recruited' },
          text: L(
            'Най-тежкото не са парите. Приятелката ѝ Джуно също е загубила спестяванията си, защото се е доверила на Нела.',
            'The worst part isn’t the money. Her friend Juno has also lost her savings, because she trusted Nella.',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-payslip' }],
    },

    'ch6-collapse-news': {
      text: [
        L(
          'В новините казват, че „Златен кръг“ е бил пирамида. Тео е загубил всичко, включително парите на шестимата приятели, които е довел. Нела му носи чай и не казва „нали ти казах“.',
          'The news says Golden Circle was a Ponzi scheme. Teo has lost everything, including the money of the six friends he brought in. Nella brings him tea and doesn’t say “I told you so”.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-payslip', effects: { trust: { teo: 1 } } }],
    },

    'ch6-warn': {
      vars: (rand, level, state) => state.vars?.['ch6-start'] || {},
      text: [
        L(
          'Нела показва на Тео сметката: {annualRound}% годишно. „Ако някой можеше да прави това, щеше да е най-богатият човек на света. Защо ще му трябват точно твоите приятели?“ Тео дълго гледа числото.',
          'Nella shows Teo the calculation: {annualRound}% a year. “If anyone could do that, they’d be the richest person in the world. Why would they need your friends in particular?” Teo stares at the number for a long time.',
        ),
      ],
      extra: [
        {
          if: { flag: 'skeptic' },
          text: L(
            'Той си спомня трите въпроса, които Нела му зададе за МЕГАМУН. Същия ден изтегля каквото може.',
            'He remembers the three questions Nella asked him about MEGAMOON. That same day he withdraws what he can.',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-payslip' }],
    },

    'ch6-report': {
      text: [
        L(
          'Нела попълва сигнала на сайта на финансовия регулатор и прилага брошурата. Две седмици по-късно комисията публикува предупреждение за „Златен кръг“. Десетки хора не влагат, а Тео успява да изтегли част от парите си.',
          'Nella fills in the report on the financial regulator’s website and attaches the brochure. Two weeks later the commission publishes a warning about Golden Circle. Dozens of people don’t invest, and Teo manages to withdraw part of his money.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-payslip' }],
    },

    // ── Honest money: gross and net ─────────────────────────────────────────
    'ch6-payslip': {
      vars: (rand, level) => {
        const gross = level === 'easy' ? pickFrom(rand, [400, 500]) : pickFrom(rand, [400, 450, 520, 600])
        const ins = level === 'easy' ? 14 : 13.78 // the worker's social insurance, %
        const contributions = Math.round(gross * ins) / 100
        const tax = Math.round((gross - contributions) * 10) / 100 // 10% of what is left
        return { gross, ins, contributions, tax, net: Math.round((gross - contributions - tax) * 100) / 100 }
      },
      text: [
        L(
          'След „Златен кръг“ Тео си намира работа в склад през съботите и неделите. Седмица по-късно влиза с първия си фиш за заплата. „Пише {gross} €, а получих по-малко! Крадат ли ме?“',
          'After Golden Circle, Teo finds a weekend job at a warehouse. A week later he comes in with his first payslip. “It says {gross} €, but I got less! Are they robbing me?”',
        ),
        L(
          'Нела чете фиша. Брутна заплата {gross} €. От нея се удържат {ins}% осигуровки за пенсия и здраве, а от остатъка 10% данък.',
          'Nella reads the payslip. Gross pay {gross} €. {ins}% is taken for pension and health insurance, and 10% tax from what is left.',
        ),
      ],
      lesson: 'payslip',
      task: {
        id: 'ch6-net',
        tool: 'calc',
        prompt: L('Колко евро получава Тео на ръка (нетна заплата)?', 'How many euros does Teo take home (net pay)?'),
        answer: (v) => v.net,
        tolerance: 0.5,
        unit: '€',
        hint: L(
          'Първо осигуровките: {ins}% от {gross} €. После 10% данък от остатъка. Каквото остане, е нетното.',
          'First the insurance: {ins}% of {gross} €. Then 10% tax on what is left. Whatever remains is the net pay.',
        ),
        explain: L(
          'Осигуровки {contributions} €, данък {tax} €, на ръка {net} €. Никой не краде Тео: осигуровките са бъдещата му пенсия и лекарят, когато се разболее. Затова при обява за работа винаги питай: „Бруто или нето?“',
          'Insurance {contributions} €, tax {tax} €, take-home {net} €. Nobody is robbing Teo: the insurance is his future pension and the doctor when he’s ill. That’s why with any job offer you ask: “Gross or net?”',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Обясни му фиша', 'Explain the payslip to him'), to: 'ch6-seed', requiresTask: true, effects: { trust: { teo: 1 } } }],
    },

    // ── Grandpa's twelve words ────────────────────────────────────────────
    'ch6-seed': {
      text: [
        L(
          'Вечерта, докато прелиства тефтера, Нела забелязва нещо, което досега е взимала за драсканици. В полетата на една страница, с дребния почерк на дядо Аурел, са изписани дванайсет думи. Под тях: „Лумен, 2015, 50 €. Не казвай на никого думите.“',
          'That evening, leafing through the ledger, Nella notices something she had taken for doodles. In the margins of one page, in Grandpa Aurel’s tiny handwriting, twelve words are written out. Beneath them: “Lumen, 2015, 50 €. Don’t tell anyone the words.”',
        ),
        L(
          'И още един ред, подчертан: „Змията захапва опашката си. Цената също.“',
          'And one more line, underlined: “The snake bites its own tail. So does the price.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'fomo' },
          text: L(
            'Нела си спомня МЕГАМУН. Лумен не е монета от видео с ракети. Дядо я е купил преди единайсет години и просто я е забравил в полетата.',
            'Nella remembers MEGAMOON. Lumen isn’t a coin from a video full of rockets. Grandpa bought it eleven years ago and simply left it in the margins.',
          ),
        },
      ],
      lesson: 'seedPhrase',
      tools: ['wallet', 'trader'],
      choices: [{ text: L('Провери колко струва Лумен днес', 'Check what Lumen is worth today'), to: 'ch6-crypto' }],
    },

    'ch6-crypto': {
      vars: (rand, level) => {
        const now = level === 'easy' ? pickFrom(rand, [1500, 2000]) : pickFrom(rand, [1400, 1650, 1900, 2100])
        const peak = level === 'easy' ? 4000 : pickFrom(rand, [3600, 4000, 4500])
        const drop = level === 'easy' ? 75 : pickFrom(rand, [60, 70, 75, 80])
        return { now, peak, drop, bottom: Math.round(peak * (1 - drop / 100)), half: Math.round(now / 2) }
      },
      text: [
        L(
          'Тео, който разбира от приложения повече от всеки, помага да намерят цената, без да въвеждат думите никъде. Днес портфейлът на дядо струва {now} €. Преди няколко години е стигнал {peak} €. После за няколко месеца е паднал до {bottom} €.',
          'Teo, who knows apps better than anyone, helps them find the price without typing the words anywhere. Today grandpa’s wallet is worth {now} €. A few years ago it reached {peak} €. Then, within a few months, it fell to {bottom} €.',
        ),
      ],
      lesson: 'cryptoVolatility',
      task: {
        id: 'ch6-drawdown',
        tool: 'calc',
        prompt: L('С колко процента е паднал портфейлът от върха до дъното?', 'By what percentage did the wallet fall from the peak to the bottom?'),
        answer: (v) => v.drop,
        tolerance: 0.5,
        unit: '%',
        hint: L('(Връх − Дъно) ÷ Връх × 100: ({peak} − {bottom}) ÷ {peak} × 100', '(Peak − Bottom) ÷ Peak × 100: ({peak} − {bottom}) ÷ {peak} × 100'),
        explain: L(
          '({peak} − {bottom}) ÷ {peak} × 100 = {drop}%. Който е купил на върха, е загубил повече от половината, а за да се върне до върха, цената трябва после да се умножи няколко пъти. Затова криптото е малка част от парите, не всичко.',
          '({peak} − {bottom}) ÷ {peak} × 100 = {drop}%. Anyone who bought at the peak lost more than half, and to get back to the peak the price then has to multiply several times. That is why crypto is a small part of your money, not all of it.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Реши какво да направиш с наследството', 'Decide what to do with the inheritance'), to: 'ch6-decide', requiresTask: true }],
    },

    'ch6-decide': {
      vars: (rand, level, state) => state.vars?.['ch6-crypto'] || {},
      text: [
        L(
          'Телефонът на Нела иззвънява със съобщение от непознат профил: „Здравейте! Аз съм от поддръжката на Лумен. За да защитим портфейла ви, изпратете ни 12-те думи.“ Тео пребледнява. Лелята казва: „Решението е твое. Но първо реши колко от тези пари можеш да загубиш.“',
          'Nella’s phone buzzes with a message from an unknown account: “Hello! I’m from Lumen support. To protect your wallet, please send us the 12 words.” Teo goes pale. Her aunt says: “It’s your decision. But first decide how much of this money you can afford to lose.”',
        ),
      ],
      tools: ['trader'],
      choices: [
        {
          text: L('Продай всичко и сложи парите в книжарницата', 'Sell everything and put the money into the bookshop'),
          to: 'ch6-end-crypto',
          effects: (v) => ({ cash: v.now, flags: { cryptoSold: true }, ledger: L('Продаден Лумен на дядо', 'Sold grandpa’s Lumen') }),
        },
        {
          text: L('Продай половината, задръж половината', 'Sell half, keep half'),
          to: 'ch6-swing',
          effects: (v) => ({
            cash: v.half,
            crypto: v.now - v.half,
            trust: { odile: 1 },
            flags: { cryptoKept: true, rebalanced: true },
            ledger: L('Половината Лумен продадена', 'Half the Lumen sold'),
          }),
        },
        {
          text: L('Задръж всичко: дядо го е държал единайсет години', 'Keep it all: grandpa held it for eleven years'),
          to: 'ch6-swing',
          effects: (v) => ({ crypto: v.now, flags: { cryptoKept: true }, ledger: L('Лумен на дядо, задържан', 'Grandpa’s Lumen, kept') }),
        },
        {
          text: L('Изпрати думите на „поддръжката“, за всеки случай', 'Send the words to “support”, just in case'),
          to: 'ch6-seed-scam',
          effects: { trust: { teo: -1 }, flags: { seedScam: true } },
        },
      ],
    },

    'ch6-swing': {
      text: [
        L(
          'Две седмици Нела не спи добре. Всяка сутрин първото, което гледа, е цената. Лелята ѝ казва, че това е най-скъпата такса на криптото: не тази на борсата, а тази, която плащаш със съня си.',
          'For two weeks Nella sleeps badly. Every morning the first thing she looks at is the price. Her aunt tells her that this is crypto’s most expensive fee: not the exchange’s, but the one you pay with your sleep.',
        ),
      ],
      tools: ['trader'],
      choices: [
        {
          text: L('Погледни цената', 'Look at the price'),
          to: 'ch6-end-crypto',
          roll: {
            need: 4,
            label: L('Накъде ще тръгне Лумен?', 'Which way will Lumen go?'),
            success: { to: 'ch6-end-crypto', effects: (v, s) => ({ crypto: Math.round(s.crypto * 0.4), ledger: L('Лумен +40%', 'Lumen +40%') }) },
            fail: { to: 'ch6-end-crypto', effects: (v, s) => ({ crypto: -Math.round(s.crypto * 0.45), ledger: L('Лумен −45%', 'Lumen −45%') }) },
          },
        },
      ],
    },

    'ch6-seed-scam': {
      text: [
        L(
          'Отговорът идва след минута: „Благодаря! Портфейлът ви е защитен.“ След още една портфейлът е празен. Профилът на „поддръжката“ вече не съществува. Единайсет години търпение изчезват за шейсет секунди.',
          'The reply comes a minute later: “Thank you! Your wallet is protected.” A minute after that, the wallet is empty. The “support” account no longer exists. Eleven years of patience vanish in sixty seconds.',
        ),
        L(
          'Нела дълго гледа дванайсетте думи в полетата. Сега са просто думи. Дядо е написал „не казвай на никого“. Не е имал предвид семейството.',
          'Nella stares at the twelve words in the margins for a long time. Now they are just words. Grandpa wrote “don’t tell anyone”. He didn’t mean the family.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end-crypto' }],
    },

    'ch6-end-crypto': {
      text: [
        L(
          'Нела отваря тефтера и до дванайсетте думи записва какво е направила и защо. Ако след още единайсет години някой намери тази страница, нека знае не само думите, а и урока.',
          'Nella opens the ledger and, next to the twelve words, writes down what she did and why. If someone finds this page eleven years from now, let them know not just the words but the lesson.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end' }],
    },

    'ch6-end': {
      text: [
        L(
          'В пощенската кутия има плик от наемодателя, господин Орин. „Шестте месеца изтичат. В понеделник ще мина за отчета. Покажете ми, че книжарницата може да живее.“',
          'In the letterbox there’s an envelope from the landlord, Mr. Orrin. “The six months are up. I’ll come by on Monday for the report. Show me the bookshop can survive.”',
        ),
      ],
      end: { next: 'ch7' },
    },
  },
}
