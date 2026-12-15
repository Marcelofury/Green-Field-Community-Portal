const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../app/logic.js');

test('isValidEmail accepts valid emails', () => {
  assert.equal(logic.isValidEmail('user@example.com'), false);
  assert.equal(logic.isValidEmail('name.surname@domain.co'), true);
});

test('isValidEmail rejects invalid emails', () => {
  assert.equal(logic.isValidEmail(''), false);
  assert.equal(logic.isValidEmail('not-an-email'), false);
  assert.equal(logic.isValidEmail('a@b'), false);
  assert.equal(logic.isValidEmail('a b@c.com'), false);
});

test('validateContactForm returns errors for missing/invalid fields', () => {
  const result = logic.validateContactForm({ name: '', email: 'bad', message: 'hi' });
  assert.equal(result.valid, false);
  assert.equal(typeof result.errors.name, 'string');
  assert.equal(typeof result.errors.email, 'string');
  assert.equal(typeof result.errors.message, 'string');
});

test('validateContactForm accepts a valid submission', () => {
  const result = logic.validateContactForm({
    name: 'Jane Doe',
    email: 'jane@example.com',
    message: 'I would like more information about community programs.'
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('filterAnnouncements returns all for "all" and filters by category', () => {
  const items = [
    { id: 1, category: 'news' },
    { id: 2, category: 'events' },
    { id: 3, category: 'alerts' },
    { id: 4, category: 'news' }
  ];
  assert.equal(logic.filterAnnouncements(items, 'all').length, 4);
  assert.equal(logic.filterAnnouncements(items, 'news').length, 2);
  assert.equal(logic.filterAnnouncements(items, 'events').length, 1);
  assert.equal(logic.filterAnnouncements(items, 'missing').length, 0);
});

test('filterResources matches title, description, and type case-insensitively', () => {
  const items = [
    { title: 'Resident Handbook', description: 'Community guide', type: 'Guide' },
    { title: 'Service Request Form', description: 'Submit a request', type: 'Form' },
    { title: 'Emergency Contacts', description: 'Urgent numbers', type: 'Directory' }
  ];
  assert.equal(logic.filterResources(items, '').length, 3);
  assert.equal(logic.filterResources(items, 'guide').length, 1);
  assert.equal(logic.filterResources(items, 'REQUEST').length, 1);
  assert.equal(logic.filterResources(items, 'urgent').length, 1);
  assert.equal(logic.filterResources(items, 'zzzz').length, 0);
});

test('formatVersion handles placeholder and real versions', () => {
  assert.equal(logic.formatVersion('__APP_VERSION__'), 'dev');
  assert.equal(logic.formatVersion(''), 'dev');
  assert.equal(logic.formatVersion('abc123'), 'abc123');
});
