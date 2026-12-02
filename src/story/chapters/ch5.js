import { L } from '../helpers.js'
import { peRatio, portfolioValue, compound } from '../../finance/formulas.js'
import { pickFrom } from '../engine.js'

const DIP = -20 // %

export default {
  id: 'ch5',
  number: 5,
  title: L('Кошницата с яйцата', 'The Basket of Eggs'),
  route: 'routeInvestor',
  topic: L('Инвеститорът: P/E, диверсификация, индексни фондове, такси', 'The investor: P/E, diversification, index funds, fees'),
  start: 'ch5-start',
  passages: {
    'ch5-start': {
      tools: ['analysis', 'stocks'],
      vars: (rand) => {
        const [price, eps] = pickFrom(rand, [[120, 1.5], [90, 1.5], [150, 2], [100, 1]])
        return { price, eps, pe: peRatio(price, eps), danubePe: peRatio(40, 5), epsBg: String(eps).replace('.', ','), epsEn: String(eps) }
      },
      text: [
        L(
          'Леля Одил разглежда дядовата рисунка: кошница, пълна с яйца. „Баща ми повтаряше това цял живот. Ела, ще ти покажа защо.“ Отваря на телефона две компании.',
          'Aunt Odile studies grandpa’s drawing: a basket full of eggs. “My father said this all his life. Come, I’ll show you why.” She opens two companies on her phone.',
        ),
        L(
          '„Норвик Енерджи. Акцията е 40 €, всяка акция носи 5 € печалба годишно. Скучна е. Лумора Тех. Акцията е {price} €, печалбата е {epsBg} € на акция, а всички в интернет говорят за нея.“',
          '“Norvik Energy. The share costs 40 €, and each share earns 5 € profit a year. It’s boring. Lumora Tech. The share costs {price} €, profit is {epsEn} € per share, and everyone online is talking about it.”',
        ),
      ],
      lesson: 'peRatio',
      task: {
        id: 'ch5-pe',
        prompt: L('Какво е съотношението P/E на Лумора Тех?', 'What is Lumora Tech’s P/E ratio?'),
        answer: (v) => v.pe,
        tolerance: 0,
        unit: '',
        hint: L('Раздели цената на акцията на печалбата на една акция: {price} ÷ {epsBg}.', 'Divide the share price by the earnings per share: {price} ÷ {epsEn}.'),
        explain: L(
          '{price} ÷ {epsBg} = {pe}. При днешната печалба акцията се „изплаща“ за {pe} години. При Норвик Енерджи (40 ÷ 5) са {danubePe}. Купувачите на Лумора Тех плащат за бъдеще, което още не е дошло.',
          '{price} ÷ {epsEn} = {pe}. At today’s profit the share “pays for itself” in {pe} years. For Norvik Energy (40 ÷ 5) it’s {danubePe}. Lumora Tech buyers are paying for a future that hasn’t arrived yet.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Попитай: значи коя да купя?', 'Ask: so which one should I buy?'), to: 'ch5-basket', requiresTask: true }],
    },

    'ch5-basket': {
      vars: (rand, level) => {
        // (40% down with 20% up would leave exactly 600 €: no loss to compare)
        const [loss, gain] = level === 'easy' ? [50, 10] : pickFrom(rand, [[40, 10], [50, 10], [60, 10], [50, 20], [60, 20]])
        const split = portfolioValue([{ amount: 200, changePct: -loss }, { amount: 200, changePct: gain }, { amount: 200, changePct: gain }])
        return { loss, gain, split, single: portfolioValue([{ amount: 600, changePct: -loss }]), splitLoss: 600 - split, singleLoss: (600 * loss) / 100, keep: 1 - loss / 100, grow: 1 + gain / 100 }
      },
      text: [
        L(
          '„Грешен въпрос“, усмихва се Одил и рисува на салфетката. „Да кажем, че имаш 600 €. Слагаш ги в една компания и тя пада с {loss}%. Или ги разделяш по 200 € в три компании. Едната пада с {loss}%, другите две растат с {gain}%.“',
          '“Wrong question,” Odile smiles and draws on a napkin. “Say you have 600 €. You put it in one company and it falls {loss}%. Or you split it, 200 € in each of three companies. One falls {loss}%, the other two grow {gain}%.”',
        ),
      ],
      lesson: 'diversification',
      task: {
        id: 'ch5-split',
        prompt: L(
          'Колко евро имаш при разделянето в трите компании?',
          'How many euros do you have with the money split across the three companies?',
        ),
        answer: (v) => v.split,
        tolerance: 0,
        unit: '€',
        hint: L('200 × {keep} + 200 × {grow} + 200 × {grow}', '200 × {keep} + 200 × {grow} + 200 × {grow}'),
        explain: L(
          'Разделени: {split} €. С всичко в една компания щяха да останат {single} €. Същата лоша новина: загуба от {splitLoss} € вместо от {singleLoss} €.',
          'Split: {split} €. With everything in one company you’d have {single} € left. The same bad news: a {splitLoss} € loss instead of {singleLoss} €.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Реши дали да инвестираш', 'Decide whether to invest'), to: 'ch5-choice', requiresTask: true }],
    },

    'ch5-choice': {
      tools: ['analysis', 'stocks'],
      text: [
        L(
          '„А ако искаш кошница с всички яйца наведнъж, има индексни фондове. Купуваш по малко от стотици компании с една покупка.“ Одил оставя телефона на щанда. „Едно правило: влагай само пари, които няма да ти трябват поне пет години.“',
          '“And if you want a basket with all the eggs at once, there are index funds. You buy a little of hundreds of companies in one purchase.” Odile leaves the phone on the counter. “One rule: only invest money you won’t need for at least five years.”',
        ),
      ],
      lesson: 'indexFund',
      choices: [
        {
          text: L('600 € в световен индексен фонд', '600 € into a world index fund'),
          to: 'ch5-fees',
          minCash: 600,
          effects: { cash: -600, stocks: 600, flags: { indexFund: true }, ledger: L('Индексен фонд', 'Index fund') },
        },
        {
          text: L('Започни с малко: 200 € в индексния фонд', 'Start small: 200 € into the index fund'),
          to: 'ch5-fees',
          minCash: 200,
          effects: { cash: -200, stocks: 200, flags: { indexFund: true, smallFund: true }, ledger: L('Индексен фонд', 'Index fund') },
        },
        {
          text: L('Всичките 600 € в Лумора Тех: всички говорят за нея', 'All 600 € into Lumora Tech: everyone’s talking about it'),
          to: 'ch5-luna-loss',
          minCash: 600,
          effects: { cash: -600, stocks: 600, trust: { odile: -1 }, flags: { lunaTech: true }, ledger: L('600 € в Лумора Тех', '600 € into Lumora Tech') },
          roll: {
            need: 5,
            label: L('Какво ще обяви Лумора Тех в отчета си?', 'What will Lumora Tech announce in its report?'),
            success: { to: 'ch5-luna-win', effects: { stocks: 300, ledger: L('Лумора Тех +50%', 'Lumora Tech +50%') } },
            fail: { to: 'ch5-luna-loss', effects: { stocks: -360, ledger: L('Лумора Тех −60%', 'Lumora Tech −60%') } },
          },
        },
        {
          text: L('Не сега: парите ще трябват за есенните книги', 'Not now: the money will be needed for autumn books'),
          to: 'ch5-skip',
          effects: { knowledge: 1, flags: { skippedFund: true } },
        },
      ],
    },

    'ch5-fees': {
      vars: () => {
        const cheap = compound(10000, 7 - 0.1, 30)
        const dear = compound(10000, 7 - 1, 30)
        return { cheap: Math.round(cheap), dear: Math.round(dear), gap: Math.round(cheap - dear) }
      },
      text: [
        L(
          'В банката съветник с лъскава вратовръзка предлага „нашия премиум фонд“: такса 1% годишно. Одил тихо показва на телефона си почти същия световен фонд с такса 0,1%. „Една десета от процента. Звучи като нищо, нали?“',
          'At the bank an adviser in a shiny tie offers “our premium fund”: a 1% yearly fee. Odile quietly shows almost the same world fund on her phone with a 0.1% fee. “A tenth of a percent. Sounds like nothing, right?”',
        ),
        L(
          'Тя пресмята за 10 000 €, вложени за 30 години при 7% годишен ръст преди таксите.',
          'She works it out for 10,000 € invested for 30 years at 7% yearly growth before fees.',
        ),
      ],
      lesson: 'fundFees',
      task: {
        id: 'ch5-fees',
        prompt: L(
          'С евтиния фонд стават {cheap} €, със скъпия {dear} €. С колко евро повече остават при ниската такса?',
          'The cheap fund grows to {cheap} €, the expensive one to {dear} €. How many more euros does the low fee leave you?',
        ),
        answer: (v) => v.gap,
        tolerance: 2,
        unit: '€',
        hint: L('Извади по-малката сума от по-голямата.', 'Subtract the smaller amount from the larger.'),
        explain: L(
          '{cheap} − {dear} = {gap} €. Почти 0,9% разлика в таксата годишно изяжда огромна сума за 30 години, защото таксата се плаща всяка година върху цялата натрупана сума.',
          '{cheap} − {dear} = {gap} €. A fee difference of almost 0.9% a year eats a huge sum over 30 years, because the fee is paid every year on the whole growing amount.',
        ),
        reward: { knowledge: 2 },
      },
      choices: [
        { text: L('Евтиният фонд (0,1%)', 'The cheap fund (0.1%)'), to: 'ch5-dip', requiresTask: true, effects: { trust: { odile: 1 }, flags: { cheapFund: true } } },
        { text: L('„Премиум“ фондът на съветника (1%)', 'The adviser’s “premium” fund (1%)'), to: 'ch5-dip', requiresTask: true, effects: { flags: { expensiveFund: true } } },
      ],
    },

    'ch5-dip': {
      tools: ['range'],
      text: [
        L(
          'Три седмици по-късно новините са червени: „Пазарите се сриват“. Фондът на Нела е паднал с 20%. В групата на класа Тео пише: „Бягайте, докато не е станало нула!“',
          'Three weeks later the news is red: “Markets crash”. Nella’s fund is down 20%. In the class group chat Teo writes: “Get out before it goes to zero!”',
        ),
      ],
      lesson: 'marketDips',
      choices: [
        {
          text: L('Продай всичко, преди да е паднало още', 'Sell everything before it falls further'),
          ifNot: { flag: 'smallFund' },
          to: 'ch5-end',
          effects: { stocks: -600, cash: 600 * (1 + DIP / 100), flags: { panicSold: true }, ledger: L('Продажба на дъното', 'Sold at the bottom') },
        },
        {
          text: L('Продай всичко, преди да е паднало още', 'Sell everything before it falls further'),
          if: { flag: 'smallFund' },
          to: 'ch5-end',
          effects: { stocks: -200, cash: 200 * (1 + DIP / 100), flags: { panicSold: true }, ledger: L('Продажба на дъното', 'Sold at the bottom') },
        },
        {
          text: L('Задръж: правилото беше пет години, не три седмици', 'Hold: the rule was five years, not three weeks'),
          ifNot: { flag: 'smallFund' },
          to: 'ch5-end',
          effects: { stocks: (600 * DIP) / 100, knowledge: 1, trust: { odile: 1 }, flags: { heldDip: true }, ledger: L('Спад на пазара (засега на хартия)', 'Market dip (on paper for now)') },
        },
        {
          text: L('Задръж: правилото беше пет години, не три седмици', 'Hold: the rule was five years, not three weeks'),
          if: { flag: 'smallFund' },
          to: 'ch5-end',
          effects: { stocks: (200 * DIP) / 100, knowledge: 1, trust: { odile: 1 }, flags: { heldDip: true }, ledger: L('Спад на пазара (засега на хартия)', 'Market dip (on paper for now)') },
        },
      ],
    },

    'ch5-luna-win': {
      vars: (rand, level, state) => ({ pe: state.vars?.['ch5-start']?.pe ?? 80 }),
      text: [
        L(
          'Лумора Тех обявява рекорден договор и акцията скача с 50%. Нела продава и вдига юмрук. Одил не ръкопляска. „Сега знаеш как се чувства печалбата. Само помни, че P/E {pe} не е станало по-разумно. Просто този път ти провървя.“',
          'Lumora Tech announces a record contract and the share jumps 50%. Nella sells and pumps her fist. Odile doesn’t applaud. “Now you know how winning feels. Just remember that a P/E of {pe} didn’t become any more sensible. You just got lucky this time.”',
        ),
      ],
      choices: [
        {
          text: L('Продай и прибери парите', 'Sell and take the money'),
          to: 'ch5-end',
          effects: { stocks: -900, cash: 900, ledger: L('Продажба на Лумора Тех', 'Sold Lumora Tech') },
        },
      ],
    },

    'ch5-luna-loss': {
      text: [
        L(
          'Лумора Тех отлага продукта си с година. Акцията пада с 60% за един ден. От 600 € са останали 240 €. Одил мълчи дълго, после взима молива и дорисува на дядовата рисунка една счупена кошница.',
          'Lumora Tech delays its product by a year. The share falls 60% in one day. Of the 600 €, 240 € are left. Odile is silent for a long time, then takes the pencil and adds a broken basket to grandpa’s drawing.',
        ),
      ],
      choices: [
        {
          text: L('Продай останалото и запиши урока', 'Sell what’s left and write down the lesson'),
          to: 'ch5-end',
          effects: { stocks: -240, cash: 240, knowledge: 1, ledger: L('Продажба на Лумора Тех', 'Sold Lumora Tech') },
        },
      ],
    },

    'ch5-skip': {
      text: [
        L(
          '„Разумно“, кимва Одил. „Пари за стока не са пари за инвестиции. Ще дойде и твоят ред.“ Нела записва в тефтера: „Първо резерв, после кошница.“',
          '“Sensible,” Odile nods. “Money for stock isn’t money for investing. Your turn will come.” Nella writes in the ledger: “First a reserve, then a basket.”',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch5-end' }],
    },

    'ch5-end': {
      text: [
        L(
          'В събота в книжарницата влиза Тео, но не за книги. Облечен е в нов костюм, а в ръцете държи лъскави брошури със златен кръг. „Нела, този път е съвсем различно. Това е истински бизнес.“',
          'On Saturday Teo walks into the shop, but not for books. He’s wearing a new suit and holding glossy brochures with a golden circle. “Nella, this time it’s completely different. This is a real business.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'heldDip' },
          text: L(
            'Фондът на Нела още е на минус. Тя не го продава, но го поглежда по-рядко.',
            'Nella’s fund is still down. She doesn’t sell it, but she looks at it less often.',
          ),
        },
      ],
      end: { next: 'ch6' },
    },
  },
}
