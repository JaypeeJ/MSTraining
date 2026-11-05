(function () {
// check(s): s.sent() sent messages, s.flagged() ids of flagged messages, s.msgs all messages
const ME_ = 'me@contoso.com', mail = (id, from, subject, o = {}) => ({ id, folder: 'inbox', from: from + '@contoso.com', to: o.to || [ME_], cc: o.cc || [], subject, body: o.body || 'Hello', attach: !!o.attach, read: false });
const A = n => n + '@contoso.com', same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const SEARCH_SET = [mail('m1', 'ben', 'Team lunch'), mail('m2', 'ben', 'Invoice 4821', { attach: 1 }), mail('m3', 'ana', 'Invoice 4822', { attach: 1 }), mail('m4', 'ben', 'Weekly notes'), mail('m5', 'cy', 'Invoice 4823'), mail('m6', 'ben', 'Contract draft', { attach: 1 }), mail('m7', 'ana', 'Holiday dates'), mail('m8', 'ben', 'Photos', { attach: 1 })];
const OUTLOOK_LESSONS = [
  {
    id: 'compose', title: 'Write and send an email', time: '5 min',
    summary: 'To, Cc and Bcc, and why the subject line matters.',
    why: `<p><b>To</b> is for the people who must act. <b>Cc</b> is for people who only need to know. <b>Bcc</b> hides recipients from each other, so use it when people should not see one another's addresses.</p>
      <p>The <b>subject</b> is what people scan and what search finds later. Say what the message is and what you need, such as "Budget approval needed by Friday".</p>
      <p>Start a message with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd> and send it with <kbd>Ctrl</kbd>+<kbd>Enter</kbd>.</p>`,
    quiz: { q: 'You email 30 customers who should not see each other\'s addresses. Which field do you use?', opts: ['Bcc', 'To', 'Cc'], a: 0 },
    guided: { task: 'Send an email <b>To</b> ben@contoso.com, <b>Cc</b> ana@contoso.com, with the subject <b>Budget approval needed</b> and a short message.', steps: ['Click New Email (or Ctrl+Shift+M).', 'Fill in To, Cc, Subject and the message.', 'Click Send (or Ctrl+Enter).'], par: 2, setup: { msgs: [mail('m1', 'ana', 'Welcome')] }, check: s => { const m = s.sent()[0]; return s.sent().length === 1 && same(m.to, [A('ben')]) && same(m.cc, [A('ana')]) && m.subject.trim().toLowerCase() === 'budget approval needed' && m.body.trim().length > 0; } },
    unguided: { task: 'Email <b>ana@contoso.com</b> with <b>ben@contoso.com</b> and <b>cy@contoso.com</b> in <b>Bcc</b>. Subject: <b>Launch date</b>, with a short message.', hint: 'Use the Bcc box so Ben and Cy are hidden from each other.', par: 2, setup: { msgs: [mail('m1', 'ana', 'Welcome')] }, check: s => { const m = s.sent()[0]; return s.sent().length === 1 && same(m.to, [A('ana')]) && same(m.bcc, [A('ben'), A('cy')]) && m.subject.trim().toLowerCase() === 'launch date' && m.body.trim().length > 0; } },
    real: 'In Outlook, press Ctrl+Shift+M for a new message. If you cannot see Bcc, open Options > Show Bcc.',
  },
  {
    id: 'reply', title: 'Reply versus Reply All', time: '6 min',
    summary: 'Who actually receives your answer, and the mistake to avoid.',
    why: `<p><b>Reply</b> goes to the sender only. <b>Reply All</b> goes to everyone on the original <b>To</b> and <b>Cc</b> lines.</p>
      <p>The rule: Reply All only when everyone on the thread needs your answer. Otherwise you fill other people's inboxes, or send private remarks to a large group.</p>
      <p>Always look at the recipient boxes before you send. Shortcuts: <kbd>Ctrl</kbd>+<kbd>R</kbd> replies and <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd> replies to all.</p>`,
    quiz: { q: 'Ana emails you and cc\'s Ben and Cy to ask about lunch. You only want to answer Ana. Which do you use?', opts: ['Reply', 'Reply All', 'Forward'], a: 0 },
    guided: { task: 'Answer <b>Ana only</b>: reply with a short yes, without sending it to Ben or Cy.', steps: ['Click the message "Lunch Friday?".', 'Click Reply (or Ctrl+R).', 'Type your answer and click Send.'], par: 2, setup: { msgs: [mail('m1', 'ana', 'Lunch Friday?', { cc: [A('ben'), A('cy')], body: 'Are you free?' })] }, check: s => s.sent().length === 1 && same(s.sent()[0].to, [A('ana')]) && s.sent()[0].cc.length === 0 && /^re:/i.test(s.sent()[0].subject) && s.sent()[0].body.trim().length > 0, warn: s => s.sent().some(m => m.cc.length || m.to.length > 1) ? 'That went to more people than Ana. Reply goes to the sender only. Reply All goes to everyone.' : '' },
    unguided: { task: 'Cy asked everyone to vote. <b>Everyone on the thread</b> needs your answer: reply with <b>Option B</b>.', hint: 'Select the message and use Reply All. Check that Cy, Ana and Ben are all included.', par: 2, setup: { msgs: [mail('m1', 'cy', 'Venue vote', { to: [ME_, A('ana')], cc: [A('ben')], body: 'Option A or B?' })] }, check: s => { const m = s.sent()[0]; return s.sent().length === 1 && [A('cy'), A('ana'), A('ben')].every(a => m.to.includes(a) || m.cc.includes(a)) && /option b/i.test(m.body); } },
    real: 'In Outlook, hover over the Reply All button before clicking, and check the To and Cc boxes before you send.',
  },
  {
    id: 'search-flag', title: 'Search and flag', time: '6 min',
    summary: 'Find one message among many with search operators.',
    why: `<p>Scrolling does not scale. <b>Search</b> narrows the list, and <b>operators</b> make it precise. You can combine them with spaces.</p>
      <p><code>from:ben</code> filters by sender, <code>subject:invoice</code> by subject, and <code>hasattachments:yes</code> by attachment. Each extra operator narrows the result further.</p>
      <p>A <b>flag</b> marks a message for follow-up so it does not get lost. Search first, then act on the one message that is left.</p>`,
    quiz: { q: 'What does the search "from:ben hasattachments:yes" show?', opts: ['Only Ben\'s messages that have attachments', 'All of Ben\'s messages and all messages with attachments', 'Messages Ben has not read'], a: 0 },
    guided: { task: 'Flag the email from <b>Ben</b> with <b>invoice</b> in the subject that has an <b>attachment</b>.', steps: ['Type from:ben hasattachments:yes subject:invoice in the search box and press Enter.', 'Click the one message that is left.', 'Click Flag.'], par: 2, setup: { msgs: SEARCH_SET }, check: s => same(s.flagged(), ['m2']) },
    unguided: { task: 'Flag the <b>invoice</b> email from <b>Cy</b>.', hint: 'Search with from: and subject:, then flag the result.', par: 2, setup: { msgs: SEARCH_SET }, check: s => same(s.flagged(), ['m5']) },
    real: 'In Outlook, click the search box and type from: to see a list of suggestions. Operators work the same way there.',
  },
];
if (typeof module !== 'undefined') module.exports = OUTLOOK_LESSONS; else (window.CATALOG = window.CATALOG || {}).outlook = { name: 'Outlook', lessons: OUTLOOK_LESSONS };
})();
