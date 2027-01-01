/**
 * Discourages casual copying: no right-click menu, copying or dragging out of the page. Form
 * fields and links stay usable, so people can still paste their email or copy an address.
 * It can't stop screenshots or someone reading the page's source.
 */
const ALLOWED = 'input, textarea, [contenteditable="true"], a[href], .copyable'

export default defineNuxtPlugin(() => {
  const block = (event: Event) => {
    const target = event.target instanceof Element ? event.target : (event.target as Node | null)?.parentElement
    if (!target?.closest(ALLOWED)) event.preventDefault()
  }
  for (const name of ['contextmenu', 'copy', 'cut', 'dragstart']) document.addEventListener(name, block)
})
