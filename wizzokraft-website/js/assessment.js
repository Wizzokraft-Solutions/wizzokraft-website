/* Assessment page: two boxes -> mobile number (once every 7 days) -> timed test -> details form -> report by email */
(() => {
  const home = document.getElementById('testHome');
  const app = document.getElementById('testApp');
  if (!home || !app) return;

  const { TESTS, valid, report } = WK_TESTS;
  const STORE = 'wk-tests-v1';
  const TABLE = 'assessment_results';
  const MINUTES = { decision: 10, skills: 25 }; // time limit for each test (also written on the boxes in assessment.html)
  const base = WK_CONFIG.supabaseUrl.trim().replace(/\/+$/, '');
  const apiKey = WK_CONFIG.supabaseKey.trim();
  const connected = /^https?:\/\/.+/.test(base) && apiKey.length > 20;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const newId = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
  };

  /* Progress is kept in this browser tab only. The mobile number is kept until the result is saved,
     so a refresh doesn't lose it. Name, email and date of birth are never kept here. */
  const blank = () => ({ i: 0, answers: [], stage: 'mobile', id: newId(), mobile: '', mail: '', end: 0 }); // end: when the time runs out
  let state = { open: '', decision: blank(), skills: blank() };
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved && TESTS[saved.open] !== undefined || saved && saved.open === '') {
      for (const k of Object.keys(TESTS)) {
        const s = saved[k];
        if (!s || !Array.isArray(s.answers)) continue;
        const done = valid(k, s.answers);
        state[k] = { ...blank(), ...s, i: Math.min(TESTS[k].questions.length - 1, s.answers.concat(null).findIndex((v) => v == null)), stage: s.stage === 'result' && done ? 'result' : !s.mobile ? 'mobile' : s.stage === 'timeup' ? 'timeup' : done ? s.stage : s.stage === 'mobile' ? 'mobile' : 'test' };
      }
      state.open = saved.open;
    }
  } catch (e) { /* storage blocked or unreadable: start fresh */ }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* storage blocked */ } };
  const cur = () => state[state.open];
  const answered = (k) => state[k].answers.filter((v) => v != null).length;

  // The clock starts at the first statement and keeps running if the page is refreshed or left
  function checkTime(k) {
    const s = state[k];
    if (s.stage === 'test' && s.end && Date.now() >= s.end) s.stage = 'timeup';
    return s.stage === 'timeup';
  }

  function show(focus = true) {
    if (state.open) checkTime(state.open);
    save();
    const t = TESTS[state.open];
    home.hidden = !!t;
    app.hidden = !t;
    if (!t) { app.innerHTML = ''; renderHome(); }
    else if (cur().stage === 'result') renderReport();
    else if (cur().stage === 'mobile') renderMobile();
    else if (cur().stage === 'details') renderDetails();
    else if (cur().stage === 'timeup') renderTimeUp();
    else renderQuestion();
    if (!focus) return;
    const target = t ? app : home;
    target.closest('section').scrollIntoView({ block: 'start', behavior: 'auto' });
    target.querySelector('[data-focus]')?.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------ The two boxes */
  function renderHome() {
    home.querySelectorAll('[data-test]').forEach((box) => {
      const k = box.dataset.test, n = answered(k), total = TESTS[k].questions.length;
      box.querySelector('[data-label]').textContent =
        checkTime(k) ? 'Time’s up: start again' : state[k].mail === 'sent' ? 'Report sent' : state[k].stage === 'result' || n === total ? 'Get your report' : n ? `Continue (${n} of ${total})` : 'Start the test';
    });
  }
  home.querySelectorAll('[data-test]').forEach((box) => box.addEventListener('click', () => { state.open = box.dataset.test; show(); }));

  const topBar = () => `<div class="test-top"><button type="button" class="test-link" data-back>← Both tests</button><span>${esc(TESTS[state.open].title)}</span></div>`;
  const wireTop = () => app.querySelector('[data-back]').addEventListener('click', () => { state.open = ''; show(); });

  /* ------------------------------------------------------------ Questions */
  const clock = (ms) => { const sec = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  function tick() {
    if (!state.open || cur().stage !== 'test') return;
    if (checkTime(state.open)) { show(); return; }
    const left = cur().end - Date.now(), el = app.querySelector('.test-timer');
    if (!el) return;
    el.querySelector('span').textContent = clock(left);
    if (left <= 60000 && !el.classList.contains('low')) {
      el.classList.add('low');
      app.querySelector('[data-warn]').textContent = 'Less than 1 minute left.';
    }
  }
  setInterval(tick, 500);

  function renderQuestion() {
    const key = state.open, t = TESTS[key], s = cur(), total = t.questions.length, n = answered(key);
    if (!s.end) { s.end = Date.now() + MINUTES[key] * 60000; save(); }
    const left = s.end - Date.now();
    app.innerHTML = `${topBar()}
      <div class="test-meta"><span>Statement ${s.i + 1} of ${total}</span><span class="test-timer${left <= 60000 ? ' low' : ''}" role="timer">Time left <span>${clock(left)}</span></span></div>
      <div class="test-meter" role="progressbar" aria-label="Test progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><span style="width:${(n / total) * 100}%"></span></div>
      <div class="test-panel">
        <h2 class="test-question" id="testQuestion" tabindex="-1" data-focus>${esc(t.questions[s.i])}</h2>
        <div class="test-options cols-${t.options.length}" role="group" aria-labelledby="testQuestion">
          ${t.options.map((o, x) => `<button type="button" class="test-option" data-x="${x}" aria-pressed="false"><strong>${esc(o.label)}</strong>${o.hint ? `<span>${esc(o.hint)}</span>` : ''}</button>`).join('')}
        </div>
      </div>
      <div class="test-actions">
        <p>Choose what is usually true for you. There are no right or wrong answers. You can’t go back to a statement once you’ve answered it.</p>
        <p class="test-warn" role="status" data-warn></p>
      </div>`;
    wireTop();
    let locked = false;
    app.querySelectorAll('[data-x]').forEach((b) => b.addEventListener('click', () => {
      if (locked) return;
      if (checkTime(key)) { show(); return; }
      locked = true;
      s.answers[s.i] = t.options[+b.dataset.x].value;
      app.querySelectorAll('[data-x]').forEach((o) => o.setAttribute('aria-pressed', o === b));
      if (s.i < total - 1) s.i++;
      else s.stage = 'details';
      save();
      setTimeout(() => { if (state.open === key && cur() === s) show(); }, 220); // long enough to see the choice register
    }));
  }

  function renderTimeUp() {
    const s = cur(), key = state.open;
    app.innerHTML = `${topBar()}
      <div class="test-panel">
        <h2 class="test-heading" tabindex="-1" data-focus>Time’s up.</h2>
        <p>You answered ${answered(key)} of ${TESTS[key].questions.length} statements in ${MINUTES[key]} minutes. We need all of them to work out your report, so please start again. This try doesn’t count towards your 7-day limit.</p>
        <div class="test-actions"><button type="button" class="test-btn" data-restart>Start again →</button></div>
      </div>`;
    wireTop();
    app.querySelector('[data-restart]').addEventListener('click', () => { state[key] = { ...blank(), mobile: s.mobile, stage: 'test' }; show(); });
  }

  /* ------------------------------------------------------------ Mobile number: one try per test every 7 days */
  const until = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const usedText = (t) => `This number already received a report for this test in the last 7 days. You can use it again after ${until(t)}.`;

  function renderMobile() {
    const s = cur(), key = state.open, n = answered(key), total = TESTS[key].questions.length;
    app.innerHTML = `${topBar()}
      <div class="test-panel">
        <h2 class="test-heading" tabindex="-1" data-focus>${n ? 'Change your mobile number.' : 'First, your mobile number.'}</h2>
        <p>You can get one report for each test every 7 days with the same number.</p>
        ${n ? '' : `<p>You’ll have <strong>${MINUTES[key]} minutes</strong> for ${total} statements. The time starts when you press the button, and you can’t go back to a statement once you’ve answered it.</p>`}
        <form id="mobileForm" novalidate>
          <div class="test-fields">${field('mobile', 'Mobile number', 'type="tel" autocomplete="tel" maxlength="20" inputmode="tel"')}</div>
          <div class="test-actions"><button type="submit" class="test-btn">${n ? 'Continue' : 'Start the test'} →</button></div>
        </form>
      </div>`;
    wireTop();
    const form = app.querySelector('#mobileForm'), input = form.elements.mobile, button = form.querySelector('[type=submit]'), label = button.textContent;
    input.value = s.mobile;
    const setError = (text) => {
      const p = form.querySelector('#e-mobile');
      p.textContent = text;
      p.hidden = !text;
      input.setAttribute('aria-invalid', !!text);
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      const mobile = input.value.trim(), problem = RULES.mobile(mobile);
      setError(problem);
      if (problem) { input.focus(); return; }
      if (connected) {
        button.disabled = true;
        button.textContent = 'Checking…';
        let free;
        try { free = await nextAllowed(key, mobile); } catch (err) {
          console.error('Could not check the number:', err.message);
          setError('We couldn’t check your number. Please check your internet connection and try again.');
        }
        button.disabled = false;
        button.textContent = label;
        if (free === undefined) return;
        if (free) { setError(usedText(free)); input.focus(); return; }
      }
      s.mobile = mobile;
      s.stage = answered(key) === total ? 'details' : 'test';
      if (state.open === key && form.isConnected) show(); else save();
    });
  }

  /* ------------------------------------------------------------ Details form */
  const RULES = {
    name: (v) => (!v ? 'Please enter your name.' : /[\p{L}]/u.test(v) && /^[\p{L}\p{M} .'’-]{2,80}$/u.test(v) ? '' : 'Please use letters only, at least 2.'),
    email: (v) => (!v ? 'Please enter your email address.' : /^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(v) && v.length <= 200 ? '' : 'Please check your email address.'),
    mobile: (v) => {
      const digits = v.replace(/\D/g, '');
      return !v ? 'Please enter your mobile number.' : /^\+?[\d\s()-]+$/.test(v) && digits.length >= 10 && digits.length <= 15 ? '' : 'Please enter at least 10 digits, for example 98765 43210.';
    },
    dob: (v) => (!v ? 'Please enter your date of birth.' : v >= '1900-01-01' && v <= today() ? '' : 'Please check your date of birth.')
  };
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const field = (id, label, attrs, hint) => `<div class="test-field"><label for="t-${id}">${label}</label><input id="t-${id}" name="${id}" ${attrs} required aria-describedby="${hint ? `h-${id} ` : ''}e-${id}">${hint ? `<p class="test-hint" id="h-${id}">${hint}</p>` : ''}<p class="test-error" id="e-${id}" hidden></p></div>`;

  function renderDetails() {
    const s = cur();
    app.innerHTML = `${topBar()}
      <div class="test-panel">
        <h2 class="test-heading" tabindex="-1" data-focus>Last step: your details.</h2>
        <p>We’ll email your report to you.</p>
        <p class="test-number">Mobile number: <strong>${esc(s.mobile)}</strong> <button type="button" class="test-link" data-number>Change</button></p>
        <form id="testForm" novalidate>
          <div class="test-fields">
            ${field('name', 'Name', 'type="text" autocomplete="name" maxlength="80"')}
            ${field('email', 'Email address', 'type="email" autocomplete="email" maxlength="200" inputmode="email"', 'Your report goes to this address, so please check it.')}
            ${field('dob', 'Date of birth', `type="date" autocomplete="bday" min="1900-01-01" max="${today()}"`)}
          </div>
          <label class="test-consent"><input type="checkbox" name="consent" required aria-describedby="e-consent"><span>I agree that Wizzokraft Solutions may store these details with my answers and result, and email me my report.</span></label>
          <p class="test-error" id="e-consent" hidden></p>
          <div class="test-actions">
            <button type="submit" class="test-btn">Email me my report →</button>
          </div>
          <p class="test-error" id="e-form" role="alert" hidden></p>
        </form>
      </div>`;
    wireTop();
    const form = app.querySelector('#testForm');
    const setError = (name, text) => {
      const p = form.querySelector('#e-' + name);
      p.textContent = text;
      p.hidden = !text;
      if (form.elements[name]) form.elements[name].setAttribute('aria-invalid', !!text);
      return !text;
    };
    const check = (name) => setError(name, name === 'consent' ? (form.elements.consent.checked ? '' : 'Please tick this box to continue.') : RULES[name](form.elements[name].value.trim()));
    form.addEventListener('change', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
    app.querySelector('[data-number]').addEventListener('click', () => { s.stage = 'mobile'; show(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setError('form', '');
      const wrong = ['name', 'email', 'dob', 'consent'].filter((n) => !check(n));
      if (wrong.length) { form.elements[wrong[0]].focus(); return; }
      const button = form.querySelector('[type=submit]');
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = 'Saving…';
      const key = state.open, r = report(key, s.answers), v = (n) => form.elements[n].value.trim();
      const email = v('email').toLowerCase();
      const row = {
        id: s.id, test: key, test_title: r.title,
        name: v('name').replace(/\s+/g, ' '), email, mobile: s.mobile, date_of_birth: v('dob'), consent: true,
        answers: s.answers, score: r.score, out_of: r.outOf, result: r.headline,
        breakdown: Object.fromEntries(r.bars.map((b) => [b.label, b.value])), description: [...r.summary, ...r.bars.filter((b) => b.text).map((b) => `${b.label} (${b.level}): ${b.text}`), ...r.extra, ...r.next].join('\n\n')
      };
      let saved = !connected, used = '';
      if (connected) {
        try { saved = await insert(row); } catch (err) {
          console.error('Could not save the result:', err.message);
          used = err.usedUntil || '';
        }
      }
      if (!saved) {
        button.disabled = false;
        button.textContent = 'Try again →';
        setError('form', used ? usedText(used) + ' To get this report now, change the number above.' : 'We couldn’t save your details. Your answers are safe. Please check your internet connection and try again.');
        return;
      }
      s.stage = 'result';
      s.mobile = '';
      sentTo.set(s.id, email);
      if (state.open === key) show(); else save();
    });
  }

  /* ------------------------------------------------------------ Supabase */
  // Newer keys (sb_publishable_...) go in "apikey" only. Older eyJ... keys go in both headers.
  const headers = () => ({ 'Content-Type': 'application/json', apikey: apiKey, ...(apiKey.startsWith('eyJ') ? { Authorization: 'Bearer ' + apiKey } : {}) });
  async function insert(row) {
    const res = await fetch(`${base}/rest/v1/${TABLE}`, { method: 'POST', headers: { ...headers(), Prefer: 'return=minimal' }, body: JSON.stringify(row), signal: AbortSignal.timeout(20000) });
    if (res.ok || res.status === 409) return true; // 409: this result was already saved by an earlier try
    const text = (await res.text()).slice(0, 300), error = new Error(res.status + ' ' + text);
    try { const body = JSON.parse(text); if (body.message === 'number_used') error.usedUntil = body.details; } catch (e) { /* not JSON */ }
    throw error;
  }
  // Gives null when the number is free, or the time it can be used again
  async function nextAllowed(test, mobile) {
    const res = await fetch(`${base}/rest/v1/rpc/assessment_next_allowed`, { method: 'POST', headers: headers(), body: JSON.stringify({ p_test: test, p_mobile: mobile }), signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(res.status + ' ' + (await res.text()).slice(0, 300));
    return res.json();
  }

  /* ------------------------------------------------------------ Report: sent by email, never shown here */
  const sentTo = new Map();     // email addresses, kept only until the page is closed or reloaded
  const sending = new Set();    // reports being sent right now
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));

  // Only the result's id is sent. The function finds the address and works the report out itself.
  // It never sends the same report twice, so asking again is safe.
  async function emailReport(id) {
    for (let i = 0; i < 6; i++) {
      const res = await fetch(`${base}/functions/v1/clever-service`, { method: 'POST', headers: headers(), body: JSON.stringify({ id }), keepalive: true, signal: AbortSignal.timeout(45000) });
      if (res.ok) return 'sent';
      if (res.status === 409) { await pause(4000); continue; } // still being sent by an earlier request
      const text = (await res.text()).slice(0, 300);
      console.error('Could not email the report:', res.status, text);
      return res.status === 429 && text.includes('number_used') ? 'used' : 'failed';
    }
    return 'failed';
  }
  async function deliver(s) {
    if (!connected || sending.has(s.id)) return;
    sending.add(s.id);
    s.mail = '';
    let mail = 'failed';
    try { mail = await emailReport(s.id); } catch (err) { console.error('Could not email the report:', err.message); }
    sending.delete(s.id);
    s.mail = mail;
    save();
    if (!state.open) renderHome();
    else if (cur() === s) { renderReport(); app.querySelector('[data-focus]').focus({ preventScroll: true }); }
  }

  function renderReport() {
    const s = cur(), other = state.open === 'decision' ? 'skills' : 'decision';
    if (connected && !s.mail) deliver(s);
    const to = sentTo.has(s.id) ? `<strong>${esc(sentTo.get(s.id))}</strong>` : 'your email address';
    const [title, text] = !connected ? ['Your report is ready.', 'It will be emailed once Supabase is connected.'] : {
      '': ['Sending your report…', 'This takes a few seconds. Please keep this page open.'],
      sent: ['Your report is on its way.', `We’ve emailed it to ${to}. If you can’t find it in a few minutes, check your spam folder.`],
      used: ['You already have a report.', 'This number received a report for this test in the last 7 days, so we didn’t send another one.'],
      failed: ['We couldn’t email your report yet.', 'Your answers are saved. Please try again in a few minutes. If it still doesn’t work, please contact us.']
    }[s.mail];
    app.innerHTML = `${topBar()}
      ${connected ? '' : '<p class="test-preview">Preview: Supabase is not connected yet, so nothing was saved or emailed.</p>'}
      <div class="test-panel">
        <h2 class="test-heading" tabindex="-1" data-focus>${title}</h2>
        <p>${text}</p>
        ${s.mail === 'failed' ? '<div class="test-actions"><button type="button" class="test-btn" data-retry>Try again →</button></div>' : ''}
      </div>
      <div class="test-actions">
        <button type="button" class="test-btn secondary" data-other>${esc(TESTS[other].title)} →</button>
        <a class="test-btn secondary" href="contact.html">Let’s Talk ↗</a>
        <button type="button" class="test-link" data-again>Start again for another person</button>
      </div>`;
    wireTop();
    app.querySelector('[data-retry]')?.addEventListener('click', () => { s.mail = ''; show(); });
    app.querySelector('[data-other]').addEventListener('click', () => { state.open = other; show(); });
    app.querySelector('[data-again]').addEventListener('click', () => { state[state.open] = blank(); show(); });
  }

  show(false);
})();
