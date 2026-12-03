import { L } from '../helpers.js'
import { sizePosition } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'

export default {
  id: 'ch4',
  number: 4,
  title: L('Първата сделка', 'The First Trade'),
  topic: L('Риск на сделка, стоп-лос, размер на позицията', 'Risk per trade, stop-loss, position size'),
  start: 'ch4-start',
  passages: {
    'ch4-start': {
      text: [
        L(
          'Леля Одил сяда на стола зад касата. Двайсет години е търгувала акции в чужда банка. „Хората мислят, че търговията е да познаеш накъде ще тръгне цената. Грешка. Търговията е да знаеш колко ще загубиш, ако не познаеш.“',
          'Aunt Odile sits in the chair behind the till. She traded shares at a foreign bank for twenty years. “People think trading is about guessing where the price goes. Wrong. Trading is knowing how much you’ll lose if you guess wrong.”',
        ),
        L(
          'Тя отваря тренировъчна сметка с виртуални пари. „Тук грешките са безплатни. Навън не са.“',
          'She opens a practice account with virtual money. “Here mistakes are free. Out there they aren’t.”',
        ),
      ],
      lesson: 'riskPerTrade',
      choices: [{ text: L('Слушай внимателно', 'Listen carefully'), to: 'ch4-plan', effects: { trust: { odile: 1 } } }],
    },

    'ch4-plan': {
      // A practice trade: numbers differ every game, the answer is always whole shares
      vars: (rand, level) => {
        const account = level === 'easy' ? 2000 : pickFrom(rand, [2000, 2500, 3000])
        const risk = level === 'easy' ? 1 : pickFrom(rand, [1, 2])
        const entry = pickFrom(rand, [20, 25, 40, 50])
        const distance = level === 'easy' ? pickFrom(rand, [2, 4, 5]) : pickFrom(rand, [2, 3, 4, 5])
        const plan = sizePosition({ account, riskPct: risk, entry, stop: entry - distance })
        const exact = plan.riskAmount / distance
        const allIn = Math.floor(account / entry)
        const up = Math.round(entry * 1.15)
        const gap = Math.round(entry * 0.75)
        return {
          account, risk, entry, stop: entry - distance, distance,
          riskAmount: plan.riskAmount, units: plan.units, planLoss: plan.actualRisk,
          exact: Math.round(exact * 100) / 100,
          rounded: Number.isInteger(exact) ? L('', '') : L(' (закръглено надолу: с повече акции рискът минава лимита)', ' (rounded down: more shares would break the limit)'),
          planWin: plan.units * (up - entry), allIn, allInWin: allIn * (up - entry), allInLoss: allIn * (entry - gap),
          up, gap,
        }
      },
      text: [
        L(
          '„Акциите на Норвик Енерджи са по {entry} €. Ако паднат под {stop} €, значи съм сгрешила и излизам. Това е стоп-лосът. Сметката е {account} €, рискувам {risk}% от нея. Колко акции купувам?“',
          '“Norvik Energy shares cost {entry} €. If they fall below {stop} €, it means I was wrong and I get out. That’s the stop-loss. The account is {account} €, I risk {risk}% of it. How many shares do I buy?”',
        ),
      ],
      onEnter: (v) => ({ paper: v.account }),
      lesson: 'stopLoss',
      task: {
        id: 'ch4-position',
        tool: 'size',
        prompt: L(
          'Сметка {account} €, риск {risk}%, вход {entry} €, стоп {stop} €. Колко акции да купи Одил?',
          'Account {account} €, risk {risk}%, entry {entry} €, stop {stop} €. How many shares should Odile buy?',
        ),
        answer: (v) => v.units,
        tolerance: 0,
        unit: L('акции', 'shares'),
        hint: L(
          '{risk}% от {account} € е сумата, която рискуваш. Раздели я на загубата на една акция ({entry} − {stop}) и закръгли надолу до цяла акция.',
          '{risk}% of {account} € is the amount you risk. Divide it by the loss per share ({entry} − {stop}) and round down to whole shares.',
        ),
        explain: L(
          '{account} × {risk}% = {riskAmount} €. {riskAmount} ÷ {distance} = {exact}, тоест {units} акции{rounded}. Ако стопът се удари, губиш {planLoss} €, независимо колко страшно изглежда графиката.',
          '{account} × {risk}% = {riskAmount} €. {riskAmount} ÷ {distance} = {exact}, so {units} shares{rounded}. If the stop is hit, you lose {planLoss} €, however scary the chart looks.',
        ),
        reward: { knowledge: 3 },
      },
      choices: [{ text: L('Реши как да търгуваш', 'Decide how to trade'), to: 'ch4-trade', requiresTask: true }],
    },

    'ch4-trade': {
      art: 'trade',
      tools: ['stocks'],
      text: [
        L(
          'Одил подава телефона на Нела. „Твой ред е. Можеш да следваш плана. Или да направиш като половината интернет: всичко, без стоп, защото „този път е сигурно“.“',
          'Odile hands Nella the phone. “Your turn. You can follow the plan. Or do what half the internet does: everything in, no stop, because ‘this time it’s certain’.”',
        ),
      ],
      lesson: 'positionSize',
      choices: [
        {
          text: L('Следвай плана: изчисленият брой акции, стоп-лос', 'Follow the plan: the calculated number of shares, a stop-loss'),
          to: 'ch4-review',
          effects: { trust: { odile: 2 }, flags: { followedPlan: true } },
          roll: {
            need: 4,
            label: L('Накъде ще тръгне Норвик Енерджи?', 'Where will Norvik Energy go?'),
            success: { to: 'ch4-review', effects: (v) => ({ paper: v.planWin, flags: { tradeUp: true }, ledger: L('Сделка по плана: печалба', 'Planned trade: profit') }) },
            fail: { to: 'ch4-review', effects: (v) => ({ paper: -v.planLoss, flags: { tradeDown: true }, ledger: L('Сделка по плана: стоп-лос', 'Planned trade: stop-loss') }) },
          },
        },
        {
          text: L('Всичко на една карта, без стоп', 'All in, no stop'),
          to: 'ch4-review',
          effects: { trust: { odile: -1 }, flags: { allIn: true } },
          roll: {
            need: 4,
            label: L('Накъде ще тръгне Норвик Енерджи?', 'Where will Norvik Energy go?'),
            success: { to: 'ch4-review', effects: (v) => ({ paper: v.allInWin, flags: { tradeUp: true }, ledger: L('Всичко на една карта: печалба', 'All in: profit') }) },
            fail: { to: 'ch4-review', effects: (v) => ({ paper: -v.allInLoss, flags: { tradeDown: true }, ledger: L('Всичко на една карта: срив', 'All in: crash') }) },
          },
        },
      ],
    },

    'ch4-review': {
      // re-use the trade's numbers
      vars: (rand, level, state) => state.vars?.['ch4-plan'] || {},
      text: [
        L('Одил записва на салфетка четирите възможни края на тази сделка:', 'Odile writes the four possible endings of this trade on a napkin:'),
        L(
          'По плана: +{planWin} € при ръст или −{planLoss} € при спад. Всичко на една карта: +{allInWin} € при ръст или −{allInLoss} € при срив до {gap} €.',
          'By the plan: +{planWin} € on a rise or −{planLoss} € on a drop. All in: +{allInWin} € on a rise or −{allInLoss} € on a crash to {gap} €.',
        ),
        L(
          '„Едната сделка не казва нищо. Важно е какво ще стане след сто такива. С плана можеш да сгрешиш сто пъти подред и пак да имаш сметка. Без план една грешка стига.“',
          '“One trade tells you nothing. What matters is what happens after a hundred of them. With the plan you can be wrong a hundred times in a row and still have an account. Without one, a single mistake is enough.”',
        ),
      ],
      extra: [
        {
          if: { flag: ['allIn', 'tradeDown'] },
          text: L(
            'Тя поглежда резултата на Нела и казва тихо: „Боли. Но ако беше спечелила, щеше да е по-лошо. Щеше да си мислиш, че така се прави.“',
            'She looks at Nella’s result and says quietly: “It hurts. But if you had won, it would have been worse. You’d think that’s how it’s done.”',
          ),
        },
        {
          if: { flag: ['allIn', 'tradeUp'] },
          text: L(
            'Тя поглежда резултата на Нела и не се усмихва. „Спечели. Това е най-опасното, което можеше да ти се случи: сега ще си мислиш, че така се прави.“',
            'She looks at Nella’s result and doesn’t smile. “You won. That’s the most dangerous thing that could have happened: now you’ll think that’s how it’s done.”',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch4-path' }],
    },

    'ch4-path': {
      text: [
        L(
          'Половината време мина. Вечерта Нела, Одил и Пенс седят сред рафтовете. „Можеш да станеш три различни неща“, казва Одил. „Търговец, който живее от пазара. Инвеститор, който оставя времето да работи. Или предприемач, който прави книжарницата по-голяма.“',
          'Half the time is gone. In the evening Nella, Odile and Pence sit among the shelves. “You could become three different things,” Odile says. “A trader who lives from the market. An investor who lets time do the work. Or an entrepreneur who makes the bookshop bigger.”',
        ),
        L(
          'Дядо е оставил в тефтера три празни страници със заглавия: „Пазарът“, „Кошницата“, „Кафенето“.',
          'Grandpa left three blank pages in the ledger, titled: “The Market”, “The Basket”, “The Café”.',
        ),
      ],
      choices: [
        { text: L('Търговецът: научи пазара от Одил', 'The trader: learn the market from Odile'), to: 'ch4-end', effects: { trust: { odile: 1 }, flags: { routeTrader: true } } },
        { text: L('Инвеститорът: кошницата на дядо', 'The investor: grandpa’s basket'), to: 'ch4-end', effects: { flags: { routeInvestor: true } } },
        { text: L('Предприемачът: кафене в книжарницата', 'The entrepreneur: a café in the bookshop'), to: 'ch4-end', effects: { flags: { routeEntrepreneur: true } } },
      ],
    },

    'ch4-end': {
      text: [
        L(
          'Нела затваря тефтера на избраната страница. Утре започва нещо ново, но първо месецът трябва да бъде приключен.',
          'Nella closes the ledger on the chosen page. Tomorrow something new begins, but first the month has to be closed.',
        ),
      ],
      end: { next: 'ch5', routes: { routeTrader: 'ch5t', routeEntrepreneur: 'ch5e' } },
    },
  },
}
