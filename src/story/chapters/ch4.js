import { L } from '../helpers.js'
import { sizePosition } from '../../finance/formulas.js'

const ACCOUNT = 2000
const RISK = 1
const ENTRY = 40
const STOP = 36
const PLAN = sizePosition({ account: ACCOUNT, riskPct: RISK, entry: ENTRY, stop: STOP })
const ALL_IN = ACCOUNT / ENTRY // 50 shares, no stop
const UP = 46
const GAP_DOWN = 30

export default {
  id: 'ch4',
  number: 4,
  title: L('Първата сделка', 'The First Trade'),
  topic: L('Риск на сделка, стоп-лос, размер на позицията', 'Risk per trade, stop-loss, position size'),
  start: 'ch4-start',
  passages: {
    'ch4-start': {
      onEnter: { cash: 250, ledger: L('Печалба на книжарницата за месеца', 'Bookshop profit for the month') },
      text: [
        L(
          'Леля Вера сяда на стола зад касата. Двайсет години е търгувала акции в чужда банка. „Хората мислят, че търговията е да познаеш накъде ще тръгне цената. Грешка. Търговията е да знаеш колко ще загубиш, ако не познаеш.“',
          'Aunt Vera sits in the chair behind the till. She traded shares at a foreign bank for twenty years. “People think trading is about guessing where the price goes. Wrong. Trading is knowing how much you’ll lose if you guess wrong.”',
        ),
        L(
          'Тя отваря тренировъчна сметка с 2 000 € виртуални пари. „Тук грешките са безплатни. Навън не са.“',
          'She opens a practice account with 2,000 € of virtual money. “Here mistakes are free. Out there they aren’t.”',
        ),
      ],
      lesson: 'riskPerTrade',
      choices: [{ text: L('Слушай внимателно', 'Listen carefully'), to: 'ch4-plan', effects: { paper: ACCOUNT } }],
    },

    'ch4-plan': {
      text: [
        L(
          '„Акциите на Дунав Енерджи са по 40 €. Ако паднат под 36 €, значи съм сгрешила и излизам. Това е стоп-лосът. Рискувам 1% от сметката. Колко акции купувам?“',
          '“Danube Energy shares cost 40 €. If they fall below 36 €, it means I was wrong and I get out. That’s the stop-loss. I risk 1% of the account. How many shares do I buy?”',
        ),
      ],
      lesson: 'stopLoss',
      task: {
        id: 'ch4-position',
        prompt: L(
          'Сметка 2 000 €, риск 1%, вход 40 €, стоп 36 €. Колко акции да купи Вера?',
          'Account 2,000 €, risk 1%, entry 40 €, stop 36 €. How many shares should Vera buy?',
        ),
        answer: PLAN.units,
        tolerance: 0,
        unit: L('акции', 'shares'),
        hint: L(
          '1% от 2 000 € е сумата, която рискуваш. Раздели я на загубата на една акция (40 − 36).',
          '1% of 2,000 € is the amount you risk. Divide it by the loss per share (40 − 36).',
        ),
        explain: L(
          `2 000 × 1% = ${PLAN.riskAmount} €. ${PLAN.riskAmount} ÷ (40 − 36) = ${PLAN.units} акции. Ако стопът се удари, губиш точно ${PLAN.actualRisk} €, независимо колко страшно изглежда графиката.`,
          `2,000 × 1% = ${PLAN.riskAmount} €. ${PLAN.riskAmount} ÷ (40 − 36) = ${PLAN.units} shares. If the stop is hit, you lose exactly ${PLAN.actualRisk} €, however scary the chart looks.`,
        ),
        reward: { knowledge: 3 },
      },
      choices: [{ text: L('Реши как да търгуваш', 'Decide how to trade'), to: 'ch4-trade', requiresTask: true }],
    },

    'ch4-trade': {
      text: [
        L(
          'Вера ти подава телефона. „Твой ред е. Можеш да следваш плана. Или да направиш като половината интернет: всичко, без стоп, защото „този път е сигурно“.“',
          'Vera hands you the phone. “Your turn. You can follow the plan. Or do what half the internet does: everything in, no stop, because ‘this time it’s certain’.”',
        ),
      ],
      lesson: 'positionSize',
      choices: [
        {
          text: L(`Следвай плана: ${PLAN.units} акции, стоп на 36 €`, `Follow the plan: ${PLAN.units} shares, stop at 36 €`),
          to: 'ch4-review',
          effects: { flags: { followedPlan: true } },
          roll: {
            need: 4,
            label: L('Накъде ще тръгне Дунав Енерджи?', 'Where will Danube Energy go?'),
            success: {
              to: 'ch4-review',
              effects: { paper: PLAN.units * (UP - ENTRY), flags: { tradeUp: true }, ledger: L('Сделка по плана: печалба', 'Planned trade: profit') },
            },
            fail: {
              to: 'ch4-review',
              effects: { paper: -PLAN.actualRisk, flags: { tradeDown: true }, ledger: L('Сделка по плана: стоп-лос', 'Planned trade: stop-loss') },
            },
          },
        },
        {
          text: L(`Всичко: ${ALL_IN} акции, без стоп`, `All in: ${ALL_IN} shares, no stop`),
          to: 'ch4-review',
          effects: { flags: { allIn: true } },
          roll: {
            need: 4,
            label: L('Накъде ще тръгне Дунав Енерджи?', 'Where will Danube Energy go?'),
            success: {
              to: 'ch4-review',
              effects: { paper: ALL_IN * (UP - ENTRY), flags: { tradeUp: true }, ledger: L('Всичко на една карта: печалба', 'All in: profit') },
            },
            fail: {
              to: 'ch4-review',
              effects: {
                paper: -ALL_IN * (ENTRY - GAP_DOWN),
                flags: { tradeDown: true },
                ledger: L('Всичко на една карта: срив до 30 €', 'All in: crash to 30 €'),
              },
            },
          },
        },
      ],
    },

    'ch4-review': {
      text: [
        L(
          'Вера записва на салфетка четирите възможни края на тази сделка:',
          'Vera writes the four possible endings of this trade on a napkin:',
        ),
        L(
          `По плана: +${PLAN.units * (UP - ENTRY)} € при ръст или −${PLAN.actualRisk} € при спад. Всичко на една карта: +${ALL_IN * (UP - ENTRY)} € при ръст или −${ALL_IN * (ENTRY - GAP_DOWN)} € при срив.`,
          `By the plan: +${PLAN.units * (UP - ENTRY)} € on a rise or −${PLAN.actualRisk} € on a drop. All in: +${ALL_IN * (UP - ENTRY)} € on a rise or −${ALL_IN * (ENTRY - GAP_DOWN)} € on a crash.`,
        ),
        L(
          '„Едната сделка не казва нищо. Важно е какво ще стане след сто такива. С плана можеш да сгрешиш сто пъти подред и пак да имаш сметка. Без план една грешка стига.“',
          '“One trade tells you nothing. What matters is what happens after a hundred of them. With the plan you can be wrong a hundred times in a row and still have an account. Without one, a single mistake is enough.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'allIn' },
          text: L(
            'Тя поглежда резултата ти и казва тихо: „Ако беше спечелила, щеше да е по-лошо. Щеше да си мислиш, че така се прави.“',
            'She looks at your result and says quietly: “If you had won, it would have been worse. You’d think that’s how it’s done.”',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch4-end' }],
    },

    'ch4-end': {
      text: [
        L(
          'Мира затваря тефтера. Остават два месеца от трите. На последната изписана страница дядо е нарисувал кошница с яйца и под нея дума, която тя не разбира: „Диверсификация“.',
          'Mira closes the ledger. Two of the three months are left. On the last written page grandpa drew a basket of eggs and beneath it a word she doesn’t understand: “Diversification”.',
        ),
      ],
      end: { next: 'ch5' },
    },
  },
}
