<script setup>
/**
 * A line vignette at the start of each chapter, drawn as if by grandpa's pen.
 * Objects and places, not faces: the reader keeps their own picture of Nella.
 */
import { ref } from 'vue'
import { useDrawOn } from 'src/composables/useDrawOn'

const props = defineProps({ id: { type: String, required: true } })
const svg = ref(null)
useDrawOn(svg, () => props.id)
const glow = 'rgba(232, 190, 100, 0.2)'
</script>

<template>
  <svg ref="svg" :key="id" class="art" viewBox="0 0 160 100" aria-hidden="true" fill="none" stroke="#c9a24c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <template v-if="id === 'ch0'">
      <!-- the prologue: a rooftop at night, binoculars, a candle in a far window, rain -->
      <path d="M30 14a10 10 0 1 0 10 14a8 8 0 1 1-10-14z" fill="#a9b9ec" stroke="none" />
      <rect x="98" y="26" width="48" height="66" stroke="#e9e2cf" />
      <rect x="110" y="40" width="22" height="20" :fill="glow" />
      <rect x="119" y="49" width="4" height="9" fill="#e9e2cf" stroke="none" />
      <path d="M121 41c-3 3-3 6 0 7 3-1 3-4 0-7z" fill="#c9a24c" stroke="none" />
      <path d="M104 70h10M126 70h12M104 80h10M126 80h12" stroke="#e9e2cf" />
      <path d="M88 10l-3 8M144 8l-3 8M96 22l-3 8M152 26l-3 8M90 40l-3 8M152 50l-3 8" stroke="#a9b9ec" stroke-width="1.2" />
      <path d="M6 96l40-20 30 20" stroke="#e9e2cf" />
      <circle cx="34" cy="60" r="12" />
      <circle cx="62" cy="60" r="12" />
      <path d="M46 56h4M28 48l4-6h8l4 6M56 48l4-6h8l4 6" />
    </template>

    <template v-else-if="id === 'ch1'">
      <!-- grandpa's ledger, open, with his pen and glasses -->
      <path d="M18 30q31-9 62 0v56q-31-9-62 0z" />
      <path d="M80 30q31-9 62 0v56q-31-9-62 0z" />
      <path d="M28 44h42M28 52h42M28 60h30M28 68h38" stroke="#e9e2cf" />
      <path d="M90 44h26M90 52h34M90 60h22" stroke="#e9e2cf" />
      <path d="M90 70h42M90 73h42" />
      <path d="M118 6l30 30-4 4-30-30z" />
      <path d="M144 40l6 6" stroke="#e9e2cf" />
      <circle cx="46" cy="93" r="5" stroke="#a9b9ec" />
      <circle cx="62" cy="93" r="5" stroke="#a9b9ec" />
      <path d="M51 92h6" stroke="#a9b9ec" />
    </template>

    <template v-else-if="id === 'ch2'">
      <!-- money that makes children: a jar of coins and stacks that grow -->
      <rect x="40" y="22" width="44" height="8" rx="2" />
      <path d="M44 30h36v6c6 4 8 10 8 18v26a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V54c0-8 2-14 8-18z" />
      <ellipse cx="62" cy="80" rx="16" ry="4" fill="#c9a24c" stroke="none" />
      <ellipse cx="62" cy="72" rx="16" ry="4" fill="#c9a24c" stroke="none" opacity="0.75" />
      <ellipse cx="62" cy="64" rx="16" ry="4" fill="#c9a24c" stroke="none" opacity="0.5" />
      <path d="M100 92h56" stroke="#e9e2cf" />
      <rect x="104" y="84" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <rect x="122" y="76" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <rect x="122" y="84" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <rect x="140" y="68" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <rect x="140" y="76" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <rect x="140" y="84" width="12" height="6" rx="2" fill="#c9a24c" stroke="none" />
      <path d="M102 64q22-2 42-34" stroke="#6cbf94" />
      <path d="M136 30h8v8" stroke="#6cbf94" />
    </template>

    <template v-else-if="id === 'ch3'">
      <!-- the invisible thief: a price tag that keeps changing -->
      <path d="M22 30h52l18 20-18 20H22z" />
      <circle cx="80" cy="50" r="3" />
      <path d="M32 42h26" stroke="#d8705f" />
      <path d="M30 38l30 8" stroke="#d8705f" />
      <path d="M32 58h34" stroke="#e9e2cf" />
      <path d="M83 50c10 0 14 10 24 10" stroke="#e9e2cf" stroke-dasharray="3 3" />
      <circle cx="128" cy="70" r="16" />
      <circle cx="128" cy="70" r="10" stroke="#e9e2cf" />
      <path d="M140 22v24M132 30l8-8 8 8" stroke="#d8705f" />
    </template>

    <template v-else-if="id === 'ch4'">
      <!-- the first deal: candles on a screen, and the stop under them -->
      <rect x="22" y="12" width="116" height="74" rx="6" stroke="#e9e2cf" />
      <path d="M70 92h20" stroke="#e9e2cf" />
      <path d="M42 28v40M60 22v40M78 34v36M96 26v34M114 18v30" stroke="#e9e2cf" stroke-width="1.2" />
      <rect x="38" y="36" width="8" height="22" fill="#6cbf94" stroke="none" />
      <rect x="56" y="30" width="8" height="20" fill="#d8705f" stroke="none" />
      <rect x="74" y="42" width="8" height="18" fill="#d8705f" stroke="none" />
      <rect x="92" y="32" width="8" height="20" fill="#6cbf94" stroke="none" />
      <rect x="110" y="22" width="8" height="18" fill="#6cbf94" stroke="none" />
      <path d="M30 74h100" stroke="#d8705f" stroke-dasharray="4 4" />
    </template>

    <template v-else-if="id === 'ch5'">
      <!-- the basket with the eggs, and one egg that wasn't in it -->
      <path d="M44 48c6-34 66-34 72 0" />
      <path d="M28 48h104l-12 40H40z" />
      <path d="M34 60h92M38 72h84" stroke="#e9e2cf" stroke-width="1.2" />
      <ellipse cx="58" cy="42" rx="7" ry="9" fill="#e9e2cf" stroke="none" />
      <ellipse cx="74" cy="38" rx="7" ry="9" fill="#e9e2cf" stroke="none" />
      <ellipse cx="90" cy="40" rx="7" ry="9" fill="#e9e2cf" stroke="none" />
      <ellipse cx="105" cy="44" rx="7" ry="9" fill="#e9e2cf" stroke="none" />
      <ellipse cx="146" cy="84" rx="7" ry="9" stroke="#e9e2cf" />
      <path d="M140 82l4 3 3-4 4 3" stroke="#d8705f" />
    </template>

    <template v-else-if="id === 'ch5t'">
      <!-- the trader's journal: every trade written down, the stop drawn first -->
      <rect x="18" y="16" width="58" height="76" rx="3" />
      <path d="M26 16v76" stroke="#e9e2cf" />
      <path d="M34 30h34M34 40h34M34 50h34M34 60h22M34 70h28" stroke="#e9e2cf" />
      <path d="M92 88h58M92 88V20" stroke="#e9e2cf" />
      <path d="M96 74l12-10 10 6 12-18 16-14" stroke="#6cbf94" />
      <path d="M92 70h58" stroke="#d8705f" stroke-dasharray="4 4" />
    </template>

    <template v-else-if="id === 'ch5e'">
      <!-- the café corner: a cup, steam and beans -->
      <path d="M48 44h52v16a22 22 0 0 1-22 22h-8a22 22 0 0 1-22-22z" />
      <path d="M100 48h6a9 9 0 0 1 0 18h-6" />
      <path d="M34 88q40 8 80 0" stroke="#e9e2cf" />
      <path d="M62 36c-4-6 4-10 0-16M74 36c-4-6 4-10 0-16M86 36c-4-6 4-10 0-16" stroke="#e9e2cf" />
      <ellipse cx="132" cy="86" rx="5" ry="7" transform="rotate(-30 132 86)" fill="#c9a24c" stroke="none" />
      <ellipse cx="145" cy="80" rx="5" ry="7" transform="rotate(20 145 80)" fill="#c9a24c" stroke="none" />
      <path d="M130 82l4 7M143 76l3 8" stroke="#141731" stroke-width="1.2" />
    </template>

    <template v-else-if="id === 'ch6'">
      <!-- the Golden Circle: people around a coin, and the hook above it -->
      <circle cx="70" cy="54" r="11" fill="#c9a24c" stroke="none" />
      <circle cx="70" cy="54" r="30" stroke="#e9e2cf" stroke-dasharray="3 4" />
      <circle cx="100" cy="54" r="5" />
      <circle cx="91" cy="75" r="5" />
      <circle cx="70" cy="84" r="5" />
      <circle cx="49" cy="75" r="5" />
      <circle cx="40" cy="54" r="5" />
      <circle cx="49" cy="33" r="5" />
      <circle cx="70" cy="24" r="5" />
      <circle cx="91" cy="33" r="5" />
      <path d="M132 4v52a11 11 0 0 1-22 0l7-7" stroke="#d8705f" />
    </template>

    <template v-else-if="id === 'ch7'">
      <!-- the year's report: the figures, the calculator, the lamp -->
      <rect x="22" y="14" width="62" height="78" rx="3" stroke="#e9e2cf" />
      <path d="M32 26h40" />
      <path d="M32 86h44" stroke="#e9e2cf" />
      <rect x="34" y="64" width="9" height="18" fill="#6cbf94" stroke="none" />
      <rect x="48" y="54" width="9" height="28" fill="#6cbf94" stroke="none" />
      <rect x="62" y="40" width="9" height="42" fill="#c9a24c" stroke="none" />
      <rect x="98" y="34" width="42" height="58" rx="4" />
      <rect x="104" y="40" width="30" height="10" stroke="#e9e2cf" />
      <circle cx="110" cy="62" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="119" cy="62" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="128" cy="62" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="110" cy="72" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="119" cy="72" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="128" cy="72" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="110" cy="82" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="119" cy="82" r="2.5" fill="#e9e2cf" stroke="none" />
      <circle cx="128" cy="82" r="2.5" fill="#c9a24c" stroke="none" />
      <path d="M140 6v10M132 24l8-8 8 8z" />
    </template>

    <template v-else>
      <rect x="48" y="14" width="64" height="72" rx="3" />
      <path d="M58 28h44M58 38h44M58 48h44" stroke="#e9e2cf" />
    </template>
  </svg>
</template>

<style scoped>
.art {
  display: block;
  width: 160px;
  height: 100px;
  margin-bottom: 0.5rem;
}
</style>
