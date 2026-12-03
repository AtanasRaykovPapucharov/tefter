import { L } from '../helpers.js'
import { compound, simple, ruleOf72, cents } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'

const nf = (v) => cents(v)

const GIFT = 1000

export default {
  id: 'ch2',
  number: 2,
  title: L('Парите правят деца', 'Money That Has Children'),
  topic: L('Сложна лихва, правилото на 72, FOMO', 'Compound interest, the rule of 72, FOMO'),
  start: 'ch2-start',
  passages: {
    'ch2-start': {
      vars: (rand, level) => {
        // realistic deposit rates; the easy level keeps round numbers and two years
        const [rate, years] = level === 'easy' ? pickFrom(rand, [[5, 2], [4, 2], [2, 2]]) : pickFrom(rand, [[3, 3], [4, 3], [5, 3], [4, 4]])
        return {
          gift: GIFT,
          rate,
          years,
          result: nf(compound(GIFT, rate, years)),
          simpleResult: nf(simple(GIFT, rate, years)),
          diff: nf(compound(GIFT, rate, years) - simple(GIFT, rate, years)),
          r30: Math.round(compound(GIFT, rate, 30)),
          s30: Math.round(simple(GIFT, rate, 30)),
        }
      },
      text: [
        L(
          'В банковия плик има писмо: „Нела, ако четеш това, значи книжарницата вече е твоя. Оставям ти 1 000 €. Не са много. Но ако ги оставиш да работят, ще те изненадат.“',
          'In the bank envelope there is a letter: “Nella, if you’re reading this, the bookshop is yours now. I’m leaving you 1,000 €. It isn’t much. But if you let it work, it will surprise you.”',
        ),
        L(
          'Служителката в банката предлага срочен депозит: {rate}% годишна лихва, която всяка година се добавя към сумата. За {years} години.',
          'The bank clerk offers a term deposit: {rate}% yearly interest, added to the balance every year. For {years} years.',
        ),
      ],
      lesson: 'compound',
      task: {
        id: 'ch2-compound',
        tool: 'compound',
        prompt: L(
          'Колко евро ще има по депозита след {years} години? Закръгли до стотинки.',
          'How many euros will the deposit hold after {years} years? Round to cents.',
        ),
        answer: (v) => v.result,
        tolerance: 0.5,
        unit: '€',
        hint: L(
          'Всяка година сумата се умножава по (1 + лихвата): 1 000 × (1 + {rate}/100), повторено {years} пъти.',
          'Each year the balance is multiplied by (1 + the rate): 1,000 × (1 + {rate}/100), repeated {years} times.',
        ),
        explain: L(
          '{gift} × (1 + {rate}/100)^{years} = {result} €. При проста лихва щяха да са {simpleResult} €. Разликата от {diff} € е лихва върху лихвата. Малка е сега, но след 30 години същите пари стават {r30} €, а при проста лихва само {s30} €.',
          '{gift} × (1 + {rate}/100)^{years} = {result} €. With simple interest it would be {simpleResult} €. The {diff} € difference is interest on interest. Small now, but after 30 years the same money grows to {r30} €, versus only {s30} € with simple interest.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Обърни страницата', 'Turn the page'), to: 'ch2-72', requiresTask: true }],
    },

    'ch2-72': {
      vars: (rand, level) => {
        const rate = level === 'easy' ? pickFrom(rand, [6, 8, 12]) : pickFrom(rand, [4, 6, 8, 9, 12])
        return { rate, years: ruleOf72(rate) }
      },
      text: [
        L(
          'На полето на писмото, със ситни букви: „Искаш ли да знаеш кога парите ще се удвоят? Раздели 72 на лихвата.“ До това е нарисувал малък пясъчен часовник.',
          'In the margin of the letter, in tiny letters: “Want to know when your money will double? Divide 72 by the interest rate.” Next to it he drew a small hourglass.',
        ),
      ],
      lesson: 'rule72',
      task: {
        id: 'ch2-rule72',
        prompt: L(
          'За около колко години се удвояват парите при {rate}% годишна лихва?',
          'About how many years does money take to double at {rate}% a year?',
        ),
        answer: (v) => v.years,
        tolerance: 0,
        unit: L('години', 'years'),
        hint: L('72 ÷ {rate}', '72 ÷ {rate}'),
        explain: L(
          '72 ÷ {rate} = {years} години. Точната сметка дава почти същото, така че правилото е отлично за наум.',
          '72 ÷ {rate} = {years} years. The exact calculation gives almost the same, so the rule works great in your head.',
        ),
        reward: { knowledge: 1 },
      },
      choices: [{ text: L('Реши какво да правиш с парите', 'Decide what to do with the money'), to: 'ch2-choice', requiresTask: true }],
    },

    'ch2-choice': {
      // the deposit offered at the start of the chapter
      vars: (rand, level, state) => ({ years: state.vars?.['ch2-start']?.years ?? 3, rate: state.vars?.['ch2-start']?.rate ?? 4 }),
      text: [
        L(
          'Нела гледа трите варианта в тефтера. Депозитът е сигурен, но парите са заключени за {years} години. Книжарницата има нужда от нови заглавия за есента. А чекмеджето… никога не носи лихва.',
          'Nella looks at the three options in the ledger. The deposit is safe, but the money is locked for {years} years. The shop needs new titles for autumn. And the drawer… never pays interest.',
        ),
      ],
      choices: [
        {
          text: L('Всичките 1 000 € в депозита', 'All 1,000 € into the deposit'),
          to: 'ch2-friend',
          effects: { invested: 1000, trust: { odile: 1 }, flags: { depositAll: true }, ledger: L('Срочен депозит', 'Term deposit') },
        },
        {
          text: L('Половината в депозита, половината за нови книги', 'Half into the deposit, half for new books'),
          to: 'ch2-friend',
          effects: {
            invested: 500,
            cash: 500,
            knowledge: 1,
            flags: { depositHalf: true },
            ledger: L('500 € депозит + 500 € за стока', '500 € deposit + 500 € for stock'),
          },
        },
        {
          text: L('Всичко в касата, за всеки случай', 'Everything into the drawer, just in case'),
          to: 'ch2-friend',
          effects: { cash: 1000, flags: { keptCash: true }, ledger: L('Подаръкът от дядо, в брой', 'Grandpa’s gift, in cash') },
        },
      ],
    },

    'ch2-friend': {
      text: [
        L(
          'Вечерта съученикът ѝ Тео връхлита в книжарницата с телефон в ръка. „Гледай! Монетата МЕГАМУН се е вдигнала 40 пъти за седмица! Още е рано. Сложи 200 евро и си купуваш кола!“',
          'In the evening her classmate Teo bursts into the shop, phone in hand. “Look! The MEGAMOON coin went up 40 times in a week! It’s still early. Put in 200 euros and you’ll buy a car!”',
        ),
        L(
          'Видеото е пълно с ракети, пламъци и надпис „ПОСЛЕДЕН ШАНС“. Никъде не пише какво всъщност прави монетата.',
          'The video is full of rockets, flames and the words “LAST CHANCE”. Nowhere does it say what the coin actually does.',
        ),
      ],
      lesson: 'fomo',
      choices: [
        {
          text: L('Задай три въпроса: какво прави, кой стои зад нея, защо „последен шанс“?', 'Ask three questions: what does it do, who is behind it, why “last chance”?'),
          to: 'ch2-insure',
          effects: { knowledge: 2, trust: { teo: 1 }, flags: { skeptic: true } },
        },
        {
          text: L('Сложи 200 € — какво пък толкова', 'Put in 200 € — why not'),
          to: 'ch2-insure',
          minCash: 200,
          effects: { cash: -200, trust: { teo: 1 }, flags: { fomo: true }, ledger: L('200 € в МЕГАМУН', '200 € into MEGAMOON') },
          roll: {
            need: 6,
            label: L('Ще полети ли МЕГАМУН?', 'Will MEGAMOON fly?'),
            success: {
              to: 'ch2-insure',
              effects: { cash: 260, flags: { megamoonWin: true }, ledger: L('МЕГАМУН продадена навреме', 'MEGAMOON sold in time') },
            },
            fail: { to: 'ch2-crash' },
          },
        },
      ],
    },

    'ch2-crash': {
      text: [
        L(
          'На третия ден графиката на МЕГАМУН прилича на скала. Създателите са изтеглили парите и групата в чата е изтрита. Тео не вдига телефона. 200 евро просто са изчезнали.',
          'On the third day the MEGAMOON chart looks like a cliff. The creators have pulled the money out and the chat group has been deleted. Teo doesn’t pick up the phone. 200 euros simply vanished.',
        ),
        L(
          'Нела записва в тефтера урока, който струва точно 200 €: „Ако не разбираш откъде идва печалбата, вероятно печалбата си ти.“',
          'Nella writes down the lesson that cost exactly 200 €: “If you don’t understand where the profit comes from, the profit is probably you.”',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch2-insure' }],
    },

    // ── Insurance: a small sure cost against a big unsure one ───────────────
    'ch2-insure': {
      text: [
        L(
          'Между сметките в тефтера Нела намира бележка с почерка на дядо: „Септември. Да подновя застраховката на витрината. Стъклото е старо, а под него са книгите.“ Миналата година той не е успял.',
          'Among the bills in the ledger Nella finds a note in grandpa’s hand: “September. Renew the insurance on the shop window. The glass is old, and the books are right under it.” Last year he never got round to it.',
        ),
        L(
          'Застрахователят предлага: 60 € за година. Ако стане щета, Нела плаща само първите 40 € (самоучастие), а останалото покрива застраховката.',
          'The insurer offers: 60 € for a year. If there is damage, Nella pays only the first 40 € (the excess), and the insurance covers the rest.',
        ),
      ],
      lesson: 'insurance',
      choices: [
        {
          text: L('Застраховай книжарницата за 60 €', 'Insure the shop for 60 €'),
          to: 'ch2-end',
          minCash: 60,
          effects: { cash: -60, flags: { insured: true }, ledger: L('Застраховка за година', 'Insurance for a year') },
        },
        {
          text: L('Без застраховка: бурите не са всяка година', 'No insurance: storms don’t come every year'),
          to: 'ch2-end',
          effects: { flags: { uninsured: true } },
        },
      ],
    },

    'ch2-end': {
      text: [
        L(
          'Следващата седмица идва фактура от доставчика на книги. Нела я поглежда два пъти. Същата кашонена поръчка като миналия месец, а сумата е по-голяма.',
          'The next week an invoice arrives from the book supplier. Nella looks at it twice. The same carton order as last month, but the total is higher.',
        ),
      ],
      extra: [
        {
          if: { flag: 'megamoonWin' },
          text: L(
            'Тя е от малцината, които са продали МЕГАМУН навреме. Но в тефтера пише: „Късмет, не стратегия.“',
            'She was one of the few who sold MEGAMOON in time. But the ledger says: “Luck, not strategy.”',
          ),
        },
      ],
      end: { next: 'ch3' },
    },
  },
}
