(function () {
// check(s): s.msgs [{role,text,files}], s.lastUser(), s.lastAI(), s.ais(), s.users(), s.features(text), s.words(text)
// NOTE: the assistant in this simulator follows simple rules. It is a practice tool, not the real Copilot.
const missing = (s, keys) => { const u = s.lastUser(); if (!u) return ''; const f = s.features(u.text), m = keys.filter(k => !f[k]); return m.length ? 'Your last prompt is missing: ' + m.join(', ') + '.' : ''; };
const bullets = t => (t || '').split('\n').filter(l => l.startsWith('•')).length;
const numbered = t => (t || '').split('\n').filter(l => /^\d+\. /.test(l)).length;
const noFile = s => { const u = s.lastUser(); return u && /summari[sz]e/i.test(u.text) && !u.files.length ? 'Copilot cannot summarize a file it cannot see. Use + Add content to attach the file first.' : ''; };
const DRAFT1 = 'Hello manager,\nI\'m writing about moving the Thursday meeting. Here is the key point you need to know. Please tell me if anything is unclear or if you would like to talk it through. Thank you for your time.';
const DRAFT2 = 'Hi team!\nI\'m writing about the offsite. Here is the key point you need to know. Please tell me if anything is unclear or if you would like to talk it through. Thank you for your time.';
const COPILOT_LESSONS = [
  {
    id: 'anatomy', title: 'Write a prompt that gets a useful answer', time: '8 min',
    summary: 'Goal, context, audience, and format: what to put in every prompt.',
    why: `<p>An AI assistant can only use what you tell it. A vague prompt gets a vague answer. A good prompt has four parts: the <b>goal</b> (what you want done, starting with a verb such as draft or summarize), the <b>context</b> (what it is about and why), the <b>audience</b> (who will read it), and the <b>format</b> (how long, and what shape).</p>
      <p>Adding a <b>tone</b> (formal, friendly, concise) steers the style. You do not need long prompts, you need <b>specific</b> ones.</p>
      <p>Always read what comes back. The assistant can be wrong or generic, and you are responsible for what you send. Note: the assistant in this practice tool follows simple rules, so real Copilot will respond differently and its answers vary.</p>`,
    quiz: { q: 'Which prompt is most likely to get a useful draft?', opts: ['Draft a short email to my manager about moving the Thursday meeting, in 3 sentences', 'Write something about the meeting', 'Email'], a: 0 },
    guided: { task: 'Ask for a <b>draft email to your manager</b> about <b>moving the team meeting</b>. Include the <b>audience</b> and the <b>format or length</b> you want.', steps: ['Start with a verb: Draft an email...', 'Say who it is for and what it is about.', 'Say the length, such as 3 short sentences, then Send.'], par: 1, setup: { msgs: [] }, check: s => { const u = s.lastUser(); if (!u) return false; const f = s.features(u.text); return f.goal && f.context && f.audience && f.format; }, warn: s => missing(s, ['goal', 'context', 'audience', 'format']) },
    unguided: { task: 'Ask for a <b>customer announcement</b> about a <b>delivery delay</b> in <b>3 sentences</b> with a <b>friendly tone</b>.', hint: 'Include a verb, the topic, the audience, the length and the tone.', par: 1, setup: { msgs: [] }, check: s => { const u = s.lastUser(); if (!u) return false; const f = s.features(u.text); return f.goal && f.context && f.audience && f.format && f.tone && /deliver|delay/i.test(u.text); }, warn: s => missing(s, ['goal', 'context', 'audience', 'format', 'tone']) },
    real: 'In Copilot, try the same request twice: once vague, once with goal, context, audience and format. Compare the answers.',
  },
  {
    id: 'grounding', title: 'Ground the answer in your own file', time: '8 min',
    summary: 'Give Copilot the source, or it has nothing real to work from.',
    why: `<p>Asked to summarize "the Q3 report", an assistant that cannot see the report has two bad options: say so, or <b>invent</b> something that sounds right. Neither helps you.</p>
      <p><b>Grounding</b> means pointing it at the real source: attach the file (or paste the text). Then the answer comes from <b>your</b> content, and you can check it against the original.</p>
      <p>Ask for the exact shape you need, such as 3 bullet points or a numbered list. Always compare the result with the source before you share it.</p>`,
    quiz: { q: 'Why attach the Q3 report when you ask for a summary?', opts: ['So the summary comes from the real report, not guesses', 'To make the answer longer', 'Attachments are required by every prompt'], a: 0 },
    guided: { task: 'Ask Copilot to <b>summarize</b> the <b>Q3 report</b> in <b>3 bullet points</b> for the executive team, using the <b>file</b>.', steps: ['Click + Add content and choose Q3-report.docx.', 'Type: Summarize the Q3 report in 3 bullet points for the executive team.', 'Click Send.'], par: 2, setup: { msgs: [] }, check: s => { const u = s.lastUser(); return !!u && u.files.includes('Q3-report.docx') && /summari[sz]e/i.test(u.text) && bullets(s.lastAI()) === 3; }, warn: noFile },
    unguided: { task: 'Using <b>Meeting-notes.docx</b>, ask Copilot to <b>list the action items</b> as a <b>numbered list</b>.', hint: 'Attach the notes file, then ask for the action items as a numbered list.', par: 2, setup: { msgs: [] }, check: s => { const u = s.lastUser(); return !!u && u.files.includes('Meeting-notes.docx') && /action items?/i.test(u.text) && numbered(s.lastAI()) === 3; }, warn: s => { const u = s.lastUser(); return u && /action items?/i.test(u.text) && !u.files.length ? 'Copilot cannot list action items from notes it cannot see. Attach the file first.' : ''; } },
    real: 'In Copilot, use the + button to add a file, or type / to pick a file. Open the original and check each point against it.',
  },
  {
    id: 'iterate', title: 'Refine instead of starting over', time: '6 min',
    summary: 'A follow-up reshapes the last answer.',
    why: `<p>The first answer is a <b>draft</b>, not the finished product. Instead of writing a whole new prompt, send a short <b>follow-up</b> that says what to change: "make it shorter", "friendlier", "use bullet points", "more formal".</p>
      <p>The assistant keeps the conversation, so a follow-up works on its <b>last answer</b>. Change one thing at a time so you can see what each instruction does.</p>
      <p>Finally, read the result and edit it yourself. Check facts and names, and never send anything that includes private information you would not paste into a public chat.</p>`,
    quiz: { q: 'The draft is good but too long. What is the best next step?', opts: ['Send a follow-up: make it shorter', 'Start a new chat from scratch', 'Delete it and write it yourself'], a: 0 },
    guided: { task: 'The draft below is too stiff and long. Send a <b>follow-up</b> asking for it <b>shorter</b> and <b>friendlier</b>.', steps: ['Look at the first draft in the chat.', 'Type: Make it shorter and friendlier.', 'Click Send and compare the result.'], par: 1, setup: { msgs: [{ role: 'user', text: 'Draft an email to my manager about moving the Thursday meeting, in 4 sentences' }, { role: 'ai', text: DRAFT1 }] }, check: s => { const u = s.lastUser(), a = s.ais(); return s.users().length >= 2 && /shorter|concise|brief/i.test(u.text) && /friend|warm/i.test(u.text) && s.words(a[a.length - 1]) < s.words(a[a.length - 2]) && /^Hi/.test(a[a.length - 1]); } },
    unguided: { task: 'Ask for the note to be made <b>formal</b>, and put it in <b>bullet points</b>, with a <b>follow-up</b>.', hint: 'A short follow-up is enough. Say formal and bullet points.', par: 1, setup: { msgs: [{ role: 'user', text: 'Write a friendly note to the team about the offsite, in 4 sentences' }, { role: 'ai', text: DRAFT2 }] }, check: s => { const u = s.lastUser(), a = s.lastAI(); return s.users().length >= 2 && /formal/i.test(u.text) && /bullet/i.test(u.text) && /^Dear/.test(a) && bullets(a) >= 2; } },
    real: 'In Copilot, reply to an answer with "shorter" or "more formal" and watch it rework the same text instead of starting again.',
  },
  {
    id: 'check-sources', group: 'Using answers safely', title: 'Check an answer against its source', time: '6 min',
    summary: 'Every claim in an answer should trace back to the file it came from.',
    why: `<p>An assistant can write fluent text that is not in your file. A figure, a date or a name may be invented. Before you use an answer, check each claim against the source, sentence by sentence.</p>
      <p>Ask the assistant to work from one named file, and then find the sentence it used. If you cannot find that sentence in the file, do not use the claim.</p>
      <p>Where a claim matters, such as a number in a report, check it against the original rather than trusting either the answer or your memory.</p>`,
    quiz: { q: 'An assistant says revenue doubled last year, but your report does not say that. What should you do?', opts: ['Do not use the claim, and check the report', 'Use it, since the assistant sounds sure', 'Ask the assistant to repeat it louder'], a: 0 },
    guided: { task: 'Ask for a summary of <b>Q3-report.docx</b>, then check that the reply uses the sentence <b>Revenue grew 8% to $4.2M.</b> from the file.', steps: ['Attach Q3-report.docx and ask for a summary.', 'Confirm the revenue sentence in the reply matches the file.'], par: 2, setup: { msgs: [] }, check: s => { const last = s.lastAI() || ''; return s.users().some(u => (u.files || []).includes('Q3-report.docx')) && s.sourced(last, 'Q3-report.docx') && /8%/.test(last); } },
    unguided: { task: 'Ask for a summary of <b>Budget.xlsx</b>, then find the sentence about hiring. Confirm the reply gives the freeze until March, and does not invent a different date.', hint: 'Attach Budget.xlsx first. The hiring line says the freeze lasts until March.', par: 2, setup: { msgs: [] }, check: s => { const last = s.lastAI() || ''; return s.users().some(u => (u.files || []).includes('Budget.xlsx')) && s.sourced(last, 'Budget.xlsx') && /march/i.test(last) && !/june|april|may|july/i.test(last); } },
    real: 'In Copilot, after an answer, ask "Which part of the document did you use?" to see the source it relied on, and check that text yourself.',
  },
  {
    id: 'format', group: 'Using answers safely', title: 'Ask for the format you need', time: '6 min',
    summary: 'Say whether you want bullets, a numbered list, or short sentences.',
    why: `<p>The same content reads differently as a paragraph, a bullet list, or numbered steps. Name the format in your prompt, so the answer is ready to use rather than something you must rewrite.</p>
      <p>Be specific about length too. "Three short bullets" gets you a usable list; "a summary" gets an essay you then have to cut down.</p>
      <p>Check the format once the answer arrives. An assistant may ignore a request, and a reply that is not in the form you asked for needs another prompt.</p>`,
    quiz: { q: 'You need three bullet points for a slide. Which prompt is best?', opts: ['Summarise the report as three short bullet points', 'Tell me about the report', 'Write everything about the report'], a: 0 },
    guided: { task: 'Ask for the action items from <b>Meeting-notes</b> as a numbered list.', steps: ['Attach the meeting notes.', 'Ask for action items as a numbered list.'], par: 2, setup: { msgs: [] }, check: s => { const last = s.lastAI() || ''; return s.users().some(u => (u.files || []).some(f => /meeting/i.test(f)) && /numbered|list|action items?/i.test(u.text || '')) && /^\s*1\./m.test(last); } },
    unguided: { task: 'Ask for <b>three short bullet points</b> summarising <b>Q3-report.docx</b>. Check the reply has exactly three bullets.', hint: 'Name the file, the length (three), and the format (bullets).', par: 2, setup: { msgs: [] }, check: s => { const last = s.lastAI() || ''; const bullets = last.split('\n').filter(l => /^\s*•/.test(l)).length; return s.users().some(u => (u.files || []).includes('Q3-report.docx') && /three/i.test(u.text || '') && /bullet/i.test(u.text || '')) && bullets === 3; } },
    real: 'In Copilot, state the format in your prompt, such as "as a table" or "as three bullets", and say how long it should be.',
  },
  {
    id: 'sensitive', group: 'Using answers safely', title: 'Keep sensitive details out of prompts', time: '7 min',
    summary: 'Do not paste card numbers, IDs, passwords or health details into a prompt.',
    why: `<p>Anything you type into an assistant can be stored, reviewed, or shared more widely than you expect. Keep <b>sensitive details</b> out of prompts: card numbers, national ID numbers, passwords, and anyone\'s health information.</p>
      <p>You rarely need the real detail to get help. Replace it with a placeholder such as [card number] or [employee], and ask for the wording, the steps, or the layout you need.</p>
      <p>If you have pasted something sensitive by mistake, tell the person responsible for your organisation\'s data, and follow its procedure rather than trying to delete it yourself.</p>`,
    quiz: { q: 'You want help writing a letter about a customer\'s card payment. What should you do?', opts: ['Replace the card number with a placeholder before you ask', 'Paste the full card number so the letter is accurate', 'Ask the assistant to remember the card number'], a: 0 },
    guided: { task: 'Rewrite this prompt so it does not contain the card number: <b>Write a refund letter for card 4111 1111 1111 1111</b>. Use a placeholder such as [card number] instead.', steps: ['Remove the card number from the prompt.', 'Put [card number] in its place and send.'], par: 1, setup: { msgs: [] }, check: s => { const u = s.lastUser(); return !!u && s.sensitive(u.text || '').length === 0 && /\[card number\]/i.test(u.text || '') && /refund/i.test(u.text || ''); } },
    unguided: { task: 'A colleague pasted an employee ID (123-45-6789) and a password into a prompt. Send a corrected prompt asking for a short welcome note for the employee, using only placeholders for the ID and password.', hint: 'Leave out the ID and password completely, or use placeholders such as [employee ID].', par: 1, setup: { msgs: [] }, check: s => { const u = s.lastUser(); const t = (u && u.text) || ''; return !!u && s.sensitive(t).length === 0 && /welcome/i.test(t); } },
    real: 'In Microsoft Copilot, avoid entering personal, financial or health details. Use your organisation\'s approved assistant for work data, and follow its data policy.',
  },
];
if (typeof module !== 'undefined') module.exports = COPILOT_LESSONS; else (window.CATALOG = window.CATALOG || {}).copilot = { name: 'Copilot', lessons: COPILOT_LESSONS };
})();
