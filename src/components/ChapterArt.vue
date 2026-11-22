<script setup>
/** Small line vignettes for each chapter, in the style of the cover. */
defineProps({ id: { type: String, required: true } })
</script>

<template>
  <svg class="art" viewBox="0 0 120 80" aria-hidden="true" fill="none" stroke="#c9a24c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <template v-if="id === 'ch0'">
      <!-- a candle in the rain, seen through binoculars -->
      <circle cx="42" cy="40" r="20" />
      <circle cx="78" cy="40" r="20" />
      <path d="M62 36h-4" />
      <rect x="39" y="38" width="6" height="14" rx="1" fill="#e9e2cf" stroke="none" />
      <path d="M42 30c-3 3-3 6 0 7 3-1 3-4 0-7z" fill="#c9a24c" stroke="none" />
      <path d="M72 30l-3 8M80 28l-3 8M86 34l-3 8M76 44l-3 8" stroke="#8fb3e8" stroke-width="1.5" />
    </template>
    <template v-else-if="id === 'ch1'">
      <rect x="34" y="12" width="44" height="56" rx="3" />
      <path d="M42 26h28M42 34h28M42 42h18" stroke="#e9e2cf" />
      <rect x="76" y="34" width="10" height="12" rx="2" fill="#c9a24c" />
    </template>
    <template v-else-if="id === 'ch2'">
      <rect x="22" y="22" width="56" height="38" rx="3" />
      <path d="M22 24l28 20 28-20" />
      <circle cx="90" cy="50" r="10" fill="#c9a24c" stroke="none" />
      <circle cx="98" cy="36" r="6" />
      <circle cx="102" cy="24" r="3.5" />
    </template>
    <template v-else-if="id === 'ch3'">
      <path d="M20 62h80" stroke="#e9e2cf" />
      <path d="M28 56l16-10 14 6 16-16 18-10" />
      <path d="M86 26h6v6" />
      <circle cx="40" cy="22" r="8" stroke="#d8705f" />
      <path d="M35 22h10" stroke="#d8705f" />
    </template>
    <template v-else-if="id === 'ch4'">
      <path d="M20 64h80" stroke="#e9e2cf" />
      <path d="M34 30v24M58 22v30M82 34v20" stroke="#e9e2cf" />
      <rect x="30" y="34" width="8" height="14" fill="#6cbf94" stroke="none" />
      <rect x="54" y="28" width="8" height="18" fill="#d8705f" stroke="none" />
      <rect x="78" y="38" width="8" height="10" fill="#6cbf94" stroke="none" />
      <path d="M20 54h80" stroke="#d8705f" stroke-dasharray="4 4" />
    </template>
    <template v-else-if="id === 'ch5'">
      <path d="M28 40h64l-8 26H36z" />
      <path d="M40 40c4-14 36-14 40 0" />
      <ellipse cx="48" cy="36" rx="6" ry="8" fill="#e9e2cf" stroke="none" />
      <ellipse cx="60" cy="33" rx="6" ry="8" fill="#e9e2cf" stroke="none" />
      <ellipse cx="72" cy="36" rx="6" ry="8" fill="#e9e2cf" stroke="none" />
    </template>
    <template v-else-if="id === 'ch5t'">
      <rect x="30" y="14" width="40" height="52" rx="3" />
      <path d="M38 26h24M38 34h24M38 42h24M38 50h14" stroke="#e9e2cf" />
      <path d="M78 58l10-14 8 6 10-18" stroke="#6cbf94" />
    </template>
    <template v-else-if="id === 'ch5e'">
      <path d="M40 36h36v14a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z" />
      <path d="M76 40h6a6 6 0 0 1 0 12h-6" />
      <path d="M50 28c0-6 6-6 6-12M62 28c0-6 6-6 6-12" stroke="#e9e2cf" />
      <path d="M30 70h60" stroke="#e9e2cf" />
    </template>
    <template v-else-if="id === 'ch6'">
      <circle cx="60" cy="40" r="22" />
      <circle cx="60" cy="40" r="14" stroke-dasharray="4 4" />
      <path d="M60 18v-6M60 68v-6M38 40h-6M88 40h-6" />
      <path d="M86 18l14-8" stroke="#d8705f" />
      <path d="M92 6l8 4-4 8" stroke="#d8705f" />
    </template>
    <template v-else>
      <rect x="28" y="14" width="64" height="52" rx="3" />
      <path d="M36 26h48M36 34h48M36 42h48" stroke="#e9e2cf" />
      <path d="M60 54h22" />
      <path d="M60 58h22" />
    </template>
  </svg>
</template>

<style scoped>
.art {
  display: block;
  width: 120px;
  height: 80px;
  margin-bottom: 0.5rem;
  opacity: 0.9;
}
</style>
