<script setup>
/**
 * Small margin pictures for a few key moments: the storm (with and without
 * insurance), the phishing letter, the first trade, the pyramid falling.
 * Same pen and colours as the chapter vignettes.
 */
import { ref } from 'vue'
import { useDrawOn } from 'src/composables/useDrawOn'

const props = defineProps({ id: { type: String, required: true } })
const svg = ref(null)
useDrawOn(svg, () => props.id)
</script>

<template>
  <svg ref="svg" :key="id" class="spot" viewBox="0 0 160 90" aria-hidden="true" fill="none" stroke="#c9a24c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <template v-if="id === 'storm' || id === 'stormInsured'">
      <path d="M30 40a12 12 0 0 1 22-8 15 15 0 0 1 28 4 11 11 0 0 1 2 22H34a9 9 0 0 1-4-18z" stroke="#e9e2cf" />
      <path d="M58 58l-8 13h7l-5 13 14-18h-7l5-8z" fill="#c9a24c" stroke="none" />
      <circle cx="38" cy="68" r="2" fill="#a9b9ec" stroke="none" />
      <circle cx="74" cy="72" r="2" fill="#a9b9ec" stroke="none" />
      <circle cx="44" cy="82" r="2" fill="#a9b9ec" stroke="none" />
      <circle cx="96" cy="20" r="2" fill="#a9b9ec" stroke="none" />
      <template v-if="id === 'storm'">
        <rect x="108" y="44" width="40" height="40" />
        <path d="M108 64h40M128 44v40" stroke="#e9e2cf" stroke-width="1" />
        <path d="M114 46l10 10-6 6 10 10-4 10" stroke="#d8705f" />
      </template>
      <template v-else>
        <path d="M104 46a24 24 0 0 1 48 0q-6-5-12 0-6-5-12 0-6-5-12 0-6-5-12 0z" />
        <path d="M128 22v-4" />
        <rect x="112" y="56" width="32" height="28" />
        <path d="M112 70h32M128 56v28" stroke="#e9e2cf" stroke-width="1" />
      </template>
    </template>

    <template v-else-if="id === 'phishing'">
      <rect x="28" y="30" width="66" height="46" rx="2" stroke="#e9e2cf" />
      <path d="M28 32l33 24 33-24" stroke="#e9e2cf" />
      <path d="M112 2v36a11 11 0 0 1-22 0l7-7" stroke="#d8705f" />
      <path d="M128 40v18M128 66v1" stroke="#d8705f" stroke-width="3" />
    </template>

    <template v-else-if="id === 'trade'">
      <rect x="20" y="10" width="54" height="72" rx="3" stroke="#e9e2cf" />
      <path d="M30 24h34M30 34h24M30 44h30M30 54h20" stroke="#e9e2cf" stroke-width="1.2" />
      <path d="M47 76V62M41 68l6-6 6 6" stroke="#6cbf94" />
      <path d="M96 30v34M112 22v34M128 32v30M144 16v30" stroke="#e9e2cf" stroke-width="1.1" />
      <rect x="93" y="38" width="6" height="16" fill="#d8705f" stroke="none" />
      <rect x="109" y="30" width="6" height="16" fill="#6cbf94" stroke="none" />
      <rect x="125" y="36" width="6" height="14" fill="#6cbf94" stroke="none" />
      <rect x="141" y="22" width="6" height="16" fill="#6cbf94" stroke="none" />
      <path d="M88 46h64" />
      <path d="M88 70h64" stroke="#d8705f" stroke-dasharray="4 4" />
    </template>

    <template v-else-if="id === 'collapse'">
      <path d="M20 86h120" stroke="#e9e2cf" />
      <rect x="30" y="72" width="22" height="13" />
      <rect x="108" y="72" width="22" height="13" />
      <rect x="56" y="72" width="22" height="13" stroke="#d8705f" stroke-dasharray="3 3" />
      <rect x="82" y="72" width="22" height="13" stroke="#d8705f" stroke-dasharray="3 3" />
      <rect x="42" y="56" width="22" height="13" transform="rotate(-8 53 62)" />
      <rect x="70" y="58" width="22" height="13" transform="rotate(12 81 64)" />
      <rect x="96" y="56" width="22" height="13" transform="rotate(6 107 62)" />
      <rect x="54" y="38" width="22" height="13" transform="rotate(-16 65 44)" />
      <rect x="86" y="40" width="22" height="13" transform="rotate(20 97 46)" />
      <rect x="70" y="14" width="22" height="13" transform="rotate(-28 81 20)" />
      <circle cx="122" cy="30" r="4" fill="#c9a24c" stroke="none" />
      <circle cx="136" cy="48" r="4" fill="#c9a24c" stroke="none" />
      <circle cx="40" cy="36" r="4" fill="#c9a24c" stroke="none" />
    </template>
  </svg>
</template>

<style scoped>
.spot {
  display: block;
  width: 140px;
  height: auto;
  margin: 0 0 0.6rem;
}
</style>
