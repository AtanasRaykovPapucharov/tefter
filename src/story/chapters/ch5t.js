import { L } from '../helpers.js'
import { pickFrom } from '../engine.js'

export default {
  id: 'ch5t',
  number: 5,
  route: 'routeTrader',
  title: L('Дневникът на търговеца', 'The Trader’s Journal'),
  topic: L('Търговецът: очаквана стойност, страх от загуба, самоувереност', 'The trader: expected value, loss aversion, overconfidence'),
  start: 'ch5t-start',
  passages: {
    'ch5t-start': {
      vars: (rand, level) => {
        const [winRate, avgWin, avgLoss] =
          // always under 50%: Odile says she loses most of the time
          level === 'easy' ? pickFrom(rand, [[40, 50, 20], [40, 60, 20]]) : pickFrom(rand, [[40, 60, 20], [35, 90, 30], [45, 50, 25], [30, 100, 25]])
        const ev = Math.round(((winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss) * 100) / 100
        return { winRate, lossRate: 100 - winRate, avgWin, avgLoss, ev }
      },
      text: [
        L(
          'Одил изважда протрит дневник. Всяка сделка от двайсет години е записана: дата, вход, стоп, резултат. „Знаеш ли колко пъти съм била права? В {winRate}% от сделките. Повечето пъти губя.“',
          'Odile takes out a worn journal. Every trade from twenty years is written down: date, entry, stop, result. “Do you know how often I was right? In {winRate}% of trades. Most of the time I lose.”',
        ),
        L(
          '„Но когато печеля, печеля средно {avgWin} €. Когато губя, губя средно {avgLoss} €. Затова още съм тук.“',
          '“But when I win, I win {avgWin} € on average. When I lose, I lose {avgLoss} € on average. That’s why I’m still here.”',
        ),
      ],
      lesson: 'expectancy',
      task: {
        id: 'ch5t-ev',
        tool: 'rmult',
        prompt: L('Колко печели Одил средно на една сделка (в евро)?', 'How much does Odile make on average per trade (in euros)?'),
        answer: (v) => v.ev,
        tolerance: 0.05,
        unit: '€',
        hint: L('{winRate}% × {avgWin} − {lossRate}% × {avgLoss}', '{winRate}% × {avgWin} − {lossRate}% × {avgLoss}'),
        explain: L(
          '{winRate}% × {avgWin} − {lossRate}% × {avgLoss} = {ev} € на сделка. Не е нужно да си прав често. Нужно е печалбите да са по-големи от загубите и да ги режеш навреме.',
          '{winRate}% × {avgWin} − {lossRate}% × {avgLoss} = {ev} € per trade. You don’t need to be right often. You need your wins to be bigger than your losses, and to cut losses in time.',
        ),
        reward: { knowledge: 3 },
      },
      choices: [{ text: L('Попитай дали може да опиташ с истински пари', 'Ask whether you can try with real money'), to: 'ch5t-account', requiresTask: true }],
    },

    'ch5t-account': {
      tools: ['stocks', 'trader'],
      text: [
        L(
          '„Малко. Пари, които можеш да загубиш, без да плачеш“, казва Одил. „И правилата са същите: стоп, 2% риск, дневник.“',
          '“A little. Money you can lose without crying,” Odile says. “And the rules are the same: a stop, 2% risk, a journal.”',
        ),
      ],
      choices: [
        {
          text: L('Отвори истинска сметка с 300 €', 'Open a real account with 300 €'),
          to: 'ch5t-test',
          minCash: 300,
          effects: { cash: -300, stocks: 300, flags: { realAccount: true }, ledger: L('Сметка за търговия', 'Trading account') },
        },
        {
          text: L('Остани на тренировъчната сметка още месец', 'Stay on the practice account another month'),
          to: 'ch5t-test',
          effects: { knowledge: 1, trust: { odile: 1 } },
        },
      ],
    },

    'ch5t-test': {
      tools: ['stop'],
      text: [
        L(
          'Третата сделка тръгва зле. Цената пълзи към стопа. Нела гледа графиката и усеща как стомахът ѝ се свива. „Само още малко. Ще се върне. Ще преместя стопа малко по-надолу…“',
          'The third trade goes badly. The price crawls towards the stop. Nella watches the chart and feels her stomach knot. “Just a bit more. It’ll come back. I’ll move the stop a little lower…”',
        ),
      ],
      lesson: 'lossAversion',
      choices: [
        {
          text: L('Спази стопа и приеми малката загуба', 'Respect the stop and accept the small loss'),
          to: 'ch5t-streak',
          effects: { knowledge: 1, trust: { odile: 1 }, flags: { respectedStop: true } },
        },
        {
          text: L('Премести стопа: „ще се върне“', 'Move the stop: “it’ll come back”'),
          to: 'ch5t-streak',
          effects: { flags: { movedStop: true } },
          roll: {
            need: 4,
            label: L('Ще се върне ли цената?', 'Will the price come back?'),
            success: { to: 'ch5t-streak', effects: { flags: { luckyStop: true } } },
            fail: { to: 'ch5t-burn', effects: { trust: { odile: -1 } } },
          },
        },
      ],
    },

    'ch5t-burn': {
      text: [
        L(
          'Цената не се връща. Пада два пъти повече от стопа, после още. Загуба, която трябваше да е 2% от сметката, е станала 30%.',
          'The price doesn’t come back. It falls twice as far as the stop, then further. A loss that should have been 2% of the account has grown to 30%.',
        ),
      ],
      choices: [
        {
          text: L('Затвори сделката', 'Close the trade'),
          if: { flag: 'realAccount' },
          to: 'ch5t-streak',
          effects: { stocks: -90, ledger: L('Преместен стоп: голяма загуба', 'Moved stop: big loss') },
        },
        {
          text: L('Затвори сделката', 'Close the trade'),
          ifNot: { flag: 'realAccount' },
          to: 'ch5t-streak',
          effects: (v, s) => ({ paper: -Math.round((s.paper || 0) * 0.3), ledger: L('Преместен стоп: голяма загуба', 'Moved stop: big loss') }),
        },
      ],
    },

    'ch5t-streak': {
      tools: ['stocks', 'strategy'],
      text: [
        L(
          'После идват четири печеливши сделки подред. Нела се чувства непобедима. Следващата изглежда „сигурна“. Защо да рискува само 2%, когато може да рискува 20%?',
          'Then come four winning trades in a row. Nella feels unbeatable. The next one looks “certain”. Why risk just 2% when she could risk 20%?',
        ),
      ],
      extra: [
        {
          if: { flag: 'respectedStop' },
          text: L('Загубата от третата сделка е била малка, както трябва.', 'The loss on the third trade was small, as it should be.'),
        },
      ],
      choices: [
        {
          text: L('Остани на 2%: серията не променя правилата', 'Stay at 2%: a streak doesn’t change the rules'),
          to: 'ch5t-end',
          effects: (v, s) => ({ knowledge: 1, ...(s.flags.realAccount ? { stocks: 24, ledger: L('Сделки по плана', 'Trades by the plan') } : { paper: 240, ledger: L('Сделки по плана', 'Trades by the plan') }) }),
        },
        {
          text: L('Рискувай 20% на „сигурната“ сделка', 'Risk 20% on the “certain” trade'),
          to: 'ch5t-end',
          effects: { flags: { overconfident: true } },
          roll: {
            need: 4,
            label: L('Ще излезе ли „сигурната“ сделка?', 'Will the “certain” trade work out?'),
            success: { to: 'ch5t-end', effects: (v, s) => (s.flags.realAccount ? { stocks: 60, ledger: L('Голям залог: печалба', 'Big bet: win') } : { paper: 600, ledger: L('Голям залог: печалба', 'Big bet: win') }) },
            fail: { to: 'ch5t-end', effects: (v, s) => (s.flags.realAccount ? { stocks: -60, ledger: L('Голям залог: загуба', 'Big bet: loss') } : { paper: -600, ledger: L('Голям залог: загуба', 'Big bet: loss') }) },
          },
        },
      ],
    },

    'ch5t-end': {
      text: [
        L(
          'Нела прелиства дневника си. Не помни коя сделка е спечелила най-много. Помни всяка, при която е нарушила правило. Одил кимва: „Значи си започнала да ставаш търговец.“',
          'Nella leafs through her journal. She doesn’t remember which trade won the most. She remembers every one where she broke a rule. Odile nods: “Then you’ve started to become a trader.”',
        ),
        L(
          'В събота в книжарницата влиза Тео, облечен в нов костюм, с лъскави брошури със златен кръг.',
          'On Saturday Teo walks into the shop in a new suit, holding glossy brochures with a golden circle.',
        ),
      ],
      end: { next: 'ch6' },
    },
  },
}
