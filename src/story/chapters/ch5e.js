import { L } from '../helpers.js'
import { pickFrom } from '../engine.js'

export default {
  id: 'ch5e',
  number: 5,
  route: 'routeEntrepreneur',
  title: L('Кафенето', 'The Café'),
  topic: L('Предприемачът: точка на равновесие, марж, финансиране, служители', 'The entrepreneur: break-even, margin, financing, staff'),
  start: 'ch5e-start',
  passages: {
    'ch5e-start': {
      vars: (rand, level) => {
        const [cost, price, cupCost] =
          level === 'easy' ? pickFrom(rand, [[600, 3, 1], [800, 3, 1]]) : pickFrom(rand, [[600, 2.5, 1], [800, 3, 1], [900, 2.5, 1], [700, 3, 1.25]])
        const margin = price - cupCost
        const fmt = (n) => ({ bg: String(n).replace('.', ','), en: String(n) })
        const cups = Math.ceil(cost / margin)
        return { cost, price, cupCost, margin, cups, perDay: Math.ceil(cups / 30), priceBg: fmt(price).bg, priceEn: fmt(price).en, cupBg: fmt(cupCost).bg, cupEn: fmt(cupCost).en, marginBg: fmt(margin).bg, marginEn: fmt(margin).en, loanTotal: Math.round(cost * 1.12) }
      },
      text: [
        L(
          'В ъгъла на книжарницата има място, което дядо е пазил „за нещо хубаво“. Нела си представя малък бар: кафе, чай, топъл шоколад. Хората ще остават по-дълго, ще четат и ще купуват.',
          'In a corner of the shop there is a space grandpa kept “for something nice”. Nella imagines a small bar: coffee, tea, hot chocolate. People will stay longer, read, and buy.',
        ),
        L(
          'Кафемашината и барът струват {cost} €. Едно кафе ще се продава за {priceBg} €, а кафето, чашата и млякото струват {cupBg} €.',
          'The coffee machine and the counter cost {cost} €. A coffee will sell for {priceEn} €, and the coffee, cup and milk cost {cupEn} €.',
        ),
      ],
      lesson: 'breakEven',
      task: {
        id: 'ch5e-breakeven',
        prompt: L('Колко кафета трябва да продаде Нела, за да си върне парите за машината?', 'How many coffees does Nella need to sell to earn back the machine?'),
        answer: (v) => v.cups,
        tolerance: 0,
        unit: L('кафета', 'coffees'),
        hint: L('Всяко кафе носи {marginBg} € (цена минус разход). Раздели {cost} € на това.', 'Each coffee brings {marginEn} € (price minus cost). Divide {cost} € by that.'),
        explain: L(
          '{cost} ÷ {marginBg} = {cups} кафета. След това всяко кафе е печалба. С {perDay} кафета на ден това става за месец.',
          '{cost} ÷ {marginEn} = {cups} coffees. After that, every coffee is profit. At {perDay} coffees a day that takes a month.',
        ),
        reward: { knowledge: 3 },
      },
      choices: [{ text: L('Реши как да платиш', 'Decide how to pay'), to: 'ch5e-funding', requiresTask: true }],
    },

    'ch5e-funding': {
      vars: (rand, level, state) => state.vars?.['ch5e-start'] || {},
      text: [
        L(
          'Банката предлага кредит за малък бизнес: {cost} € сега, {loanTotal} € общо за връщане. Леля Одил казва: „Кредитът не е лош, когато купуваш нещо, което носи пари. Лош е, когато купуваш нещо, което само харчи.“',
          'The bank offers a small-business loan: {cost} € now, {loanTotal} € to repay in total. Aunt Odile says: “A loan isn’t bad when you buy something that brings in money. It’s bad when you buy something that only spends.”',
        ),
      ],
      choices: [
        {
          text: L('Плати машината от касата', 'Pay for the machine from the drawer'),
          to: 'ch5e-staff',
          minCash: (v) => v.cost,
          effects: (v) => ({ cash: -v.cost, shop: { basket: 3, customers: 15, cogsPct: 2 }, flags: { cafe: true }, ledger: L('Кафене', 'Café') }),
        },
        {
          text: L('Вземи банковия кредит за машината', 'Take the bank loan for the machine'),
          to: 'ch5e-staff',
          effects: (v) => ({ debt: v.loanTotal, shop: { basket: 3, customers: 15, cogsPct: 2 }, flags: { cafe: true, cafeLoan: true }, ledger: L('Бизнес кредит за кафенето', 'Business loan for the café') }),
        },
        {
          text: L('Започни скромно: само чайник и чаши (150 €)', 'Start small: just a kettle and cups (150 €)'),
          to: 'ch5e-end',
          minCash: 150,
          effects: { cash: -150, shop: { basket: 1, customers: 5 }, flags: { teaCorner: true }, ledger: L('Кът за чай', 'Tea corner') },
        },
        {
          text: L('Не сега', 'Not now'),
          to: 'ch5e-end',
          effects: { knowledge: 1 },
        },
      ],
    },

    'ch5e-staff': {
      text: [
        L(
          'Кафенето тръгва. В събота опашката стига до вратата, а Нела не може да прави кафе, да продава книги и да мие чаши едновременно. Тео, който напоследък не знае какво да прави, пита дали може да помага.',
          'The café takes off. On Saturday the queue reaches the door, and Nella can’t make coffee, sell books and wash cups at the same time. Teo, who lately doesn’t know what to do with himself, asks if he can help.',
        ),
      ],
      choices: [
        {
          text: L('Наеми Тео на половин ден (250 € на месец)', 'Hire Teo part-time (250 € a month)'),
          to: 'ch5e-end',
          effects: { trust: { teo: 2 }, shop: { wages: 250, customers: 15, reputation: 5 }, flags: { hiredTeo: true } },
        },
        {
          text: L('Справи се сама', 'Manage alone'),
          to: 'ch5e-end',
          effects: { shop: { reputation: -5 }, flags: { aloneCafe: true } },
        },
      ],
    },

    'ch5e-end': {
      text: [
        L(
          'Вечерта книжарницата мирише на кафе и хартия. Нела записва в тефтера нов ред за разходите, но и нов ред за приходите.',
          'In the evening the shop smells of coffee and paper. Nella writes a new line for costs in the ledger, but also a new line for income.',
        ),
        L(
          'В събота влиза Тео, но не за кафе. Облечен е в нов костюм и носи лъскави брошури със златен кръг.',
          'On Saturday Teo comes in, but not for coffee. He’s wearing a new suit and holding glossy brochures with a golden circle.',
        ),
      ],
      extra: [
        { if: { flag: 'hiredTeo' }, text: L('„На почивката ми“, казва той. „Нали съм ти служител.“', '“On my break,” he says. “I am your employee, after all.”') },
      ],
      end: { next: 'ch6' },
    },
  },
}
