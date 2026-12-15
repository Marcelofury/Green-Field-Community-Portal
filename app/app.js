/* Greenfield Community Portal - app.js */
(function () {
  'use strict';

  var ANNOUNCEMENTS = [
    { id: 1, category: 'news', date: '2026-12-10', dateLabel: '10 Dec 2026', title: 'Community portal launches online', body: 'The Greenfield Community Office is pleased to launch this online portal, giving residents a single place to find announcements, resources, and contact information.', meta: 'Posted by Community Office' },
    { id: 2, category: 'events', date: '2026-12-18', dateLabel: '18 Dec 2026', title: 'Year-end community town hall', body: 'Join neighbours and local leaders for the annual town hall meeting at the Main Hall. Agenda includes community priorities and the 2027 calendar.', meta: 'Main Hall, 4:00 PM' },
    { id: 3, category: 'alerts', date: '2026-12-14', dateLabel: '14 Dec 2026', title: 'Scheduled maintenance: water service', body: 'Routine water line maintenance will affect Block C on Sunday morning. Service is expected to be restored by midday. Please store water in advance.', meta: 'Affected area: Block C' },
    { id: 4, category: 'news', date: '2026-12-08', dateLabel: '08 Dec 2026', title: 'New community resource library', body: 'A collection of downloadable guides, forms, and contacts is now available in the Resources section to make community services easier to access.', meta: 'Posted by Admin Team' },
    { id: 5, category: 'events', date: '2026-12-22', dateLabel: '22 Dec 2026', title: 'Community clean-up day', body: 'Volunteers are invited to the monthly clean-up. Gloves and supplies will be provided. Meet at the community centre gate at 8:00 AM.', meta: 'Volunteers welcome' },
    { id: 6, category: 'alerts', date: '2026-12-12', dateLabel: '12 Dec 2026', title: 'Road closure near community centre', body: 'The access road by the east gate will be closed for resurfacing on Saturday. Please use the west entrance and follow posted signs.', meta: 'Expected duration: 1 day' }
  ];

  var RESOURCES = [
    { id: 'r1', title: 'Resident Handbook', description: 'A practical guide to community services, contacts, and local guidelines.', type: 'Guide', icon: 'book' },
    { id: 'r2', title: 'Service Request Form', description: 'Submit a request for maintenance, support, or community assistance.', type: 'Form', icon: 'form' },
    { id: 'r3', title: 'Event Booking Guide', description: 'Steps and requirements for reserving the community hall for events.', type: 'Guide', icon: 'calendar' },
    { id: 'r4', title: 'Public Notices Archive', description: 'Past public notices and community bulletins for reference.', type: 'Archive', icon: 'archive' },
    { id: 'r5', title: 'Emergency Contacts', description: 'Important phone numbers and contacts for urgent community situations.', type: 'Directory', icon: 'phone' },
    { id: 'r6', title: 'Community Programs', description: 'Information about ongoing programs, support groups, and activities.', type: 'Guide', icon: 'people' },
    { id: 'r7', title: 'Meeting Minutes', description: 'Summaries and decisions from recent community meetings.', type: 'Archive', icon: 'doc' },
    { id: 'r8', title: 'Suggestion Form', description: 'Share an idea to improve community services and facilities.', type: 'Form', icon: 'form' }
  ];

  var ICONS = {
    book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5A2.5 2.5 0 0 1 6.5 8H20"/></svg>',
    form: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
    calendar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    archive: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h18v4H3zM5 8v12h14V8"/><path d="M9 12h6"/></svg>',
    phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 5.17 12.8 19.8 19.8 0 0 1 2.11 4.14 2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L8.09 10a16 16 0 0 0 5.91 5.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 16.9z"/></svg>',
    people: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    doc: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/></svg>'
  };

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderAnnouncements(filter) {
    var grid = document.getElementById('announcementsGrid');
    var items = filter && filter !== 'all' ? ANNOUNCEMENTS.filter(function (a) { return a.category === filter; }) : ANNOUNCEMENTS;
    grid.innerHTML = items.map(function (a) {
      return '<article class="card" data-category="' + esc(a.category) + '">' +
        '<div class="card-top">' +
          '<span class="tag tag-' + esc(a.category) + '">' + esc(a.category) + '</span>' +
          '<time class="card-date" datetime="' + esc(a.date) + '">' + esc(a.dateLabel) + '</time>' +
        '</div>' +
        '<h3>' + esc(a.title) + '</h3>' +
        '<p>' + esc(a.body) + '</p>' +
        '<p class="card-meta">' + esc(a.meta) + '</p>' +
      '</article>';
    }).join('');
  }

  function renderResources(query) {
    var grid = document.getElementById('resourcesGrid');
    var empty = document.getElementById('resourcesEmpty');
    var q = (query || '').toLowerCase().trim();
    var items = RESOURCES.filter(function (r) {
      if (!q) return true;
      return (r.title + ' ' + r.description + ' ' + r.type).toLowerCase().indexOf(q) !== -1;
    });
    grid.innerHTML = items.map(function (r) {
      return '<article class="resource-card" data-resource-id="' + esc(r.id) + '">' +
        '<div class="resource-icon">' + (ICONS[r.icon] || ICONS.doc) + '</div>' +
        '<h3>' + esc(r.title) + '</h3>' +
        '<p>' + esc(r.description) + '</p>' +
        '<button class="resource-link" type="button" data-action="view-resource" data-resource="' + esc(r.id) + '">' +
          'View details <span class="arrow" aria-hidden="true">&rarr;</span>' +
        '</button>' +
      '</article>';
    }).join('');
    empty.hidden = items.length !== 0;
  }

  function renderMiniFeed() {
    var feed = document.getElementById('miniFeed');
    var latest = ANNOUNCEMENTS.slice(0, 3);
    feed.innerHTML = latest.map(function (a) {
      return '<li><span class="mf-cat">' + esc(a.category) + '</span><span class="mf-title">' + esc(a.title) + '</span></li>';
    }).join('');
  }

  function setStats() {
    document.getElementById('statAnnouncements').textContent = String(ANNOUNCEMENTS.length);
    document.getElementById('statResources').textContent = String(RESOURCES.length);
  }

  function initFilters() {
    var buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        renderAnnouncements(btn.getAttribute('data-filter'));
      });
    });
  }

  function initSearch() {
    var input = document.getElementById('resourceSearch');
    input.addEventListener('input', function (e) {
      renderResources(e.target.value);
    });
  }

  function initResourceActions() {
    document.getElementById('resourcesGrid').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="view-resource"]');
      if (!btn) return;
      var id = btn.getAttribute('data-resource');
      var resource = RESOURCES.filter(function (r) { return r.id === id; })[0];
      if (!resource) return;
      var original = btn.innerHTML;
      btn.textContent = resource.type + ' \u2022 available on request';
      btn.disabled = true;
      setTimeout(function () { btn.innerHTML = original; btn.disabled = false; }, 1800);
    });
  }

  function showError(id, message) {
    var el = document.getElementById('err-' + id);
    var input = document.getElementById(id);
    if (el) el.textContent = message || '';
    if (input) {
      if (message) input.classList.add('has-error');
      else input.classList.remove('has-error');
    }
  }

  function validateForm(data) {
    var ok = true;
    var name = (data.name || '').trim();
    var email = (data.email || '').trim();
    var message = (data.message || '').trim();

    if (name.length < 2) { showError('name', 'Please enter your full name.'); ok = false; } else { showError('name', ''); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Please enter a valid email address.'); ok = false; } else { showError('email', ''); }
    if (message.length < 10) { showError('message', 'Please enter a message (at least 10 characters).'); ok = false; } else { showError('message', ''); }
    return ok;
  }

  function saveMessage(data) {
    var key = 'greenfield_messages';
    var list = [];
    try { list = JSON.parse(localStorage.getItem(key) || '[]'); } catch (err) { list = []; }
    list.push(data);
    try { localStorage.setItem(key, JSON.stringify(list)); } catch (err) { /* ignore storage errors */ }
  }

  function initContactForm() {
    var form = document.getElementById('contactForm');
    var success = document.getElementById('formSuccess');
    var sendAnother = document.getElementById('sendAnother');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        name: form.name.value,
        email: form.email.value,
        topic: form.topic.value,
        message: form.message.value,
        submittedAt: new Date().toISOString()
      };
      if (!validateForm(data)) return;
      saveMessage(data);
      document.getElementById('successName').textContent = data.name.trim().split(/\s+/)[0];
      document.getElementById('successMeta').textContent = 'Topic: ' + data.topic + ' \u2022 Submitted: ' + new Date().toLocaleString();
      form.hidden = true;
      success.hidden = false;
      form.reset();
    });

    sendAnother.addEventListener('click', function () {
      success.hidden = true;
      form.hidden = false;
      showError('name', ''); showError('email', ''); showError('message', '');
      form.name.focus();
    });

    ['name', 'email', 'message'].forEach(function (field) {
      var input = document.getElementById(field);
      input.addEventListener('input', function () { showError(field, ''); });
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById('menuToggle');
    var links = document.getElementById('navLinks');
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
    document.addEventListener('click', function (e) {
      if (!links.classList.contains('open')) return;
      if (toggle.contains(e.target) || links.contains(e.target)) return;
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function initActiveNav() {
    var links = document.querySelectorAll('.nav-link[href^="#"]');
    var sections = document.querySelectorAll('section[id]');
    function onScroll() {
      var pos = window.scrollY + 120;
      var current = '';
      sections.forEach(function (section) {
        var top = section.offsetTop;
        var height = section.offsetHeight;
        if (pos >= top && pos < top + height) current = section.id;
      });
      links.forEach(function (link) {
        var match = link.getAttribute('href') === '#' + current;
        link.classList.toggle('active', match);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initFooterYear() {
    document.getElementById('footerYear').textContent = String(new Date().getFullYear());
  }

  function initVersion() {
    var el = document.getElementById('app-version');
    var v = el ? el.textContent.trim() : '';
    if (el && (!v || v === '__APP_VERSION__')) el.textContent = 'dev-local';
  }

  function init() {
    renderAnnouncements('all');
    renderResources('');
    renderMiniFeed();
    setStats();
    initFilters();
    initSearch();
    initResourceActions();
    initContactForm();
    initMobileMenu();
    initActiveNav();
    initVersion();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
