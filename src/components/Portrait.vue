<script setup>
/** Stylised portraits of the characters (no photos, no real people). */
const props = defineProps({ who: { type: String, required: true }, size: { type: Number, default: 36 } })
const LOOK = {
  odile: { skin: '#e8c3a0', hair: '#8a8f99', bg: '#2d3a6b', style: 'bun', extra: 'glasses' },
  teo: { skin: '#c99872', hair: '#2b2118', bg: '#2f5a4a', style: 'curly', extra: 'cap' },
  quill: { skin: '#f0d2b4', hair: '#d9d4c7', bg: '#5a3b2e', style: 'bald', extra: 'monocle' },
  juno: { skin: '#a8754f', hair: '#1c1412', bg: '#5b2f55', style: 'long', extra: 'earrings' },
  nella: { skin: '#eccaa8', hair: '#6b3b22', bg: '#3b3f7a', style: 'bob', extra: 'none' },
  leon: { skin: '#e4bf9a', hair: '#3a2a1f', bg: '#2b2f45', style: 'curly', extra: 'binoculars' },
}
const l = LOOK[props.who] || LOOK.nella
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 48 48" class="portrait" aria-hidden="true">
    <circle cx="24" cy="24" r="24" :fill="l.bg" />
    <!-- hair behind -->
    <path v-if="l.style === 'long'" d="M11 22c0-10 6-15 13-15s13 5 13 15v18H11z" :fill="l.hair" />
    <path v-if="l.style === 'bob'" d="M12 24c0-10 5-15 12-15s12 5 12 15v8H12z" :fill="l.hair" />
    <!-- neck and shoulders -->
    <path d="M14 48c1-8 5-11 10-11s9 3 10 11z" :fill="l.bg" stroke="#e9e2cf" stroke-opacity=".35" />
    <rect x="21" y="30" width="6" height="7" rx="2" :fill="l.skin" />
    <!-- face -->
    <ellipse cx="24" cy="23" rx="9" ry="10.5" :fill="l.skin" />
    <!-- hair front -->
    <path v-if="l.style === 'bun'" d="M15 21c0-7 4-10 9-10s9 3 9 10c-3-3-6-4-9-4s-6 1-9 4z" :fill="l.hair" />
    <circle v-if="l.style === 'bun'" cx="24" cy="10" r="4" :fill="l.hair" />
    <path v-if="l.style === 'curly'" d="M15 20c-1-6 3-10 9-10s10 4 9 10c-2-2-3-3-5-3-1 2-3 2-4 0-1 2-3 2-4 0-2 0-3 1-5 3z" :fill="l.hair" />
    <path v-if="l.style === 'bald'" d="M15 22c0-2 1-3 2-3M33 22c0-2-1-3-2-3" :stroke="l.hair" stroke-width="3" stroke-linecap="round" fill="none" />
    <path v-if="l.style === 'long' || l.style === 'bob'" d="M15 21c1-7 5-10 9-10s8 3 9 10c-4-2-7-5-9-6-2 1-5 4-9 6z" :fill="l.hair" />
    <!-- eyes and smile -->
    <circle cx="20.5" cy="23" r="1.2" fill="#1b1b2a" />
    <circle cx="27.5" cy="23" r="1.2" fill="#1b1b2a" />
    <path d="M21 28c2 1.6 4 1.6 6 0" stroke="#1b1b2a" stroke-width="1.2" fill="none" stroke-linecap="round" />
    <!-- accessories -->
    <g v-if="l.extra === 'glasses'" stroke="#c9a24c" stroke-width="1.2" fill="none">
      <circle cx="20.5" cy="23" r="3" />
      <circle cx="27.5" cy="23" r="3" />
      <path d="M23.5 23h1" />
    </g>
    <path v-if="l.extra === 'cap'" d="M14 18c1-6 5-9 10-9s9 3 10 9zM32 18h6" stroke="#c9a24c" stroke-width="2" :fill="'#c9a24c'" stroke-linecap="round" />
    <g v-if="l.extra === 'monocle'" stroke="#c9a24c" stroke-width="1.2" fill="none">
      <circle cx="27.5" cy="23" r="3.2" />
      <path d="M30.5 25l2 8" />
    </g>
    <!-- Leon's old German binoculars, hanging on a strap -->
    <g v-if="l.extra === 'binoculars'">
      <path d="M16 36c3 4 13 4 16 0" stroke="#c9a24c" stroke-width="1" fill="none" />
      <rect x="18.5" y="38" width="5" height="6" rx="1.5" fill="#1b1b2a" stroke="#c9a24c" stroke-width="0.8" />
      <rect x="24.5" y="38" width="5" height="6" rx="1.5" fill="#1b1b2a" stroke="#c9a24c" stroke-width="0.8" />
    </g>
    <g v-if="l.extra === 'earrings'" fill="#c9a24c">
      <circle cx="15" cy="27" r="1.4" />
      <circle cx="33" cy="27" r="1.4" />
    </g>
  </svg>
</template>

<style scoped>
.portrait {
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0 0 2px rgba(201, 162, 76, 0.35);
}
</style>
