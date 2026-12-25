/* Private results page. The secret code comes from the end of the private link (#key=...)
   and is checked inside the database, so this file contains nothing secret.
   Everything people typed is added as plain text, never as HTML. */
(() => {
  const PAGE = 50;
  const $ = (id) => document.getElementById(id);
  const base = WK_CONFIG.supabaseUrl.trim().replace(/\/+$/, '');
  const apiKey = WK_CONFIG.supabaseKey.trim();
  const code = () => new URLSearchParams(location.hash.slice(1)).get('key') || '';
  const tabs = [...document.querySelectorAll('[data-test]')];
  let test = 'decision', rows = [], offset = 0, request = 0;

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter((c) => c != null));
    return node;
  }
  function message(text) {
    $('message').textContent = text;
    $('message').hidden = !text;
  }
  const when = (v) => new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const day = (v) => new Date(v + 'T00:00:00').toLocaleDateString('en-IN', { dateStyle: 'medium' });

  async function fetchPage() {
    const res = await fetch(`${base}/rest/v1/rpc/admin_assessment_results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: apiKey, ...(apiKey.startsWith('eyJ') ? { Authorization: 'Bearer ' + apiKey } : {}) },
      body: JSON.stringify({ p_code: code(), p_test: test, p_limit: PAGE, p_offset: offset }),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000)
    });
    if (!res.ok) throw new Error(res.status + ' ' + (await res.text()).slice(0, 300));
    return res.json(); // null when the code is wrong
  }

  async function load(fresh) {
    if (!base || !apiKey) return message('Supabase is not connected yet. Add your project details in js/config.js first.');
    if (!code()) return message('This link is incomplete. Please open the full private link.');
    const mine = ++request;
    if (fresh) { rows = []; offset = 0; $('list').replaceChildren(); $('more').hidden = true; }
    message('Loading…');
    $('more').disabled = true;
    let data;
    try { data = await fetchPage(); } catch (e) {
      if (mine !== request) return;
      console.error('Could not load results:', e.message);
      $('more').disabled = false;
      return message('The results couldn’t be loaded. Check your internet connection, then refresh the page.');
    }
    if (mine !== request) return; // a newer choice was made while this one was loading
    if (!data) { $('panel').hidden = true; return message('This link is not valid. Please open the full private link.'); }
    $('panel').hidden = false;
    tabs.forEach((t) => {
      const n = data.counts[t.dataset.test] || 0;
      t.querySelector('[data-count]').textContent = n === 1 ? '1 result' : n + ' results';
    });
    offset += data.rows.length;
    const seen = new Set(rows.map((r) => r.id));
    const added = data.rows.filter((r) => !seen.has(r.id));
    rows.push(...added);
    message(rows.length ? '' : 'Nobody has completed this test yet.');
    $('list').append(...added.map(card));
    $('more').hidden = offset >= (data.counts[test] || 0) || !data.rows.length;
    $('more').disabled = false;
  }

  const reportText = (r) => ({
    waiting: 'Not sent yet', sending: 'Being sent', failed: 'Could not be sent',
    sent: 'Emailed on ' + (r.report_sent_at ? when(r.report_sent_at) : '')
  }[r.report_status] || String(r.report_status));
  const fact = (label, value) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value }));

  function card(r) {
    const details = el('details', { className: 'more-info' }, el('summary', { textContent: 'Scores, description and answers' }));
    details.addEventListener('toggle', () => { if (details.children.length === 1) details.append(full(r)); }, { once: true });
    return el('article', { className: 'card' },
      el('div', { className: 'card-head' },
        el('div', {}, el('h2', { textContent: r.name }), el('p', { textContent: r.result })),
        el('p', { className: 'score', textContent: `${r.score} / ${r.out_of}` })),
      el('dl', {},
        fact('Email', r.email), fact('Mobile', r.mobile), fact('Date of birth', day(r.date_of_birth)),
        fact('Submitted', when(r.created_at)), fact('Report', reportText(r))),
      details);
  }

  function full(r) {
    const t = WK_TESTS.TESTS[r.test];
    const label = (v) => (t.options.find((o) => o.value === v) || { label: String(v) }).label;
    return el('div', { className: 'full' },
      el('h3', { textContent: 'Scores' }),
      el('ul', { className: 'scores' }, ...Object.entries(r.breakdown).map(([k, v]) => el('li', {}, el('span', { textContent: k }), el('strong', { textContent: String(v) })))),
      el('h3', { textContent: 'Description they received' }),
      ...String(r.description).split('\n\n').map((p) => el('p', { textContent: p })),
      el('h3', { textContent: 'Their answers' }),
      el('ol', { className: 'answers' }, ...r.answers.map((v, i) => el('li', {}, el('span', { textContent: `${i + 1}. ${t.questions[i] || ''}` }), el('strong', { textContent: label(v) })))));
  }

  tabs.forEach((t) => t.addEventListener('click', () => {
    if (t.dataset.test === test && rows.length) return;
    test = t.dataset.test;
    tabs.forEach((x) => x.setAttribute('aria-pressed', x === t));
    load(true);
  }));
  $('more').addEventListener('click', () => load(false));
  window.addEventListener('hashchange', () => load(true));
  load(true);
})();
