// Game Book Hub: облачен прогрес.
// Когато книгата е отворена от хъба (game-book-hub.vercel.app) с вход, прогресът ѝ
// (всички ключове tefter:* в localStorage) се пази и в облака и се връща на всяко устройство.
// Без вход или при директно отваряне всичко работи както досега – само в браузъра.
// Този boot файл трябва да е ПЪРВИ в quasar.config.js, преди книгата да прочете прогреса си.
import { gbh } from '../gbh.js'

const GBH_API = 'https://cnuswftyjhnbghkxkqup.supabase.co/functions/v1/gbh-api'

export default async ({ router }) => {
  // рутерът (history режим) връща началния адрес след старта – махаме токена пак, за да не остане в адреса
  router?.isReady().then(() => {
    const q = { ...router.currentRoute.value.query }
    if ('gbh_api' in q || 'gbh_token' in q) {
      delete q.gbh_api
      delete q.gbh_token
      router.replace({ query: q })
    }
  })

  try {
    await gbh.init({ book: 'tefter', apiUrl: GBH_API })
    await gbh.syncStorage({ prefix: 'tefter:', exclude: ['tefter:locale', 'tefter:tools-window'] })
  } catch (e) {
    // мрежа/хъб недостъпни – книгата продължава локално
    console.warn('[gbh]', e)
  }
}
