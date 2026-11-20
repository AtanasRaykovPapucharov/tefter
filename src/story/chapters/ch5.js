import { L } from '../helpers.js'
import { peRatio, portfolioValue } from '../../finance/formulas.js'

const LUNA = { price: 120, eps: 1.5 }
const DANUBE = { price: 40, eps: 5 }
const SPLIT = [
  { amount: 200, changePct: -50 },
  { amount: 200, changePct: 10 },
  { amount: 200, changePct: 10 },
]
const DIP = -20 // %

export default {
  id: 'ch5',
  number: 5,
  title: L('Кошницата с яйцата', 'The Basket of Eggs'),
  topic: L('Диверсификация, акции и P/E', 'Diversification, shares and P/E'),
  start: 'ch5-start',
  passages: {
    'ch5-start': {
      onEnter: { cash: 250, ledger: L('Печалба на книжарницата за месеца', 'Bookshop profit for the month') },
      text: [
        L(
          'Леля Вера разглежда дядовата рисунка: кошница, пълна с яйца. „Баща ми повтаряше това цял живот. Ела, ще ти покажа защо.“ Отваря на телефона две компании.',
          'Aunt Vera studies grandpa’s drawing: a basket full of eggs. “My father said this all his life. Come, I’ll show you why.” She opens two companies on her phone.',
        ),
        L(
          '„Дунав Енерджи. Акцията е 40 €, всяка акция носи 5 € печалба годишно. Скучна е. Луна Тех. Акцията е 120 €, печалбата е 1,50 € на акция, а всички в интернет говорят за нея.“',
          '“Danube Energy. The share costs 40 €, and each share earns 5 € profit a year. It’s boring. Luna Tech. The share costs 120 €, profit is 1.50 € per share, and everyone online is talking about it.”',
        ),
      ],
      lesson: 'peRatio',
      task: {
        id: 'ch5-pe',
        prompt: L('Какво е съотношението P/E на Луна Тех?', 'What is Luna Tech’s P/E ratio?'),
        answer: peRatio(LUNA.price, LUNA.eps),
        tolerance: 0,
        unit: '',
        hint: L('Раздели цената на акцията на печалбата на една акция: 120 ÷ 1,5.', 'Divide the share price by the earnings per share: 120 ÷ 1.5.'),
        explain: L(
          `120 ÷ 1,5 = 80. При днешната печалба акцията се „изплаща“ за 80 години. При Дунав Енерджи (40 ÷ 5) са ${peRatio(DANUBE.price, DANUBE.eps)}. Купувачите на Луна Тех плащат за бъдеще, което още не е дошло.`,
          `120 ÷ 1.5 = 80. At today’s profit the share “pays for itself” in 80 years. For Danube Energy (40 ÷ 5) it’s ${peRatio(DANUBE.price, DANUBE.eps)}. Luna Tech buyers are paying for a future that hasn’t arrived yet.`,
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Попитай: значи коя да купя?', 'Ask: so which one should I buy?'), to: 'ch5-basket', requiresTask: true }],
    },

    'ch5-basket': {
      text: [
        L(
          '„Грешен въпрос“, усмихва се Вера и рисува на салфетката. „Да кажем, че имаш 600 €. Слагаш ги в една компания и тя пада наполовина. Или ги разделяш по 200 € в три компании. Едната пада наполовина, другите две растат с 10%.“',
          '“Wrong question,” Vera smiles and draws on a napkin. “Say you have 600 €. You put it in one company and it falls by half. Or you split it, 200 € in each of three companies. One falls by half, the other two grow 10%.”',
        ),
      ],
      lesson: 'diversification',
      task: {
        id: 'ch5-split',
        prompt: L(
          'Колко евро имаш при разделянето в трите компании?',
          'How many euros do you have with the money split across the three companies?',
        ),
        answer: portfolioValue(SPLIT),
        tolerance: 0,
        unit: '€',
        hint: L('200 × 0,5 + 200 × 1,1 + 200 × 1,1', '200 × 0.5 + 200 × 1.1 + 200 × 1.1'),
        explain: L(
          `100 + 220 + 220 = 540 €. С всичко в една компания щяха да останат ${portfolioValue([{ amount: 600, changePct: -50 }])} €. Същата лоша новина: загуба от 60 € вместо от 300 €.`,
          `100 + 220 + 220 = 540 €. With everything in one company you’d have ${portfolioValue([{ amount: 600, changePct: -50 }])} € left. The same bad news: a 60 € loss instead of 300 €.`,
        ),
        reward: { knowledge: 2 },
      },
      choices: [{ text: L('Реши дали да инвестираш', 'Decide whether to invest'), to: 'ch5-choice', requiresTask: true }],
    },

    'ch5-choice': {
      text: [
        L(
          '„А ако искаш кошница с всички яйца наведнъж, има индексни фондове. Купуваш по малко от стотици компании с една покупка.“ Вера оставя телефона на щанда. „Едно правило: влагай само пари, които няма да ти трябват поне пет години.“',
          '“And if you want a basket with all the eggs at once, there are index funds. You buy a little of hundreds of companies in one purchase.” Vera leaves the phone on the counter. “One rule: only invest money you won’t need for at least five years.”',
        ),
      ],
      lesson: 'indexFund',
      choices: [
        {
          text: L('600 € в световен индексен фонд', '600 € into a world index fund'),
          to: 'ch5-dip',
          minCash: 600,
          effects: { cash: -600, stocks: 600, flags: { indexFund: true }, ledger: L('Индексен фонд', 'Index fund') },
        },
        {
          text: L('Започни с малко: 200 € в индексния фонд', 'Start small: 200 € into the index fund'),
          to: 'ch5-dip',
          minCash: 200,
          effects: { cash: -200, stocks: 200, flags: { indexFund: true, smallFund: true }, ledger: L('Индексен фонд', 'Index fund') },
        },
        {
          text: L('Всичките 600 € в Луна Тех: всички говорят за нея', 'All 600 € into Luna Tech: everyone’s talking about it'),
          to: 'ch5-luna-loss',
          minCash: 600,
          effects: { cash: -600, stocks: 600, flags: { lunaTech: true }, ledger: L('600 € в Луна Тех', '600 € into Luna Tech') },
          roll: {
            need: 5,
            label: L('Какво ще обяви Луна Тех в отчета си?', 'What will Luna Tech announce in its report?'),
            success: { to: 'ch5-luna-win', effects: { stocks: 300, ledger: L('Луна Тех +50%', 'Luna Tech +50%') } },
            fail: { to: 'ch5-luna-loss', effects: { stocks: -360, ledger: L('Луна Тех −60%', 'Luna Tech −60%') } },
          },
        },
        {
          text: L('Не сега: парите ще трябват за есенните книги', 'Not now: the money will be needed for autumn books'),
          to: 'ch5-skip',
          effects: { knowledge: 1 },
        },
      ],
    },

    'ch5-dip': {
      text: [
        L(
          'Три седмици по-късно новините са червени: „Пазарите се сриват“. Фондът на Мира е паднал с 20%. В групата на класа Боби пише: „Бягайте, докато не е станало нула!“',
          'Three weeks later the news is red: “Markets crash”. Mira’s fund is down 20%. In the class group chat Bobby writes: “Get out before it goes to zero!”',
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
          effects: { stocks: (600 * DIP) / 100, knowledge: 1, flags: { heldDip: true }, ledger: L('Спад на пазара (засега на хартия)', 'Market dip (on paper for now)') },
        },
        {
          text: L('Задръж: правилото беше пет години, не три седмици', 'Hold: the rule was five years, not three weeks'),
          if: { flag: 'smallFund' },
          to: 'ch5-end',
          effects: { stocks: (200 * DIP) / 100, knowledge: 1, flags: { heldDip: true }, ledger: L('Спад на пазара (засега на хартия)', 'Market dip (on paper for now)') },
        },
      ],
    },

    'ch5-luna-win': {
      text: [
        L(
          'Луна Тех обявява рекорден договор и акцията скача с 50%. Мира продава и вдига юмрук. Вера не ръкопляска. „Сега знаеш как се чувства печалбата. Само помни, че P/E 80 не е станало по-разумно. Просто този път ти провървя.“',
          'Luna Tech announces a record contract and the share jumps 50%. Mira sells and pumps her fist. Vera doesn’t applaud. “Now you know how winning feels. Just remember that a P/E of 80 didn’t become any more sensible. You just got lucky this time.”',
        ),
      ],
      choices: [
        {
          text: L('Продай и прибери парите', 'Sell and take the money'),
          to: 'ch5-end',
          effects: { stocks: -900, cash: 900, ledger: L('Продажба на Луна Тех', 'Sold Luna Tech') },
        },
      ],
    },

    'ch5-luna-loss': {
      text: [
        L(
          'Луна Тех отлага продукта си с година. Акцията пада с 60% за един ден. От 600 € са останали 240 €. Вера мълчи дълго, после взима молива и дорисува на дядовата рисунка една счупена кошница.',
          'Luna Tech delays its product by a year. The share falls 60% in one day. Of the 600 €, 240 € are left. Vera is silent for a long time, then takes the pencil and adds a broken basket to grandpa’s drawing.',
        ),
      ],
      choices: [
        {
          text: L('Продай останалото и запиши урока', 'Sell what’s left and write down the lesson'),
          to: 'ch5-end',
          effects: { stocks: -240, cash: 240, knowledge: 1, ledger: L('Продажба на Луна Тех', 'Sold Luna Tech') },
        },
      ],
    },

    'ch5-skip': {
      text: [
        L(
          '„Разумно“, кимва Вера. „Пари за стока не са пари за инвестиции. Ще дойде и твоят ред.“ Мира записва в тефтера: „Първо резерв, после кошница.“',
          '“Sensible,” Vera nods. “Money for stock isn’t money for investing. Your turn will come.” Mira writes in the ledger: “First a reserve, then a basket.”',
        ),
      ],
      choices: [{ text: L('Продължи', 'Continue'), to: 'ch5-end' }],
    },

    'ch5-end': {
      text: [
        L(
          'В събота в книжарницата влиза Боби, но не за книги. Облечен е в нов костюм, а в ръцете държи лъскави брошури със златен кръг. „Мира, този път е съвсем различно. Това е истински бизнес.“',
          'On Saturday Bobby walks into the shop, but not for books. He’s wearing a new suit and holding glossy brochures with a golden circle. “Mira, this time it’s completely different. This is a real business.”',
        ),
      ],
      extra: [
        {
          if: { flag: 'heldDip' },
          text: L(
            'Фондът на Мира още е на минус. Тя не го продава, но го поглежда по-рядко.',
            'Mira’s fund is still down. She doesn’t sell it, but she looks at it less often.',
          ),
        },
      ],
      end: { next: 'ch6' },
    },
  },
}
