import { L } from '../helpers.js'
import { realReturn } from '../../finance/formulas.js'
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
        const old = level === 'easy' ? pickFrom(rand, [1000, 1200]) : pickFrom(rand, [1100, 1150, 1250])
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
          'Мира се сеща за спестовната сметка на квартала: {dep}% годишно. „Сигурни пари“, казва рекламата. Но ако цените растат с {inf}% годишно…',
          'Mira thinks of the neighbourhood savings account: {dep}% a year. “Safe money,” says the advert. But if prices rise {inf}% a year…',
        ),
      ],
      extra: [
        {
          if: { flag: 'keptCash' },
          text: L(
            'А 1 000-те евро в чекмеджето не носят дори тези 3%. Те само губят стойност.',
            'And the 1,000 euros in the drawer don’t even earn those 3%. They only lose value.',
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
        tolerance: 0.35,
        unit: '%',
        hint: L('Номинална доходност минус инфлацията.', 'Nominal return minus inflation.'),
        explain: L(
          '{dep} − {inf} = {real}%. Точната сметка дава {exactBg}%. Числото в сметката расте, но купува все по-малко.',
          '{dep} − {inf} = {real}%. The exact calculation gives {exactEn}%. The number in the account grows, but it buys less and less.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Какво да прави книжарницата?', 'What should the shop do?'), to: 'ch3-prices', requiresTask: true }],
    },

    'ch3-prices': {
      text: [
        L(
          'Ако цените на книгите останат същите, по-скъпите доставки ще изядат печалбата. Ако ги вдигне, клиентите може да отидат в големия онлайн магазин. Лихвар зяпа от рафта, сякаш чака решението.',
          'If book prices stay the same, the pricier deliveries will eat the profit. If she raises them, customers may go to the big online store. Lihvar stares down from the shelf as if waiting for the decision.',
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
          'В петък на вратата чука непозната жена с дълго палто и телефон, на който светят зелени и червени свещи. „Аз съм леля ти Вера. Дядо ти ме помоли да те науча на едно нещо. Най-опасното.“',
          'On Friday a woman in a long coat knocks on the door, her phone glowing with green and red candles. “I’m your aunt Vera. Your grandfather asked me to teach you one thing. The most dangerous one.”',
        ),
      ],
      end: { next: 'ch4' },
    },
  },
}
