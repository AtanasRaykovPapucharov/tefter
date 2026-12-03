<script setup>
/**
 * The picture of each ending: the same shop front, each time in a different
 * light. Also drawn onto the share card (it is serialised from the page).
 */
import { ref } from 'vue'
import { useDrawOn } from 'src/composables/useDrawOn'

const props = defineProps({ id: { type: String, required: true } })
const svg = ref(null)
useDrawOn(svg, () => props.id)
const glow = 'rgba(232, 190, 100, 0.22)'
const dim = 'rgba(169, 185, 236, 0.08)'
</script>

<template>
  <svg ref="svg" :key="id" class="ending-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" aria-hidden="true" fill="none" stroke="#c9a24c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <!-- the shop front, the same in every ending except "survive", which is inside -->
    <template v-if="id !== 'survive'">
      <path d="M10 138h220" stroke="#e9e2cf" />
      <path d="M50 138V50l70-28 70 28v88" />
      <rect x="92" y="50" width="56" height="16" rx="2" />
      <rect x="62" y="78" width="62" height="46" :fill="id === 'close' ? dim : glow" />
      <rect x="138" y="82" width="34" height="56" />
      <circle cx="165" cy="112" r="1.8" fill="#c9a24c" stroke="none" />
    </template>
    <!-- the owl on the sign, or Mr. Quill's feather -->
    <template v-if="id !== 'survive' && id !== 'sold'">
      <circle cx="114" cy="58" r="3.5" />
      <circle cx="126" cy="58" r="3.5" />
      <path d="M110 53l2 2M130 53l-2 2M119 62l1 2 1-2" />
    </template>

    <template v-if="id === 'owner'">
      <!-- hers now: a lit window full of books and the key in front -->
      <rect x="68" y="98" width="5" height="22" fill="#a9b9ec" stroke="none" />
      <rect x="75" y="94" width="5" height="26" fill="#c9a24c" stroke="none" />
      <rect x="82" y="100" width="5" height="20" fill="#e9e2cf" stroke="none" />
      <rect x="99" y="96" width="5" height="24" fill="#6cbf94" stroke="none" />
      <rect x="106" y="100" width="5" height="20" fill="#c9a24c" stroke="none" />
      <path d="M66 120h54" stroke="#e9e2cf" />
      <circle cx="28" cy="98" r="9" />
      <circle cx="28" cy="98" r="3" />
      <path d="M28 107v26M28 126h6M28 132h5" />
      <path d="M34 26l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM206 34l1.5 3 3 1-3 1.5-1.5 3-1.5-3-3-1.5 3-1z" fill="#c9a24c" stroke="none" />
    </template>

    <template v-else-if="id === 'cafe'">
      <!-- books and coffee: an awning, a cup in the window, a table outside -->
      <path d="M58 82l6-12h58l6 12" />
      <path d="M58 82q7.75 6 15.5 0q7.75 6 15.5 0q7.75 6 15.5 0q7.75 6 15.5 0" />
      <path d="M80 102h22v8a10 10 0 0 1-10 10h-2a10 10 0 0 1-10-10z" />
      <path d="M102 105h3a5 5 0 0 1 0 9h-2" />
      <path d="M86 96c-2-3 2-5 0-8M94 96c-2-3 2-5 0-8" stroke="#e9e2cf" />
      <path d="M190 116h34M207 116v22M199 138h16" stroke="#e9e2cf" />
      <path d="M201 106h12v4a6 6 0 0 1-6 6 6 6 0 0 1-6-6z" />
      <path d="M205 100c-1-2 1-3 0-5" stroke="#e9e2cf" />
    </template>

    <template v-else-if="id === 'thrive'">
      <!-- the shop thrives: lights over the door, books in the window, a plant that grew -->
      <path d="M50 50q70 24 140 0" stroke="#e9e2cf" stroke-width="1" />
      <circle cx="66" cy="55" r="2.5" fill="#c9a24c" stroke="none" />
      <circle cx="84" cy="59" r="2.5" fill="#a9b9ec" stroke="none" />
      <circle cx="102" cy="62" r="2.5" fill="#c9a24c" stroke="none" />
      <circle cx="138" cy="62" r="2.5" fill="#6cbf94" stroke="none" />
      <circle cx="156" cy="59" r="2.5" fill="#c9a24c" stroke="none" />
      <circle cx="174" cy="55" r="2.5" fill="#a9b9ec" stroke="none" />
      <path d="M70 120h46M74 120v-16h8v16M84 120v-22h6v22M92 120v-12h10v12M104 120v-18h7v18" stroke="#e9e2cf" />
      <path d="M190 138l3-16h14l3 16z" />
      <path d="M200 122c0-12-8-16-12-22 8 2 12 8 12 14 0-10 6-16 12-18-2 8-8 12-12 20" stroke="#6cbf94" />
    </template>

    <template v-else-if="id === 'survive'">
      <!-- on a thread: one lamp, the ledger, three coins -->
      <path d="M120 2v40" stroke="#e9e2cf" stroke-width="0.8" />
      <path d="M104 58l8-16h16l8 16z" />
      <path d="M104 58L72 128h96l-32-70z" :fill="glow" stroke="none" />
      <path d="M30 136h180" stroke="#e9e2cf" />
      <path d="M78 128q21-6 42 0v-26q-21-6-42 0zM120 128q21-6 42 0v-26q-21-6-42 0z" />
      <path d="M86 110h26M86 118h20M128 110h26M128 118h14" stroke="#e9e2cf" />
      <ellipse cx="184" cy="131" rx="9" ry="3" fill="#c9a24c" stroke="none" />
      <ellipse cx="184" cy="126" rx="9" ry="3" fill="#c9a24c" stroke="none" opacity="0.7" />
      <ellipse cx="196" cy="131" rx="9" ry="3" fill="#c9a24c" stroke="none" opacity="0.5" />
      <path d="M40 30a12 12 0 1 0 12 16a10 10 0 1 1-12-16z" fill="#a9b9ec" stroke="none" />
    </template>

    <template v-else-if="id === 'sold'">
      <!-- Mr. Quill's sign now; a box of books, and Pence on top of it -->
      <path d="M108 62c10-12 22-10 26-12-6 8-16 12-26 12zM108 62l-2 2" />
      <g transform="translate(-14 0)">
        <rect x="18" y="110" width="40" height="28" />
        <rect x="22" y="100" width="6" height="10" fill="#a9b9ec" stroke="none" />
        <rect x="48" y="102" width="6" height="8" fill="#6cbf94" stroke="none" />
        <path d="M30 110c0-14 3-20 8-20s8 6 8 20" stroke="#e9e2cf" />
        <path d="M32 92l1-7 4 5 4-5 1 7" stroke="#e9e2cf" />
        <path d="M46 106c9 0 9-12 3-12" stroke="#e9e2cf" />
      </g>
    </template>

    <template v-else-if="id === 'close'">
      <!-- closed: boards on the window, a sign on the door, autumn leaves -->
      <path d="M58 86l70 30M58 116l70-30" stroke="#e9e2cf" />
      <path d="M148 88l7-6 7 6" stroke="#e9e2cf" />
      <rect x="144" y="88" width="22" height="12" rx="1" transform="rotate(-6 155 94)" />
      <path d="M200 70q4 4 0 8-4-4 0-8zM30 96q4 4 0 8-4-4 0-8zM214 118q4 4 0 8-4-4 0-8z" fill="#d8705f" stroke="none" />
      <path d="M40 30a12 12 0 1 0 12 16a10 10 0 1 1-12-16z" fill="#a9b9ec" stroke="none" />
    </template>
  </svg>
</template>

<style scoped>
.ending-art {
  display: block;
  width: min(100%, 360px);
  height: auto;
  margin: 0 auto 0.75rem;
}
</style>
