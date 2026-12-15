/* Pure logic helpers for Greenfield Community Portal (browser + Node) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PortalLogic = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalize(str) {
    return String(str || '').trim();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalize(email));
  }

  function validateContactForm(data) {
    var errors = {};
    var name = normalize(data && data.name);
    var email = normalize(data && data.email);
    var message = normalize(data && data.message);

    if (name.length < 2) errors.name = 'Please enter your full name.';
    if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
    if (message.length < 10) errors.message = 'Please enter a message (at least 10 characters).';

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function filterAnnouncements(items, category) {
    var list = Array.isArray(items) ? items : [];
    if (!category || category === 'all') return list.slice();
    return list.filter(function (item) { return item && item.category === category; });
  }

  function filterResources(items, query) {
    var list = Array.isArray(items) ? items : [];
    var q = normalize(query).toLowerCase();
    if (!q) return list.slice();
    return list.filter(function (item) {
      if (!item) return false;
      var hay = [item.title, item.description, item.type].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function formatVersion(raw) {
    var v = normalize(raw);
    if (!v || v === '__APP_VERSION__') return 'dev';
    return v;
  }

  return {
    normalize: normalize,
    isValidEmail: isValidEmail,
    validateContactForm: validateContactForm,
    filterAnnouncements: filterAnnouncements,
    filterResources: filterResources,
    formatVersion: formatVersion
  };
}));
