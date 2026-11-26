import { ref } from 'vue'
import { MARKETS, emptyWallet } from 'src/finance/trader'

/**
 * The two practice accounts, shared by the Trader and the Wallet:
 *   crypto — an exchange account in euros (fiat), USDC (stablecoin) and coins
 *   stocks — a brokerage account in dollars
 */
const KEYS = { crypto: 'tefter:trader', stocks: 'tefter:trader:stocks' }
const STOCK_IDS = MARKETS.stocks.map((s) => s.id)

function load(m) {
  try {
    const w = JSON.parse(localStorage.getItem(KEYS[m]))
    if (!w) return emptyWallet(m)
    if (m === 'crypto') {
      if (w.eur == null) w.eur = 0 // older saves had no euro balance
      // older saves kept shares in the crypto account: give that money back
      for (const id of STOCK_IDS) {
        if (w.positions[id]) {
          w.usdc += w.positions[id].units * w.positions[id].avg
          delete w.positions[id]
        }
      }
    }
    return w
  } catch {
    return emptyWallet(m)
  }
}

export const wallets = { crypto: ref(load('crypto')), stocks: ref(load('stocks')) }
export const saveAccount = (m) => localStorage.setItem(KEYS[m], JSON.stringify(wallets[m].value))
export function resetAccount(m) {
  wallets[m].value = emptyWallet(m)
  saveAccount(m)
}
