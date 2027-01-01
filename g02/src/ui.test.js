import test from 'node:test'
import assert from 'node:assert/strict'
import { COL, contrastRatio } from './ui.js'

test('button text contrast meets WCAG AA on mango and cream fills', () => {
  assert.ok(contrastRatio(COL.inkCss, COL.mango) >= 4.5)
  assert.ok(contrastRatio(COL.inkCss, COL.cream) >= 4.5)
  assert.ok(contrastRatio(COL.ink, '#FFF6E4') >= 4.5)
})
