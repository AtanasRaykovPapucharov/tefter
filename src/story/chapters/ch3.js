import { L } from '../helpers.js'
import { realReturn } from '../../finance/formulas.js'

const OLD_PRICE = 1100
const NEW_PRICE = 1155
const DEPOSIT = 3
const INFLATION = 5

export default {
  id: 'ch3',
  number: 3,
  title: L('Невидимият крадец', 'The Invisible Thief'),
  topic: L('Инфлация, реална доходност, ценова сила', 'Inflation, real return, pricing power'),
  start: 'ch3-start',
  passages: {
    'ch3-start': {
      onEnter: { cash: 250, ledger: L('Печалба на книжарницата за месеца', 'Bookshop profit for the month') },
      text: [
        L(
          'Миналия месец кашонът с нови книги струваше 1 100 €. Днес фактурата за абсолютно същите заглавия е 1 155 €. „Всичко поскъпва“, свива рамене куриерът. „Хлябът, токът, хартията.“',
          'Last month the carton of new books cost 1,100 €. Today the invoice for exactly the same titles is 1,155 €. “Everything’s getting pricier,” the courier shrugs. “Bread, electricity, paper.”',
        ),
      ],
      lesson: 'inflation',
      task: {
        id: 'ch3-inflation',
        prompt: L('С колко процента са поскъпнали книгите?', 'By what percentage did the books get more expensive?'),
        answer: ((NEW_PRICE - OLD_PRICE) / OLD_PRICE) * 100,
        tolerance: 0.05,
        unit: '%',
        hint: L('Раздели разликата (55 €) на старата цена (1 100 €) и умножи по 100.', 'Divide the difference (55 €) by the old price (1,100 €) and multiply by 100.'),
        explain: L(
          '55 ÷ 1 100 × 100 = 5%. Ако заплатите и цените в книжарницата не растат със същото темпо, всеки месец остава по-малко.',
          '55 ÷ 1,100 × 100 = 5%. If wages and the shop’s prices don’t grow at the same pace, there is less left every month.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Помисли какво значи това за спестяванията', 'Think about what this means for savings'), to: 'ch3-real', requiresTask: true }],
    },

    'ch3-real': {
      text: [
        L(
          'Мира се сеща за спестовната сметка на квартала: 3% годишно. „Сигурни пари“, казва рекламата. Но ако цените растат с 5% годишно…',
          'Mira thinks of the neighbourhood savings account: 3% a year. “Safe money,” says the advert. But if prices rise 5% a year…',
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
        answer: DEPOSIT - INFLATION,
        tolerance: 0.11,
        unit: '%',
        hint: L('Номинална доходност минус инфлацията.', 'Nominal return minus inflation.'),
        explain: L(
          `3 − 5 = −2%. Точната сметка (1,03 ÷ 1,05 − 1) дава ${realReturn(DEPOSIT, INFLATION).toFixed(1).replace('.', ',')}%. Числото в сметката расте, но купува все по-малко.`,
          `3 − 5 = −2%. The exact calculation (1.03 ÷ 1.05 − 1) gives ${realReturn(DEPOSIT, INFLATION).toFixed(1)}%. The number in the account grows, but it buys less and less.`,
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
            success: { to: 'ch3-end', effects: { cash: 110, ledger: L('По-високи цени, клиентите остават', 'Higher prices, customers stay') } },
            fail: { to: 'ch3-end', effects: { cash: 20, flags: { lostCustomers: true }, ledger: L('По-високи цени, част от клиентите си тръгват', 'Higher prices, some customers leave') } },
          },
        },
        {
          text: L('Запази цените и поеми поскъпването', 'Keep prices and absorb the increase'),
          to: 'ch3-end',
          effects: { cash: -55, ledger: L('Поскъпване на доставките', 'Higher supplier costs') },
        },
        {
          text: L('Създай нещо, което онлайн магазинът няма: съботен клуб за четене с чай', 'Create something the online store can’t: a Saturday reading club with tea'),
          to: 'ch3-club',
          effects: { cash: -40, knowledge: 1, flags: { readingClub: true }, ledger: L('Чай и бисквити за клуба', 'Tea and biscuits for the club') },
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
          effects: { cash: 150, ledger: L('Продажби от клуба за четене', 'Reading club sales') },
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
