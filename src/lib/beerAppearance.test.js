import test from 'node:test'
import assert from 'node:assert/strict'
import { beerAppearance, breweryWordmark, safeBeerImageSource } from './beerAppearance.js'

test('style modifiers precede general families, canonical style precedes declared style', () => {
  for (const [name, key] of [
    ['German Pilsner', 'pale'], ['American IPA', 'golden'], ['Hazy IPA', 'hazy'],
    ['American Amber Ale', 'amber'], ['Irish Red Ale', 'red'], ['American Brown Ale', 'brown'],
    ['Black IPA', 'dark'], ['Imperial Stout', 'dark'], ['American Porter', 'dark'],
    ['Witbier', 'hazy'], ['Kriek', 'rose'], ['Experimental Beer', 'unknown']
  ]) assert.equal(beerAppearance({ category: { category_name: name }, declared_category: 'Stout' }).key, key, name)
  assert.equal(beerAppearance({ declared_category: ' Hazy IPA ' }).key, 'hazy')
  assert.equal(beerAppearance({ category: { category_name: ' ' }, declared_category: 'Porter' }).key, 'dark')
  assert.equal(beerAppearance({}).key, 'unknown')
})

test('display URLs accept only local paths and credential-free HTTPS', () => {
  for (const value of [null, '', ' ', '//host/x', '/\\host/x', 'http://host/x', 'javascript:alert(1)', 'data:image/svg+xml,x', 'https://u:p@host/x', '/a\n']) assert.equal(safeBeerImageSource(value), null)
  assert.equal(safeBeerImageSource('/assets/beer.png'), '/assets/beer.png')
  assert.equal(safeBeerImageSource('https://assets.example.com/logo.png'), 'https://assets.example.com/logo.png')
})

test('brewery wordmark is bounded, normalised and has an unbranded fallback', () => {
  assert.equal(breweryWordmark('  Rocky  Ridge  '), 'Rocky Ridge')
  assert.equal(breweryWordmark(null), 'Pourfolio')
  assert.ok([...breweryWordmark('a'.repeat(100))].length <= 42)
})
