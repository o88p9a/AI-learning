// jsdom has no layout and no modal dialogs, so for the tests these only need to exist.
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (typeof window !== 'undefined') {
  Object.assign(globalThis, { IntersectionObserver: Observer, ResizeObserver: Observer })
  Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() } })
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}

// jsdom has no layout, so there is nothing to scroll.
Element.prototype.scrollIntoView ??= () => {}
window.scrollTo = () => {}
