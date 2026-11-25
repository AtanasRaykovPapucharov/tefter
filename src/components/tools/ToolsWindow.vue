<script setup>
/**
 * Tools as a floating window: drag it by the title bar, resize it from the
 * corner (mouse, finger or pen), double-click the title to maximise.
 * It doesn't block the page, so the calculator can stay open while reading.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useLocalized } from 'src/composables/useLocalized'
import { toolsWindow as win, closeTools, moveBy, resizeBy, persist, keepInside } from 'src/composables/useToolsWindow'
import ToolsPanel from './ToolsPanel.vue'

const { t } = useLocalized()
const restore = ref(null)

/** Follow the pointer until it is released; `onMove(dx, dy)` gets each step. */
function track(e, onMove) {
  if (e.button != null && e.button !== 0) return
  e.preventDefault()
  let lx = e.clientX
  let ly = e.clientY
  const target = e.currentTarget
  target.setPointerCapture?.(e.pointerId)
  const move = (ev) => {
    onMove(ev.clientX - lx, ev.clientY - ly)
    lx = ev.clientX
    ly = ev.clientY
  }
  const up = () => {
    target.removeEventListener('pointermove', move)
    target.removeEventListener('pointerup', up)
    target.removeEventListener('pointercancel', up)
    persist()
  }
  target.addEventListener('pointermove', move)
  target.addEventListener('pointerup', up)
  target.addEventListener('pointercancel', up)
}
const startDrag = (e) => {
  if (e.target.closest('button')) return
  track(e, moveBy)
}
const startResize = (e) => track(e, resizeBy)

function toggleMax() {
  if (restore.value) {
    Object.assign(win, restore.value)
    restore.value = null
  } else {
    restore.value = { x: win.x, y: win.y, w: win.w, h: win.h }
    Object.assign(win, { x: 4, y: 4, w: window.innerWidth - 8, h: window.innerHeight - 8 })
  }
  keepInside()
  persist()
}

// keyboard: Escape closes; arrows move the window when the title bar has focus
function onKey(e) {
  if (win.open && e.key === 'Escape') closeTools()
}
function titleKeys(e) {
  const step = e.shiftKey ? 40 : 10
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  if (moves[e.key]) {
    e.preventDefault()
    moveBy(...moves[e.key])
    persist()
  }
}
const onResize = () => win.open && keepInside()
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <Transition name="pop">
    <section
      v-if="win.open"
      class="tw"
      role="dialog"
      aria-modal="false"
      :aria-label="t('tools.title')"
      :style="{ left: `${win.x}px`, top: `${win.y}px`, width: `${win.w}px`, height: `${win.h}px` }"
    >
      <header
        class="tw__bar"
        tabindex="0"
        :aria-label="t('tools.moveHint')"
        @pointerdown="startDrag"
        @dblclick="toggleMax"
        @keydown="titleKeys"
      >
        <q-icon name="drag_indicator" size="20px" class="tw__grip" />
        <q-icon name="construction" size="18px" class="tw__icon" />
        <span class="tw__title serif">{{ t('tools.title') }}</span>
        <q-btn flat round dense size="sm" :icon="restore ? 'close_fullscreen' : 'open_in_full'" color="secondary" :aria-label="t('tools.maximize')" @click="toggleMax" />
        <q-btn flat round dense size="sm" icon="close" color="secondary" :aria-label="t('nav.close')" @click="closeTools" />
      </header>
      <div class="tw__body">
        <ToolsPanel />
      </div>
      <div class="tw__resize" role="separator" :aria-label="t('tools.resizeHint')" @pointerdown="startResize">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M15 6L6 15M15 10l-5 5M15 14l-1 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.tw {
  position: fixed;
  z-index: 5000;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: var(--cover);
  border: 1px solid rgba(201, 162, 76, 0.35);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
  overflow: hidden;
}
.tw__bar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 46px;
  padding: 0 0.4rem 0 0.5rem;
  background: linear-gradient(180deg, #2a2f66, #22265a);
  border-bottom: 1px solid rgba(201, 162, 76, 0.25);
  cursor: grab;
  touch-action: none; /* the finger drags the window, not the page */
  user-select: none;
}
.tw__bar:active {
  cursor: grabbing;
}
.tw__bar:focus-visible {
  outline: 2px solid var(--brass);
  outline-offset: -2px;
}
.tw__grip {
  color: var(--paper-dim);
}
.tw__icon {
  color: var(--brass);
}
.tw__title {
  flex: 1;
  font-size: var(--step-1);
  font-weight: 500;
}
.tw__body {
  flex: 1;
  overflow: auto;
  overscroll-behavior: contain;
}
.tw__resize {
  position: absolute;
  right: 0;
  bottom: 0;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: var(--brass);
  cursor: nwse-resize;
  touch-action: none;
  background: linear-gradient(135deg, transparent 50%, rgba(20, 23, 49, 0.85) 50%);
  border-bottom-right-radius: 16px;
}
.tw__resize svg {
  width: 14px;
  height: 14px;
  margin: 8px 0 0 8px;
}
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}
</style>
