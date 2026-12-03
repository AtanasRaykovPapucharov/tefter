// Offline and "add to home screen": the service worker lives in public/sw.js.
// Only in a real build, so development always shows fresh code.
export default () => {
  if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  const register = () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL || '/'}sw.js`).catch(() => {})
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
