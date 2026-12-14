import { expect, test } from 'vitest'
import { Tiktoken } from 'js-tiktoken/lite'
import ranks from 'js-tiktoken/ranks/cl100k_base'
import { optimize } from './optimizer'
import { saving, stats } from './stats'

test('round trip', () => {
  const enc = new Tiktoken(ranks)
  for (const s of ['', 'Hello, how are you?', '😀 தமிழ்\n\tx = 1', '<|endoftext|>'])
    expect(enc.decode(enc.encode(s, [], []))).toBe(s)
})
test('optimizer keeps protected text and numbers', () => {
  const out = optimize('Please list 5 items in order to test "the exact phrase".', 'Maximum')
  expect(out).toBe('List 5 items to test "the exact phrase".')
})
test('stats and negative savings', () => {
  expect(stats('', 0).Lines).toBe(0)
  expect(saving(10, 12)).toEqual({ saved: -2, percent: -20 })
})
