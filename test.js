'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { register, render } = require('./index')

test('validates hosts and links', () => {
  for (const host of ['evil.com', 'x..plandalf.dev', '-shop.plandalf.dev', 'x".plandalf.dev']) {
    assert.throws(() => register({ config: { host } }), /host/)
  }
  for (const target of ['', 'a"b', 'https://shop.example/', 'https://user@shop.example/x']) {
    assert.throws(() => render('button', target, {}, 'live'))
  }
  assert.throws(() => render('timer', '<img>', {}))
  assert.throws(() => render('button', 'course', { timer: '<img>' }, 'live'))
})

test('escapes labels and classes and selects options', () => {
  const s = render('button', 'https://example.org/o/course?x=2', {
    label: '<bad>', class: '" onclick="', timer: 'spring', frame: 'bottom', size: 'wide', align: 'center'
  }, 'test')
  for (const part of ['present="course"', '&lt;bad&gt;', '&quot;', 'mode="test"', 'frame="bottom"', 'size="wide"', 'align: center', 'apply-promo="spring"']) {
    assert.ok(s.includes(part))
  }
  assert.doesNotMatch(s, /<bad>| onclick="/)
  assert.doesNotMatch(render('button', 'x', { class: '' }, 'live'), /class=/)
  assert.match(render('checkout', 'x', { mode: 'live' }, 'test'), /mode="live"/)
  assert.doesNotMatch(render('timer', 'x', { frame: 'bar' }), /margin/)
})
