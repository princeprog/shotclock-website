import assert from 'node:assert/strict'
import { test } from 'node:test'
import { organizerLinks } from '../lib/site.ts'

test('organizer login prefers the new origin and access requests open the configured mailbox', () => {
  const { loginUrl, accessLink } = organizerLinks({
    ORGANIZER_APP_URL: ' https://organizers.example.test/ ',
    ADMIN_APP_URL: 'https://legacy.example.test',
    ACCESS_REQUEST_EMAIL: ' leagues+access@example.test ',
  })
  assert.equal(loginUrl, 'https://organizers.example.test/login')
  assert.deepEqual(accessLink, { label: 'Request access', href: 'mailto:leagues+access@example.test' })
})

test('existing organizer deployments can still use the old setting', () => {
  const { loginUrl } = organizerLinks({ ORGANIZER_APP_URL: ' ', ADMIN_APP_URL: 'https://legacy.example.test/' })
  assert.equal(loginUrl, 'https://legacy.example.test/login')
  assert.equal(organizerLinks({}).loginUrl, 'http://localhost:3100/login')
})

test('missing or unsafe mailboxes lead to invitation instructions instead of a mail link', () => {
  for (const email of [undefined, '  ', 'invalid', 'a@example.test?bcc=b@example.test', 'a@example.test\nb@example.test']) {
    const { accessLink } = organizerLinks({ ACCESS_REQUEST_EMAIL: email })
    assert.deepEqual(accessLink, { label: 'Invitation info', href: '/#organizer-access' })
  }
})

test('admin portal addresses are never used for organizer login', () => {
  for (const url of ['https://admin.example.test', 'https://super-admin.example.test', 'https://example.test/admin']) {
    assert.equal(organizerLinks({ ADMIN_APP_URL: url }).loginUrl, 'http://localhost:3100/login')
    assert.equal(organizerLinks({ ORGANIZER_APP_URL: url }).loginUrl, 'http://localhost:3100/login')
  }
})
