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
      vars: (rand, level) => {
        const pct = level === 'easy' ? pickFrom(rand, [10, 20]) : pickFrom(rand, [8, 10, 12, 15])
        const annual = Math.round(annualizeMonthly(pct) * 100) / 100
        const factor = (1 + pct / 100) ** 12
        return {
          pct,
          annual,
          annualRound: Math.round(annual),
          growth: { bg: (1 + pct / 100).toFixed(2).replace('.', ','), en: (1 + pct / 100).toFixed(2) },
          factorBg: factor.toFixed(2).replace('.', ','),
          factorEn: factor.toFixed(2),
        }
      },
      text: [
        L(
          '„Златен кръг“, обяснява Боби с блеснали очи. „Влагаш колкото искаш и получаваш гарантирани {pct}% всеки месец. А за всеки приятел, когото доведеш, ти дават бонус 50 €. Вече имам шестима!“',
          '“Golden Circle,” Bobby explains with shining eyes. “You put in as much as you want and get a guaranteed {pct}% every month. And for every friend you bring, they give you a 50 € bonus. I already have six!”',
        ),
        L(
          'Мира пита с какво се занимава фирмата. „Търговия… с изкуствен интелект… международна“, отговаря Боби. „Важното е, че плаща.“',
          'Mira asks what the company actually does. “Trading… with artificial intelligence… international,” Bobby replies. “What matters is that it pays.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'fomo' },
          text: L(
            'Мира си спомня МЕГАМУН и как Боби тогава също казваше, че „този път е различно“.',
            'Mira remembers MEGAMOON, and how Bobby said back then too that “this time it’s different”.',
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
          'Множителят за година е {factorBg}, значи около {annualRound}% годишно. Депозитът на дядо носеше около 5%. Нищо законно не гарантира такава доходност. Ако го обещават, парите идват от следващите вложители.',
          'The yearly multiplier is {factorEn}, so about {annualRound}% a year. Grandpa’s deposit paid about 5%. Nothing legal guarantees a return like that. If someone promises it, the money comes from the next investors.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Реши какво да направиш', 'Decide what to do'), to: 'ch6-choice', requiresTask: true }],
    },

    'ch6-choice': {
      text: [
        L(
          'Боби оставя брошурата на щанда. На гърба с дребен шрифт пише: „Изтегляне на средства до 90 работни дни.“ Лихвар ляга точно върху нея.',
          'Bobby leaves the brochure on the counter. On the back, in small print: “Withdrawals within 90 working days.” Lihvar lies down right on top of it.',
        ),
      ],
      choices: [
        {
          text: L('Покажи на Боби сметката и откажи', 'Show Bobby the calculation and refuse'),
          to: 'ch6-warn',
          effects: { knowledge: 1, trust: { bobby: 1 } },
        },
        {
          text: L('Пробвай с 300 €: ако плати, значи е истинско', 'Try it with 300 €: if it pays, it must be real'),
          to: 'ch6-bait',
          minCash: 300,
          effects: { cash: -300, flags: { goldenCircle: true }, ledger: L('300 € в „Златен кръг“', '300 € into “Golden Circle”') },
        },
        {
          text: L('Подай сигнал в Комисията за финансов надзор', 'Report it to the Financial Supervision Commission'),
          to: 'ch6-report',
          effects: { knowledge: 2, trust: { bobby: 1 }, shop: { reputation: 10 }, flags: { reported: true } },
        },
      ],
    },

    'ch6-bait': {
      text: [
        L(
          'След месец в сметката на Мира наистина пристигат 30 €. „Видя ли!“, пише Боби. В приложението на „Златен кръг“ има голям зелен бутон „Вложи още“ и малък сив „Заяви изтегляне“.',
          'A month later 30 € really arrive in Mira’s account. “See!” Bobby writes. The Golden Circle app has a big green “Invest more” button and a small grey “Request withdrawal”.',
        ),
      ],
      onEnter: { cash: 30, ledger: L('Първа „печалба“ от „Златен кръг“', 'First “profit” from “Golden Circle”') },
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
          effects: { cash: 50, trust: { niya: -3 }, shop: { reputation: -10 }, flags: { recruited: true }, ledger: L('Бонус за доведен приятел', 'Bonus for a referred friend') },
        },
      ],
    },

    'ch6-out': {
      text: [
        L(
          'Пет дни по-късно парите се връщат: 300 €. Седмица след това приложението на „Златен кръг“ спира да работи. Мира е от малкото, които са излезли навреме, и знае, че е било на косъм.',
          'Five days later the money comes back: 300 €. A week after that, the Golden Circle app stops working. Mira is one of the few who got out in time, and she knows it was close.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-collapse-news', effects: { trust: { bobby: 1 } } }],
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
      text: [
        L(
          'В новините казват, че „Златен кръг“ е бил пирамида: старите участници са получавали „печалби“ от парите на новите. Когато новите хора свършили, свършили и парите. Основателите са в чужбина.',
          'The news says Golden Circle was a Ponzi scheme: old members received “profits” from new members’ money. When new people ran out, so did the money. The founders are abroad.',
        ),
      ],
      extra: [
        {
          if: { flag: 'greedy' },
          text: L('Мира е загубила 800 €. Първите 30 € „печалба“ са били стръвта.', 'Mira has lost 800 €. The first 30 € of “profit” were the bait.'),
        },
        {
          if: { flag: 'recruited' },
          text: L(
            'Най-тежкото не са парите. Приятелката ѝ Ния също е загубила спестяванията си, защото се е доверила на Мира.',
            'The worst part isn’t the money. Her friend Niya has also lost her savings, because she trusted Mira.',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end' }],
    },

    'ch6-collapse-news': {
      text: [
        L(
          'В новините казват, че „Златен кръг“ е бил пирамида. Боби е загубил всичко, включително парите на шестимата приятели, които е довел. Мира му носи чай и не казва „нали ти казах“.',
          'The news says Golden Circle was a Ponzi scheme. Bobby has lost everything, including the money of the six friends he brought in. Mira brings him tea and doesn’t say “I told you so”.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end', effects: { trust: { bobby: 1 } } }],
    },

    'ch6-warn': {
      vars: (rand, level, state) => state.vars?.['ch6-start'] || {},
      text: [
        L(
          'Мира показва на Боби сметката: {annualRound}% годишно. „Ако някой можеше да прави това, щеше да е най-богатият човек на света. Защо ще му трябват точно твоите приятели?“ Боби дълго гледа числото.',
          'Mira shows Bobby the calculation: {annualRound}% a year. “If anyone could do that, they’d be the richest person in the world. Why would they need your friends in particular?” Bobby stares at the number for a long time.',
        ),
      ],
      extra: [
        {
          if: { flag: 'skeptic' },
          text: L(
            'Той си спомня трите въпроса, които Мира му зададе за МЕГАМУН. Същия ден изтегля каквото може.',
            'He remembers the three questions Mira asked him about MEGAMOON. That same day he withdraws what he can.',
          ),
        },
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end' }],
    },

    'ch6-report': {
      text: [
        L(
          'Мира попълва сигнала на сайта на Комисията за финансов надзор и прилага брошурата. Две седмици по-късно комисията публикува предупреждение за „Златен кръг“. Десетки хора не влагат, а Боби успява да изтегли част от парите си.',
          'Mira fills in the report on the Financial Supervision Commission’s website and attaches the brochure. Two weeks later the commission publishes a warning about Golden Circle. Dozens of people don’t invest, and Bobby manages to withdraw part of his money.',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch6-end' }],
    },

    'ch6-end': {
      text: [
        L(
          'В пощенската кутия има плик от наемодателя, господин Костов. „Шестте месеца изтичат. В понеделник ще мина за отчета. Покажете ми, че книжарницата може да живее.“',
          'In the letterbox there’s an envelope from the landlord, Mr. Kostov. “The six months are up. I’ll come by on Monday for the report. Show me the bookshop can survive.”',
        ),
      ],
      end: { next: 'ch7' },
    },
  },
}
