/**
 * Stamps in the ledger: good money habits, earned at the end of a game and
 * kept across games.
 */
import { L } from './helpers.js'

export const STAMPS = [
  { id: 'envelope', icon: 'savings', title: L('Пазител на плика', 'Keeper of the envelope'), desc: L('Създай авариен фонд в първата глава.', 'Start an emergency fund in the first chapter.'), test: (s) => s.flags.emergencyFund },
  { id: 'noDebt', icon: 'money_off', title: L('Без дългове', 'Debt-free'), desc: L('Стигни до края, без да вземеш назаем.', 'Reach the end without borrowing.'), test: (s) => !s.flags.tookDebt },
  { id: 'incorruptible', icon: 'shield', title: L('Неподкупна', 'Incorruptible'), desc: L('Не влизай нито в МЕГАМУН, нито в „Златен кръг“.', 'Stay out of both MEGAMOON and Golden Circle.'), test: (s) => !s.flags.fomo && !s.flags.goldenCircle },
  { id: 'reporter', icon: 'campaign', title: L('Сигнал', 'Whistle-blower'), desc: L('Подай сигнал за измамата.', 'Report the scam.'), test: (s) => s.flags.reported },
  { id: 'boring', icon: 'stacked_line_chart', title: L('Скучното е добре', 'Boring is good'), desc: L('Купи евтин индексен фонд и не го продавай при спада.', 'Buy a cheap index fund and don’t sell in the dip.'), test: (s) => s.flags.heldDip && s.flags.cheapFund },
  { id: 'planner', icon: 'fact_check', title: L('По плана', 'By the plan'), desc: L('Следвай плана в първата сделка.', 'Follow the plan in the first trade.'), test: (s) => s.flags.followedPlan },
  { id: 'stopper', icon: 'do_not_disturb_on', title: L('Стопът е свещен', 'The stop is sacred'), desc: L('Спази стоп-лоса, когато ти се иска да го преместиш.', 'Respect the stop-loss when you want to move it.'), test: (s) => s.flags.respectedStop },
  { id: 'builder', icon: 'coffee', title: L('Предприемач', 'Entrepreneur'), desc: L('Отвори кафенето.', 'Open the café.'), test: (s) => s.flags.cafe },
  { id: 'phishSafe', icon: 'verified_user', title: L('Не кълвам', 'Not taking the bait'), desc: L('Разпознай фишинг съобщението.', 'Spot the phishing message.'), test: (s) => s.flags.phishSafe },
  { id: 'heirloom', icon: 'menu_book', title: L('Наследството', 'The heirloom'), desc: L('Запази първото издание до края.', 'Keep the first edition to the end.'), test: (s) => s.flags.keptBook },
  { id: 'friend', icon: 'handshake', title: L('Приятел в беда', 'A friend in need'), desc: L('Спечели доверието на Тео.', 'Earn Teo’s trust.'), test: (s) => (s.trust?.teo || 0) >= 3 },
  // (the old version also asked for every lesson, which is impossible in one game: each path has its own)
  { id: 'scholar', icon: 'school', title: L('Отличничка', 'Top of the class'), desc: L('Реши всички задачи от първия опит в една игра.', 'Solve every task on the first try in one game.'), test: (s) => { const t = Object.values(s.tasks); return t.length >= 12 && t.every((x) => x.solved && x.attempts === 1) } },
]

export const earnedStamps = (state) => STAMPS.filter((st) => st.test(state)).map((st) => st.id)
