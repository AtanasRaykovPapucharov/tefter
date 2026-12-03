/**
 * Pages of the ledger (glossary). Each is unlocked when the story reaches it.
 * Topics follow Key App's fundamentals: budgeting, saving, compound interest,
 * inflation, risk, position sizing and market psychology.
 */
import { L } from './helpers.js'

export const LESSONS = {
  budget: {
    icon: 'account_balance_wallet',
    title: L('Бюджет', 'Budget'),
    body: L(
      'Бюджетът е карта на парите: колко влиза (приходи) и колко излиза (разходи). Разликата е резултатът. Ако е положителен, имаш излишък и можеш да спестяваш. Ако е отрицателен, харчиш повече, отколкото печелиш, и рано или късно ще трябва да заемаш.',
      'A budget is a map of your money: how much comes in (income) and how much goes out (expenses). The difference is the result. If it is positive you have a surplus and can save. If it is negative you spend more than you earn, and sooner or later you will have to borrow.',
    ),
    formula: L('Резултат = Приходи − Разходи', 'Result = Income − Expenses'),
  },
  needsWants: {
    icon: 'balance',
    title: L('Нужди и желания', 'Needs and wants'),
    body: L(
      'Нуждите са нещата, без които не можеш: наем, храна, сметки. Желанията правят живота по-приятен, но могат да почакат. Добрият бюджет първо покрива нуждите, после спестяванията и чак тогава желанията.',
      'Needs are what you can’t do without: rent, food, bills. Wants make life nicer but can wait. A good budget covers needs first, then savings, and only then wants.',
    ),
  },
  emergencyFund: {
    icon: 'savings',
    title: L('Авариен фонд', 'Emergency fund'),
    body: L(
      'Пари, отделени само за неочаквани беди: счупен покрив, болест, загубена работа. Обикновено е 3–6 месеца разходи. Аварийният фонд те пази да не теглиш скъп кредит в най-лошия момент.',
      'Money set aside only for the unexpected: a broken roof, illness, a lost job. Usually 3–6 months of expenses. An emergency fund keeps you from taking an expensive loan at the worst possible moment.',
    ),
  },
  compound: {
    icon: 'auto_graph',
    title: L('Сложна лихва', 'Compound interest'),
    body: L(
      'При сложната лихва лихвата се добавя към главницата и следващата година лихва се начислява и върху нея. Парите „правят деца“, а децата също правят деца. Колкото по-дълго, толкова по-силен е ефектът.',
      'With compound interest the interest is added to the principal, and next year interest is earned on it too. Money “has children”, and the children have children. The longer you wait, the stronger the effect.',
    ),
    formula: L('Крайна сума = Главница × (1 + лихва)^години', 'Final amount = Principal × (1 + rate)^years'),
  },
  rule72: {
    icon: 'hourglass_bottom',
    title: L('Правилото на 72', 'The rule of 72'),
    body: L(
      'Бърз начин да разбереш за колко години парите ще се удвоят: раздели 72 на годишната лихва в проценти. При 6% са нужни около 12 години, при 9% около 8.',
      'A quick way to find how many years it takes money to double: divide 72 by the yearly rate in percent. At 6% it takes about 12 years, at 9% about 8.',
    ),
    formula: L('Години за удвояване ≈ 72 ÷ лихва %', 'Years to double ≈ 72 ÷ rate %'),
  },
  fomo: {
    icon: 'campaign',
    title: L('FOMO — страхът да не изпуснеш', 'FOMO — fear of missing out'),
    body: L(
      'Когато „всички“ печелят от нещо и ти се струва, че ще изпуснеш влака, решаваш на емоция, не на сметка. Тревожни знаци: обещана сигурна печалба, натиск да побързаш и никакво обяснение откъде идва печалбата.',
      'When “everyone” is making money on something and you feel you’ll miss the train, you decide on emotion, not on numbers. Warning signs: promised sure profits, pressure to hurry, and no explanation of where the profit comes from.',
    ),
  },
  inflation: {
    icon: 'trending_up',
    title: L('Инфлация', 'Inflation'),
    body: L(
      'Инфлацията е общото поскъпване на стоките и услугите. Ако цените растат с 5% годишно, със същите пари догодина купуваш с около 5% по-малко. Тя е невидим крадец: не взима монети от джоба ти, а им отнема силата.',
      'Inflation is the general rise in prices. If prices rise 5% a year, the same money buys about 5% less next year. It is an invisible thief: it doesn’t take coins from your pocket, it takes away their power.',
    ),
    formula: L('Поскъпване % = (Нова цена − Стара) ÷ Стара × 100', 'Price rise % = (New price − Old) ÷ Old × 100'),
  },
  realReturn: {
    icon: 'compare_arrows',
    title: L('Реална доходност', 'Real return'),
    body: L(
      'Номиналната доходност е това, което банката обещава. Реалната е какво остава след инфлацията. Ако депозитът носи 3%, а цените растат с 5%, всъщност губиш около 2% годишно, макар числото в сметката да расте.',
      'The nominal return is what the bank promises. The real return is what remains after inflation. If a deposit pays 3% and prices rise 5%, you actually lose about 2% a year, even though the number in the account grows.',
    ),
    formula: L('Реална ≈ Номинална − Инфлация', 'Real ≈ Nominal − Inflation'),
  },
  pricing: {
    icon: 'sell',
    title: L('Ценова сила', 'Pricing power'),
    body: L(
      'Бизнес с ценова сила може да вдигне цените, без да загуби клиенти, защото предлага нещо, което другите нямат. Без нея поскъпването на доставките изяжда печалбата.',
      'A business with pricing power can raise prices without losing customers, because it offers something others don’t. Without it, rising supplier costs eat the profit.',
    ),
  },
  riskPerTrade: {
    icon: 'shield',
    title: L('Риск на сделка', 'Risk per trade'),
    body: L(
      'Преди да купиш, реши колко най-много си готов да загубиш, обикновено 1–2% от сметката. Така една лоша сделка никога не може да те разори, а десет поредни загуби са неприятни, но не и фатални.',
      'Before you buy, decide the most you’re willing to lose, usually 1–2% of the account. That way one bad trade can never ruin you, and ten losses in a row hurt but are not fatal.',
    ),
  },
  stopLoss: {
    icon: 'do_not_disturb_on',
    title: L('Стоп-лос', 'Stop-loss'),
    body: L(
      'Стоп-лосът е цената, на която излизаш, ако сделката тръгне срещу теб. Решаваш я предварително, на спокойствие, а не в паниката на падащия пазар.',
      'A stop-loss is the price at which you exit if the trade goes against you. You decide it in advance, calmly, not in the panic of a falling market.',
    ),
  },
  positionSize: {
    icon: 'calculate',
    title: L('Размер на позицията', 'Position size'),
    body: L(
      'Колко броя да купиш, не решаваш на око. Делиш сумата, която рискуваш, на разстоянието между входа и стопа. Така рискът е един и същ, независимо къде е стопът.',
      'How many units to buy isn’t a guess. You divide the amount you risk by the distance between entry and stop. That keeps the risk the same wherever the stop is.',
    ),
    formula: L(
      'Брой = (Сметка × Риск %) ÷ |Вход − Стоп|',
      'Units = (Account × Risk %) ÷ |Entry − Stop|',
    ),
  },
  peRatio: {
    icon: 'price_check',
    title: L('Съотношение цена/печалба (P/E)', 'Price-to-earnings ratio (P/E)'),
    body: L(
      'P/E показва колко години печалба на компанията плащаш с цената на една акция. P/E 8 значи, че при днешната печалба акцията се „изплаща“ за около 8 години. P/E 80 значи, че пазарът очаква огромен растеж. Ако той не дойде, цената пада тежко.',
      'P/E shows how many years of the company’s profit you pay for with the price of one share. A P/E of 8 means that at today’s profit the share “pays for itself” in about 8 years. A P/E of 80 means the market expects huge growth. If it doesn’t come, the price falls hard.',
    ),
    formula: L('P/E = Цена на акция ÷ Печалба на акция', 'P/E = Share price ÷ Earnings per share'),
  },
  diversification: {
    icon: 'egg_alt',
    title: L('Диверсификация', 'Diversification'),
    body: L(
      'Не слагай всички яйца в една кошница. Когато парите са разпределени между много различни компании, лошата година на една от тях е неприятна, но не е катастрофа.',
      'Don’t put all your eggs in one basket. When money is spread across many different companies, one company’s bad year hurts, but it isn’t a catastrophe.',
    ),
  },
  indexFund: {
    icon: 'stacked_line_chart',
    title: L('Индексен фонд', 'Index fund'),
    body: L(
      'Индексният фонд купува наведнъж стотици компании, например всички големи компании в света, с ниска такса. Не се опитваш да познаеш победителя. Притежаваш по малко от всички.',
      'An index fund buys hundreds of companies at once, for example all the world’s large companies, for a low fee. You don’t try to guess the winner. You own a little of everyone.',
    ),
  },
  marketDips: {
    icon: 'waves',
    title: L('Спадовете на пазара', 'Market dips'),
    body: L(
      'В повечето години пазарите имат временен спад от около 10%, а на всеки няколко години и много по-голям. Който продава в паника, превръща временния спад в истинска загуба. Който може да чака години, обикновено вижда цените отново да растат.',
      'In most years markets have a temporary dip of about 10%, and every few years a much bigger one. Selling in panic turns a temporary dip into a real loss. Those who can wait for years usually see prices rise again.',
    ),
  },
  ponzi: {
    icon: 'warning',
    title: L('Финансова пирамида', 'Ponzi scheme'),
    body: L(
      'Пирамидата плаща „печалби“ на старите участници с парите на новите. Затова винаги иска още хора. Червени флагове: гарантирана висока доходност, бонус за доведени приятели, натиск да побързаш, неясен бизнес. Жалби се подават до финансовия регулатор.',
      'A Ponzi scheme pays “profits” to old members with new members’ money. That’s why it always needs more people. Red flags: guaranteed high returns, bonuses for bringing friends, pressure to hurry, an unclear business. Complaints go to the financial regulator.',
    ),
    formula: L('10% на месец = 214% годишно. Нищо законно не носи това сигурно.', '10% a month = 214% a year. Nothing legal pays that for sure.'),
  },
  incomeStatement: {
    icon: 'summarize',
    title: L('Отчет за приходите и разходите', 'Income statement'),
    body: L(
      'Отчетът показва за даден период колко е спечелила една фирма и колко е похарчила. Наемодатели, банки и инвеститори го гледат преди всичко друго: печели ли бизнесът редовно, или е имал един добър месец?',
      'The income statement shows how much a business earned and spent over a period. Landlords, banks and investors look at it before anything else: does the business make money regularly, or did it have one good month?',
    ),
    formula: L('Средна месечна печалба = Сбор ÷ Брой месеци', 'Average monthly profit = Total ÷ Number of months'),
  },
  credit: {
    icon: 'credit_card',
    title: L('Кредит и годишен процент на разходите (ГПР)', 'Credit and the annual percentage rate (APR)'),
    body: L(
      'Кредитът е взета назаем сума, за която плащаш цена. ГПР показва цялата цена за година, с всички такси. Бързите кредити „без документи“ често струват стотици процента годишно. Сравнявай винаги ГПР, не размера на вноската. В България законът не позволява ГПР над пет пъти законната лихва и такава клауза е нищожна. Някои кредитори заобикалят тавана с отделни „такси“, затова гледай цялата сума, която ще върнеш.',
      'A loan is borrowed money that you pay a price for. The APR shows the full yearly cost, with all fees. “No paperwork” quick loans often cost hundreds of percent a year. Always compare the APR, not the size of the instalment. In Bulgaria the law forbids an APR above five times the statutory interest rate, and such a clause is void. Some lenders get around the cap with separate “fees”, so look at the total amount you’ll repay.',
    ),
    formula: L('Цена на кредита = Върнато − Взето', 'Cost of the loan = Repaid − Borrowed'),
  },
  fundFees: {
    icon: 'percent',
    title: L('Таксите на фондовете', 'Fund fees'),
    body: L(
      'Всеки фонд взима годишна такса от цялата сума. 1% звучи малко, но се плаща всяка година, дори в лошите. За 30 години разликата между 1% и 0,1% изяжда около една пета от натрупаното, а за 40 години почти една трета.',
      'Every fund takes a yearly fee from the whole amount. 1% sounds small, but it’s paid every year, even in bad ones. Over 30 years the difference between 1% and 0.1% eats about a fifth of what you’ve built, and over 40 years nearly a third.',
    ),
  },
  expectancy: {
    icon: 'functions',
    title: L('Очаквана стойност', 'Expected value'),
    body: L(
      'Колко печелиш средно на сделка, ако я повториш много пъти. Зависи от две неща: колко често печелиш и колко голяма е печалбата спрямо загубата. Можеш да грешиш в повечето сделки и пак да си на плюс.',
      'How much you make on average per trade if you repeat it many times. It depends on two things: how often you win, and how big the win is compared with the loss. You can be wrong in most trades and still come out ahead.',
    ),
    formula: L('Очаквана стойност = % печалби × ср. печалба − % загуби × ср. загуба', 'Expected value = % wins × avg win − % losses × avg loss'),
  },
  lossAversion: {
    icon: 'psychology',
    title: L('Страх от загуба', 'Loss aversion'),
    body: L(
      'Загубата боли около два пъти повече, отколкото радва същата печалба. Затова хората държат губещите сделки „докато се върнат“ и продават печелившите твърде рано. Предварително решеният стоп-лос е защита срещу собствения ти мозък.',
      'A loss hurts about twice as much as the same gain pleases. That’s why people hold losing trades “until they come back” and sell winners too early. A stop-loss decided in advance is protection against your own brain.',
    ),
  },
  breakEven: {
    icon: 'coffee',
    title: L('Точка на равновесие', 'Break-even point'),
    body: L(
      'Колко трябва да продадеш, за да си върнеш вложеното. Всяка продажба носи марж (цена минус разход за единица). Делиш вложението на маржа. След тази точка всяка продажба е печалба.',
      'How much you need to sell to earn back what you invested. Each sale brings a margin (price minus cost per unit). Divide the investment by the margin. After that point every sale is profit.',
    ),
    formula: L('Брой продажби = Вложение ÷ (Цена − Разход за единица)', 'Units to sell = Investment ÷ (Price − Cost per unit)'),
  },
  phishing: {
    icon: 'phishing',
    title: L('Фишинг', 'Phishing'),
    body: L(
      'Измамни съобщения, които се представят за банка, куриер или институция, за да откраднат данните ти. Банката никога не иска парола или код по SMS или по линк. При съмнение затвори съобщението и се обади на номера от картата си.',
      'Fake messages pretending to be from a bank, a courier or an institution, to steal your details. A bank never asks for a password or code by text or link. When in doubt, close the message and call the number on your card.',
    ),
  },
  seedPhrase: {
    icon: 'key',
    title: L('Сийд фраза: ключът е твоят', 'Seed phrase: the key is yours'),
    body: L(
      'Криптовалутите не стоят в банка, а в портфейл, отключван от 12 или 24 думи. Който има думите, има парите. Никой истински служител, борса или „поддръжка“ няма да ги поиска. Пиши ги на хартия, не ги снимай и не ги пиши в телефона.',
      'Cryptocurrencies don’t sit in a bank but in a wallet unlocked by 12 or 24 words. Whoever has the words has the money. No real employee, exchange or “support” will ever ask for them. Write them on paper; don’t photograph them or type them into your phone.',
    ),
  },
  cryptoVolatility: {
    icon: 'ssid_chart',
    title: L('Волатилност и ребалансиране', 'Volatility and rebalancing'),
    body: L(
      'Криптото може да падне със 70–80% и пак да се върне, или никога да не се върне. Затова то е малка част от парите, а не всичко. Ребалансирането значи да продадеш част, когато даден актив стане твърде голям дял от портфейла, и да върнеш дяла му към плана.',
      'Crypto can fall 70–80% and come back, or never come back. That is why it is a small part of your money, not all of it. Rebalancing means selling part of an asset when it has grown into too big a share of your portfolio, bringing it back to the plan.',
    ),
    formula: L('Спад % = (Връх − Дъно) ÷ Връх × 100', 'Drawdown % = (Peak − Bottom) ÷ Peak × 100'),
  },
  bonds: {
    icon: 'receipt',
    title: L('Облигации', 'Bonds'),
    body: L(
      'Облигацията е заем, който даваш на държава или компания. Всяка година получаваш лихва (купон), а на падежа ти връщат номиналната сума. Когато лихвите на пазара растат, старите облигации поевтиняват, защото новите плащат повече. Ако държиш до падежа, получаваш обещаното.',
      'A bond is a loan you give to a state or a company. Every year you get interest (the coupon), and at maturity you get the face value back. When market rates rise, old bonds get cheaper, because new ones pay more. If you hold to maturity, you get what was promised.',
    ),
    formula: L('Купон = Номинал × Купонна лихва', 'Coupon = Face value × Coupon rate'),
  },
  rentVsBuy: {
    icon: 'home_work',
    title: L('Под наем или собственост', 'Rent or own'),
    body: L(
      'Наемът е гъвкав и не изисква спестявания, но парите изчезват. Собствеността изисква първоначална вноска и дълг за години, но вноските постепенно стават твое имущество. Решението зависи от това колко дълго ще останеш, колко е вноската спрямо наема и дали имаш резерв, когато нещо се счупи.',
      'Renting is flexible and needs no savings, but the money is gone. Owning needs a down payment and years of debt, but the payments slowly become yours. The choice depends on how long you will stay, the payment compared with the rent, and whether you have a reserve for when something breaks.',
    ),
  },
  savingsGoal: {
    icon: 'flag',
    title: L('Спестовна цел', 'Savings goal'),
    body: L(
      'Целта без сума и дата е мечта. Със сума и дата тя става месечна вноска. Отделна сметка за целта пази парите от ежедневните разходи, а лихвата по пътя намалява нужната вноска.',
      'A goal without an amount and a date is a dream. With an amount and a date it becomes a monthly saving. A separate account for the goal keeps the money away from everyday spending, and interest along the way lowers the amount you need.',
    ),
    formula: L('Месечна вноска = Цел × r ÷ ((1 + r)^n − 1), където r е месечната лихва, а n броят месеци', 'Monthly saving = Goal × r ÷ ((1 + r)^n − 1), where r is the monthly rate and n the number of months'),
  },
  tokenUnlock: {
    icon: 'lock_open',
    title: L('Отключване на токени', 'Token unlocks'),
    body: L(
      'Много крипто проекти пускат нови монети по график: на създателите, на ранните инвеститори. Когато голямо количество се отключи наведнъж, предлагането расте и цената често пада. Графикът е публичен; струва си да го погледнеш, преди да купиш.',
      'Many crypto projects release new coins on a schedule: to the founders, to early investors. When a large amount unlocks at once, supply grows and the price often falls. The schedule is public; it’s worth checking before you buy.',
    ),
  },
  companyAnalysis: {
    icon: 'fact_check',
    title: L('Как се чете компания', 'How to read a company'),
    body: L(
      'Преди да купиш акция, погледни шест неща: печели ли, растат ли приходите, остават ли пари в брой (свободен паричен поток), голям ли е дългът, разумна ли е цената (P/E) и покрит ли е дивидентът. DCF оценката пресмята колко струват бъдещите пари на компанията днес.',
      'Before you buy a share, look at six things: is it profitable, are sales growing, is cash left over (free cash flow), is the debt large, is the price reasonable (P/E), and is the dividend covered. A DCF valuation works out what the company’s future cash is worth today.',
    ),
  },
  trackRecord: {
    icon: 'history_edu',
    title: L('Проверима история на резултатите', 'A track record you can check'),
    body: L(
      'Честният търговец или фонд показва всички резултати, с печалбите и със загубите, за години назад. Отзиви и снимки на печалби не са история на резултатите. Ако някой крие загубите си или казва, че стратегията е тайна, пред теб има реклама, не доказателство.',
      'An honest trader or fund shows every result, gains and losses, for years back. Reviews and screenshots of profits are not a track record. If someone hides their losses or says the strategy is secret, you are looking at an advert, not evidence.',
    ),
  },
  reputation: {
    icon: 'storefront',
    title: L('Репутацията е актив', 'Reputation is an asset'),
    body: L(
      'Репутацията не стои в баланса, но носи пари всеки месец: клиентите идват, защото ти вярват. Строи се с години и се губи за една вечер. Затова лесните пари от съмнителен клиент често излизат най-скъпи.',
      'Reputation isn’t on the balance sheet, but it earns every month: customers come because they trust you. It takes years to build and one evening to lose. That’s why easy money from a doubtful client often turns out the most expensive.',
    ),
  },
  dividends: {
    icon: 'payments',
    title: L('Дивиденти и реинвестиране', 'Dividends and reinvesting'),
    body: L(
      'Някои фондове и компании изплащат част от печалбата си на притежателите: дивидент. Ако го вложиш обратно, следващото изплащане е върху по-голяма сума. Това е сложната лихва от глава 2, само че с акции.',
      'Some funds and companies pay part of their profit to their owners: a dividend. If you put it back in, the next payment is on a bigger sum. It’s the compound interest from chapter 2, only with shares.',
    ),
    formula: L('Изплащане = Стойност × Процент', 'Payment = Value × Rate'),
  },
  vat: {
    icon: 'receipt_long',
    title: L('ДДС: данъкът в цената', 'VAT: the tax inside the price'),
    body: L(
      'Данъкът върху добавената стойност се плаща от купувача, но се събира от магазина и отива при държавата. В цената на рафта той вече е вътре. При ставка 20% цената без ДДС е цената, разделена на 1,2, а ДДС е една шеста от крайната цена.',
      'Value added tax is paid by the buyer, but collected by the shop and handed to the state. The shelf price already includes it. At a 20% rate, the price before VAT is the price divided by 1.2, and the VAT is one sixth of the final price.',
    ),
    formula: L('ДДС = Цена ÷ 1,2 × 20% = Цена ÷ 6', 'VAT = Price ÷ 1.2 × 20% = Price ÷ 6'),
  },
  payslip: {
    icon: 'badge',
    title: L('Бруто и нето', 'Gross and net'),
    body: L(
      'Брутната заплата е договорената. Нетната е тази, която получаваш на ръка, след осигуровките (за пенсия, здраве и безработица) и данъка върху доходите. Работодателят плаща и свои осигуровки отгоре, затова служителят му струва повече от брутото.',
      'Gross pay is the agreed amount. Net pay is what you take home, after social insurance (pension, health, unemployment) and income tax. The employer also pays its own insurance on top, so an employee costs more than the gross.',
    ),
    formula: L('Нето = Бруто − Осигуровки − Данък', 'Net = Gross − Insurance − Tax'),
  },
  profitTax: {
    icon: 'account_balance',
    title: L('Данък върху печалбата', 'Tax on profit'),
    body: L(
      'Фирмите плащат данък не върху продажбите, а върху печалбата: приходите минус разходите. Затова всеки разход се записва с документ. Скриването на приходи е закононарушение и обикновено излиза по-скъпо от данъка.',
      'Companies pay tax not on sales but on profit: income minus expenses. That’s why every expense is recorded with a receipt. Hiding income is against the law and usually costs more than the tax.',
    ),
    formula: L('Данък = Печалба × Ставка', 'Tax = Profit × Rate'),
  },
  insurance: {
    icon: 'umbrella',
    title: L('Застраховка', 'Insurance'),
    body: L(
      'Застраховката заменя голяма загуба, която може и да не дойде, с малък сигурен разход. Застраховай това, чиято загуба не можеш да понесеш: дома, бизнеса, здравето. Самоучастието е частта от щетата, която плащаш сам. Колкото е по-голямо, толкова по-евтина е застраховката.',
      'Insurance swaps a big loss that may never come for a small certain cost. Insure what you couldn’t afford to lose: your home, your business, your health. The excess is the part of the damage you pay yourself. The bigger it is, the cheaper the insurance.',
    ),
    formula: L('Щета за теб = min(Щета, Самоучастие)', 'Your cost = min(Damage, Excess)'),
  },
}

export const LESSON_ORDER = Object.keys(LESSONS)
