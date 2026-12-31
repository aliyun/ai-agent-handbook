// The gallery is inside #stage, which is also the game's fullscreen element.
// Keep media URLs off the DOM until an explicit click, including the poster.
const stage = document.getElementById('stage')
const hub = document.getElementById('hub')
const mp4 = new URL('./launch.mp4', import.meta.url).href
const poster = new URL('./cover.jpg', import.meta.url).href
const open = document.createElement('button')
open.id = 'trailer-launch'
open.type = 'button'
open.setAttribute('aria-haspopup', 'dialog')
open.setAttribute('aria-controls', 'trailer-dialog')
open.innerHTML = `<svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5"/><path d="M13 10.5 22 16l-9 5.5Z" fill="currentColor" stroke="none"/></svg><span></span><small>00:42</small>`
hub.append(open)
const dialog = document.createElement('dialog')
dialog.id = 'trailer-dialog'
dialog.setAttribute('aria-labelledby', 'trailer-label')
dialog.innerHTML = `
  <div class="trailer-top">
    <strong id="trailer-label"></strong>
    <button autofocus type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
  </div>
  <video controls playsinline preload="none"></video>
  <div class="trailer-error" role="status" hidden><a target="_blank" rel="noopener"></a></div>`
stage.append(dialog)
const video = dialog.querySelector('video')
const close = dialog.querySelector('button')
const warning = dialog.querySelector('.trailer-error')
const link = warning.querySelector('a')
link.href = mp4
function syncLabels() {
  const en = document.documentElement.lang.startsWith('en')
  open.querySelector('span').textContent = en ? 'Watch trailer' : '观看预告'
  const title = en ? 'Agent Evolution Adventure · Launch trailer' : '智能体进化探险游戏 · 发布预告'
  dialog.querySelector('strong').textContent = title
  video.setAttribute('aria-label', title)
  close.setAttribute('aria-label', en ? 'Close trailer' : '关闭预告')
  link.textContent = en ? 'Playback unavailable. Open the MP4 directly.' : '无法播放，点击直接打开 MP4 文件'
}
syncLabels()
new MutationObserver(syncLabels).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']})
open.addEventListener('click', () => {
  if (dialog.open || stage.dataset.view !== 'home') return
  warning.hidden = true
  video.muted = document.getElementById('audio')?.getAttribute('aria-pressed') === 'false'
  video.poster = poster
  video.src = mp4
  dialog.showModal()
  // Native controls are still available if the OS blocks scripted playback.
  video.play().catch(() => { if (dialog.open && video.error) warning.hidden = false })
})
video.addEventListener('error', () => {
  if (dialog.open && video.hasAttribute('src')) warning.hidden = false
})
dialog.addEventListener('keydown', event => event.stopPropagation())
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
close.addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => {
  video.pause()
  video.removeAttribute('src')
  video.removeAttribute('poster')
  video.load()
  open.focus({preventScroll: true})
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && dialog.open) video.pause()
})
