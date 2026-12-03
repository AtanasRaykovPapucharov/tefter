<script setup>
/**
 * Two small buttons at the top of every page: the reading settings (Aa) and
 * "read aloud", which uses the browser's own voice for the page's language.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useGameStore } from 'src/stores/game'
import { useLocalized } from 'src/composables/useLocalized'
import { reading, SIZES, resetReading, isDefault } from 'src/composables/useReading'

const game = useGameStore()
const { t, locale } = useLocalized()

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
const speaking = ref(false)

function voiceFor(lang) {
  const voices = window.speechSynthesis.getVoices()
  return voices.find((v) => v.lang === lang) || voices.find((v) => v.lang?.startsWith(lang.slice(0, 2)))
}
function stop() {
  if (!canSpeak) return
  window.speechSynthesis.cancel()
  speaking.value = false
}
function speak() {
  if (speaking.value) return stop()
  const text = document.getElementById('page-text')?.innerText?.trim()
  if (!text) return
  const lang = locale.value || 'bg-BG'
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  const v = voiceFor(lang)
  if (v) u.voice = v
  u.rate = 0.95
  u.onend = u.onerror = () => (speaking.value = false)
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
  speaking.value = true
}
// a new page, a month's end or another language: the voice stops
watch(() => [game.passageId, game.pendingMonth?.step, locale.value], stop)
onBeforeUnmount(stop)

const sizeIndex = computed(() => SIZES.indexOf(reading.size))
const smaller = () => sizeIndex.value > 0 && (reading.size = SIZES[sizeIndex.value - 1])
const bigger = () => sizeIndex.value < SIZES.length - 1 && (reading.size = SIZES[sizeIndex.value + 1])
const TOGGLES = ['airy', 'sans', 'contrast', 'still']
</script>

<template>
  <div class="pc">
    <button v-if="canSpeak" type="button" class="pc__btn" :class="{ 'pc__btn--on': speaking }" :aria-pressed="speaking" :aria-label="speaking ? t('reading.stop') : t('reading.listen')" :title="speaking ? t('reading.stop') : t('reading.listen')" @click="speak">
      <q-icon :name="speaking ? 'stop_circle' : 'volume_up'" size="20px" />
    </button>
    <button type="button" class="pc__btn pc__aa" :aria-label="t('reading.title')" :title="t('reading.title')">
      <span aria-hidden="true">Aa</span>
      <q-menu anchor="bottom right" self="top right" :offset="[0, 6]" class="pc__menu" dark>
        <div class="pc__panel">
          <p class="pc__head">{{ t('reading.title') }}</p>
          <div class="pc__size">
            <span>{{ t('reading.size') }}</span>
            <q-btn flat round dense icon="text_decrease" :disable="sizeIndex === 0" :aria-label="t('reading.smaller')" @click="smaller" />
            <span class="tabular pc__pct">{{ reading.size }}%</span>
            <q-btn flat round dense icon="text_increase" :disable="sizeIndex === SIZES.length - 1" :aria-label="t('reading.bigger')" @click="bigger" />
          </div>
          <q-toggle v-for="k in TOGGLES" :key="k" v-model="reading[k]" :label="t(`reading.${k}`)" color="primary" dense class="pc__toggle" />
          <q-btn v-if="!isDefault()" flat no-caps dense color="secondary" icon="restart_alt" :label="t('reading.reset')" class="pc__reset" @click="resetReading" />
        </div>
      </q-menu>
    </button>
  </div>
</template>

<style scoped>
.pc {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  gap: 0.35rem;
}
.pc__btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  color: var(--paper-dim);
  cursor: pointer;
  transition: background 0.15s var(--ease), color 0.15s var(--ease);
}
.pc__btn:hover,
.pc__btn:focus-visible {
  background: var(--surface-2);
  color: var(--paper);
}
.pc__btn--on {
  color: var(--brass);
}
.pc__aa {
  font: 700 0.95rem var(--serif);
}
.pc__panel {
  width: min(86vw, 18rem);
  padding: 0.9rem 1rem 0.8rem;
  display: grid;
  gap: 0.55rem;
}
.pc__head {
  margin: 0;
  font-family: var(--serif);
  font-size: var(--step-0);
  color: var(--brass);
}
.pc__size {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.pc__size > span:first-child {
  flex: 1;
}
.pc__pct {
  min-width: 3.2em;
  text-align: center;
}
.pc__toggle {
  min-height: 36px;
}
.pc__reset {
  justify-self: start;
}
</style>
