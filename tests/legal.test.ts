import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findLegalDocument, legalDocuments, legalVersion, privacyContact, references } from '../lib/legal.ts'

test('all six distinct draft routes resolve and reject invalid slugs', () => {
  assert.equal(legalVersion, '2026-12-19-draft.2')
  assert.deepEqual(legalDocuments.map((document) => document.slug), ['terms', 'privacy', 'dpa', 'children', 'retention', 'requests'])
  for (const doc of legalDocuments) {
    assert.equal(findLegalDocument(doc.slug), doc)
    assert.ok(doc.sections.length > 0)
    assert.equal(new Set(doc.sections.map(([title]) => title)).size, doc.sections.length)
    assert.ok(doc.sources.length)
    for (const source of doc.sources) assert.equal(new URL(references[source][1]).origin, 'https://privacy.gov.ph')
  }
  for (const slug of ['constructor', '__proto__', '../terms', '']) assert.equal(findLegalDocument(slug), undefined)
})

test('publication choices, guardian authority and a no-account request path are explicit', () => {
  const copy = (slug: string) => findLegalDocument(slug)!.sections.flat().join(' ')
  assert.match(copy('terms'), /no permission to publish/)
  assert.match(copy('children'), /guardian authority/)
  assert.match(copy('requests'), /without signing in/)
  assert.match(copy('dpa'), /international transfers/)
})

test('operator contact only accepts a single configured public mailbox', () => {
  assert.equal(privacyContact(' privacy@example.test '), 'privacy@example.test')
  for (const value of [undefined, '', 'a@example.test?subject=extra', 'a@example.test\nb@example.test'])
    assert.equal(privacyContact(value), null)
})

test('report permissions distinguish organizer use, shareable copies and withdrawal', () => {
  const copy = (slug: string) => findLegalDocument(slug)!.sections.flat().join(' ')
  assert.match(copy('terms'), /internal reports/i)
  assert.match(copy('privacy'), /separate permission/i)
  assert.match(copy('privacy'), /cannot recall/i)
  assert.match(copy('children'), /say no/i)
  assert.match(copy('dpa'), /reports/i)
  assert.match(copy('retention'), /printed/i)
  assert.match(copy('requests'), /reports/i)
})
