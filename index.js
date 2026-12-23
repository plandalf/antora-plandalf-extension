'use strict'

function escapeHtml (str) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(str).replace(/[&<>"']/g, c => entities[c])
}

function choice (str, allowed) {
  if (!allowed.split(' ').includes(str)) throw new Error('Expected one of ' + allowed)
  return str
}

function slug (str, name) {
  if (typeof str !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(str)) throw new Error('Missing or invalid ' + name)
  return str
}

function checkout (target) {
  if (/^https?:\/\//i.test(target)) {
    if (/\s|\\/.test(target)) throw new Error('Invalid Checkout link')
    const url = new URL(target)
    if (url.username || url.password) throw new Error('Invalid Checkout link')
    target = url.pathname.split('/').filter(Boolean).pop()
  }
  return slug(target, 'Checkout link')
}

function render (kind, target, attrs, mode) {
  if (kind === 'timer') {
    const timer = slug(target, 'Timer slug')
    const frame = choice(attrs.frame ?? 'inline', 'inline bar banner')
    return `<div data-plandalf-promo="${timer}" data-plandalf-frame="${frame}"></div>`
  }
  const link = checkout(target)
  mode = choice(attrs.mode ?? mode, 'live test')
  if (kind === 'checkout') {
    return `<div style="margin:1em 0; isolation: isolate; width: 100%" data-plandalf-mount="${link}" data-plandalf-mode="${mode}"></div>`
  }
  const frame = choice(attrs.frame ?? 'modal', 'modal slideout bottom fullscreen')
  const size = choice(attrs.size ?? 'standard', 'standard compact wide fullscreen')
  const align = choice(attrs.align ?? 'left', 'left center right')
  const css = escapeHtml(attrs.class ?? 'button').trim()
  const label = escapeHtml(attrs.label || 'Buy now')
  const timer = attrs.timer ? ` data-plandalf-apply-promo="${slug(attrs.timer, 'Timer slug')}"` : ''
  return `<div style="margin:1em 0; text-align: ${align}"><button type="button"${css ? ` class="${css}"` : ''} style="float:none;width:auto;height:auto;line-height:1.4;background:#12645d;color:white;padding:.7em 1.3em;border:0;border-radius:4px;cursor:pointer" data-plandalf-present="${link}" data-plandalf-mode="${mode}" data-plandalf-frame="${frame}" data-plandalf-size="${size}"${timer}>${label}</button></div>`
}

function register ({ config }) {
  const { host = 'admin.plandalf.dev', mode = 'live' } = config
  if (typeof host !== 'string' || host.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(host)) {
    throw new Error('Invalid Plandalf host in antora-playbook.yml')
  }
  choice(mode, 'live test')
  const used = new Set()
  this.on('beforeProcess', ({ siteAsciiDocConfig }) => {
    const extensions = siteAsciiDocConfig.extensions ??= []
    extensions.push({
      register (registry, { file }) {
        for (const kind of ['button', 'checkout', 'timer']) {
          registry.blockMacro('plandalf-' + kind, function () {
            this.process(function (parent, target, attrs) {
              try {
                const html = render(kind, target, attrs, mode)
                used.add(file)
                return this.createPassBlock(parent, html, {}, { subs: 'none' })
              } catch (err) {
                throw new Error(file.src.path + ': ' + err.message)
              }
            })
          })
        }
      }
    })
  })
  this.on('pagesComposed', () => {
    const script = `<script async src="https://${host}/js/plandalf-sdk.js"></script>`
    for (const page of used) {
      if (!page.out) continue
      const html = page.contents.toString()
      if (!html.includes('data-plandalf-') || html.includes(script)) continue
      const end = html.lastIndexOf('</body>')
      page.contents = Buffer.from(end < 0 ? html + script : html.slice(0, end) + script + html.slice(end))
    }
  })
}

module.exports = { register, render }
