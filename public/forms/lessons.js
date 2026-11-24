(function () {
// check(s): s.meta, s.items [{id,type,text,options,required,long,levels,showIf?:{id,answer},correct?,points?}], s.settings, s.branch/s.setPoints/s.score/s.tally
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const opts = i => i.options.split('\n').map(x => x.trim()).filter(Boolean);
const of = (s, t) => s.items.filter(i => i.type === t);
const choice = (s, q, o) => of(s, 'choice').some(i => i.text.trim() === q && eq(opts(i), o) && i.required);
const scaleTrap = s => of(s, 'text').some(i => /satisf|rate|how (good|likely)/i.test(i.text)) ? 'A scale is easier to answer, and easier to analyse, as a Rating question than as free text.' : '';
const FORMS_LESSONS = [
  {
    id: 'build-form', title: 'Build a form with a required question', time: '6 min',
    summary: 'A clear title, a clear question, and answers people can pick.',
    why: `<p>A good form is quick to answer and easy to analyse. Start with a <b>title</b> that says what the form is for, because it is the first thing people read.</p>
      <p>Use a <b>Choice</b> question when there is a fixed set of answers. People pick instead of typing, so answers are consistent and can be counted. Put each option on its own line.</p>
      <p>Mark a question <b>Required</b> only when you cannot use the response without it. Too many required questions make people give up or guess.</p>`,
    quiz: { q: 'When is a Choice question better than a Text question?', opts: ['When there is a fixed set of answers you want to count', 'When you want long, detailed answers', 'When you do not know the possible answers'], a: 0 },
    guided: { task: 'Create a form titled <b>Event feedback</b> with a required <b>Choice</b> question <b>Which session did you attend?</b> and the options <b>Morning</b> and <b>Afternoon</b>.', steps: ['Type the form title.', 'Click Choice to add a question, then type the question.', 'Type the options, one per line, and tick Required.'], par: 5, setup: { meta: '', items: [] }, check: s => s.meta.trim().toLowerCase() === 'event feedback' && choice(s, 'Which session did you attend?', ['Morning', 'Afternoon']) },
    unguided: { task: 'Create a form titled <b>Lunch order</b> with a required Choice question <b>Pick a meal</b> and the options <b>Veg</b>, <b>Chicken</b> and <b>Fish</b>.', hint: 'Title first, then add a Choice question. One option per line, and tick Required.', par: 5, setup: { meta: '', items: [] }, check: s => s.meta.trim().toLowerCase() === 'lunch order' && choice(s, 'Pick a meal', ['Veg', 'Chicken', 'Fish']) },
    real: 'In Microsoft Forms, click Add new, choose Choice, and try the "Multiple answers" and "Required" switches at the bottom of the question.',
  },
  {
    id: 'question-types', title: 'Pick the right question type', time: '6 min',
    summary: 'A scale for ratings, free text for comments.',
    why: `<p>The question type decides what data you get back. A <b>Rating</b> question gives numbers you can average and compare. A <b>Text</b> question gives words, which are rich but slow to analyse.</p>
      <p>Ask for a number when you want a number: "How satisfied are you?" is a rating, not a text box. Keep <b>one</b> open comment question at the end for what you did not think to ask, and make it <b>optional</b> with <b>Long answer</b> turned on.</p>
      <p>Choose the number of rating levels once and keep them the same across forms so results can be compared.</p>`,
    quiz: { q: 'You want an average satisfaction score. Which question type gives you numbers to average?', opts: ['Rating', 'Text', 'Date'], a: 0 },
    guided: { task: 'Add a <b>Rating</b> question <b>How satisfied are you?</b> (5 levels) and an optional <b>long Text</b> question <b>Any other comments?</b>', steps: ['Click Rating and type the question.', 'Click Text and type the question.', 'Turn on Long answer and leave Required off.'], par: 5, setup: { meta: 'Course feedback', items: [] }, check: s => of(s, 'rating').some(i => i.text.trim() === 'How satisfied are you?' && i.levels === '5') && of(s, 'text').some(i => i.text.trim() === 'Any other comments?' && i.long && !i.required), warn: scaleTrap },
    unguided: { task: 'Add a <b>Rating</b> question <b>Rate the speaker</b> with <b>10 levels</b>, and a <b>long Text</b> question <b>What should we improve?</b> that is not required.', hint: 'Change the rating levels to 10. Long answer on, Required off.', par: 6, setup: { meta: 'Talk feedback', items: [] }, check: s => of(s, 'rating').some(i => i.text.trim() === 'Rate the speaker' && i.levels === '10') && of(s, 'text').some(i => i.text.trim() === 'What should we improve?' && i.long && !i.required), warn: scaleTrap },
    real: 'In Microsoft Forms, add a Rating question and switch between stars and numbers, then look at how the Responses tab summarises it.',
  },
  {
    id: 'settings', title: 'Control who can respond', time: '5 min',
    summary: 'Restrict, limit duplicates, and set a close date before sharing.',
    why: `<p>Before you share a form, decide <b>who</b> may answer. "Only people in my organization" keeps internal feedback internal. A public form can be answered by anyone with the link, so only collect what you are happy to receive from strangers.</p>
      <p>Turn on <b>one response per person</b> when duplicates would skew the results, such as votes or sign-ups. It works by asking people to sign in.</p>
      <p>Set a <b>close date</b> so the form stops accepting answers when the decision is made, instead of collecting data nobody will read.</p>`,
    quiz: { q: 'You are collecting votes and each person should vote once. What do you turn on?', opts: ['One response per person', 'Required on every question', 'Long answer'], a: 0 },
    guided: { task: 'Keep the form <b>inside the organization</b>, allow <b>one response per person</b>, and close it on <b>2026-12-31</b>.', steps: ['Leave "Only people in my organization" ticked.', 'Tick One response per person.', 'Set the Close date.'], par: 2, setup: { meta: 'Course feedback', items: [{ type: 'rating', text: 'How satisfied are you?', levels: '5' }], settings: { orgOnly: true, onePerPerson: false, closeDate: '' } }, check: s => s.settings.orgOnly && s.settings.onePerPerson && s.settings.closeDate === '2026-12-31' },
    unguided: { task: 'Make this a <b>public survey</b> (anyone can respond), with <b>one response per person</b>, closing on <b>2027-01-31</b>.', hint: 'Untick the organization-only option, then the other two settings.', par: 3, setup: { meta: 'Neighbourhood survey', items: [{ type: 'rating', text: 'How safe do you feel?', levels: '5' }], settings: { orgOnly: true, onePerPerson: false, closeDate: '' } }, check: s => !s.settings.orgOnly && s.settings.onePerPerson && s.settings.closeDate === '2027-01-31' },
    real: 'In Microsoft Forms, open the three-dot menu, choose Settings, and look at who can fill out the form and the start and end dates.',
  },
  {
    id: 'branching', group: 'Smarter forms', title: 'Ask follow-up questions only when they apply', time: '7 min',
    summary: 'Show a question only to the people it is for.',
    why: `<p>Not every question suits everyone. If someone says they do not use a tool, asking which features they use is confusing and wastes their time. <b>Branching</b> shows a follow-up question only when an earlier answer makes it relevant.</p>
      <p>Build it in two steps: write the question that decides the path (a Choice question), then the follow-up, and make the follow-up appear only for the answer that needs it. Keep the number of branches small so the form stays easy to finish.</p>
      <p>Test each path yourself. A follow-up that never appears, or appears for the wrong answer, is a silent error that only shows up in the results.</p>`,
    quiz: { q: 'You want to ask which features someone uses only if they say they use Excel. What do you set up?', opts: ['A follow-up question that shows only when the answer is Yes', 'A required question on every page', 'A second form for Excel users'], a: 0 },
    guided: { task: 'Add a follow-up question <b>Which features do you use?</b> that appears only when someone answers <b>Yes</b> to <b>Do you use Excel?</b>.', steps: ['Click the follow-up question, then choose the question it depends on.', 'Choose Yes as the answer that shows it.'], par: 1, setup: { meta: 'Software survey', items: [{ id: 1, type: 'choice', text: 'Do you use Excel?', options: 'Yes\nNo', required: true }, { id: 2, type: 'text', text: 'Which features do you use?', long: false, required: false }] }, check: s => { const f = s.get(2); return !!f && !!f.showIf && f.showIf.id === 1 && f.showIf.answer === 'Yes' && s.visible(f, { 1: 'Yes' }) && !s.visible(f, { 1: 'No' }); } },
    unguided: { task: 'Make <b>Describe your project</b> appear only when someone answers <b>Yes</b> to <b>Are you working on a project?</b>. Leave the other question always visible.', hint: 'Set the follow-up to depend on the Yes/No question, with Yes as the answer that shows it.', par: 1, setup: { meta: 'Team check-in', items: [{ id: 1, type: 'choice', text: 'Are you working on a project?', options: 'Yes\nNo', required: true }, { id: 2, type: 'text', text: 'Describe your project', long: true, required: false }, { id: 3, type: 'text', text: 'Any comments?', long: true, required: false }] }, check: s => { const d = s.get(2), c = s.get(3); return !!d && !!d.showIf && d.showIf.id === 1 && d.showIf.answer === 'Yes' && !c.showIf; } },
    real: 'In Microsoft Forms, open a Choice question and use Add branching, then choose which question to go to for each answer.',
  },
  {
    id: 'quiz', group: 'Smarter forms', title: 'Make a quiz with points', time: '7 min',
    summary: 'Mark the right answer and give points, so the form scores itself.',
    why: `<p>A <b>quiz</b> checks what people know. Mark one answer as <b>correct</b> and give it points. The form adds up each respondent's score automatically, so you can see results without marking anything by hand.</p>
      <p>Make wrong answers plausible. An obviously silly option teaches nothing. Give each question a sensible number of points, and keep the total easy to explain.</p>
      <p>Decide before you share whether people see their score, and whether they can retake the quiz.</p>`,
    quiz: { q: 'You want the form to mark answers automatically. What do you set on each question?', opts: ['The correct answer and its points', 'A password for each question', 'A long text answer box'], a: 0 },
    guided: { task: 'Make <b>Which tool sends email?</b> a quiz question: the correct answer is <b>Outlook</b>, worth <b>2</b> points.', steps: ['Click the question and set it as a quiz question.', 'Choose Outlook as the correct answer and set the points to 2.'], par: 2, setup: { meta: 'Office quiz', items: [{ id: 1, type: 'choice', text: 'Which tool sends email?', options: 'Excel\nOutlook\nPowerPoint', required: true }] }, check: s => { const q = s.get(1); return !!q && q.correct === 'Outlook' && q.points === 2 && s.score({ 1: 'Outlook' }) === 2 && s.score({ 1: 'Excel' }) === 0; } },
    unguided: { task: 'Make <b>Which file type is a spreadsheet?</b> worth <b>3</b> points with the correct answer <b>.xlsx</b>, and <b>What does PDF stand for?</b> worth <b>1</b> point with the correct answer <b>Portable Document Format</b>. A respondent who gets both right should score 4.', hint: 'Set each question\'s correct answer and points separately. The score is the sum.', par: 3, setup: { meta: 'File formats quiz', items: [{ id: 1, type: 'choice', text: 'Which file type is a spreadsheet?', options: '.docx\n.xlsx\n.pptx', required: true }, { id: 2, type: 'choice', text: 'What does PDF stand for?', options: 'Portable Document Format\nPersonal Data File', required: true }] }, check: s => { const a = s.get(1), b = s.get(2); return !!a && !!b && a.correct === '.xlsx' && a.points === 3 && b.correct === 'Portable Document Format' && b.points === 1 && s.score({ 1: '.xlsx', 2: 'Portable Document Format' }) === 4; } },
    real: 'In Microsoft Forms, switch the form to Quiz mode in Settings, then set the correct answers and points on each question.',
  },
  {
    id: 'results', group: 'Smarter forms', title: 'Read the results and act on them', time: '6 min',
    summary: 'Count the answers and decide what to do next.',
    why: `<p>A form is only useful if you read its results. For a choice question, count how many people picked each answer. The numbers show what people think, and the gap between answers shows where to act.</p>
      <p>Be careful with small numbers. Ten responses can swing a lot from one person, so describe a result honestly, such as "most people chose Yes", rather than stating a precise percentage you cannot support.</p>
      <p>Write down the decision a result supports. If the answer does not change what you do, the question may not have been worth asking.</p>`,
    quiz: { q: 'Out of 3 responses, 2 chose Yes and 1 chose No. What is the honest summary?', opts: ['Most people chose Yes, but it is a small sample', 'Exactly 67% of everyone chose Yes', 'Nobody agreed with the question'], a: 0 },
    guided: { task: 'Count the responses to <b>Do you use Excel?</b>. Yes: 3 people, No: 1 person. Record the summary <b>Most use Excel</b> on the form.', steps: ['Open the Responses tab and find the Yes and No counts.', 'Type Most use Excel in the summary note.'], par: 1, setup: { meta: 'Software survey', items: [{ id: 1, type: 'choice', text: 'Do you use Excel?', options: 'Yes\nNo', required: true }], responses: [{ 1: 'Yes' }, { 1: 'Yes' }, { 1: 'Yes' }, { 1: 'No' }], summary: '' }, check: s => { const t = s.tally(1, s.responses); return t.Yes === 3 && t.No === 1 && /most use excel/i.test(s.summary || ''); } },
    unguided: { task: 'Tally the answers to <b>Would you attend?</b> from the responses (Yes: 2, Maybe: 2, No: 1), and write the honest summary <b>No clear majority yet</b>.', hint: 'Count each option. When two options are tied, a clear majority does not exist.', par: 1, setup: { meta: 'Event survey', items: [{ id: 1, type: 'choice', text: 'Would you attend?', options: 'Yes\nMaybe\nNo', required: true }], responses: [{ 1: 'Yes' }, { 1: 'Yes' }, { 1: 'Maybe' }, { 1: 'Maybe' }, { 1: 'No' }], summary: '' }, check: s => { const t = s.tally(1, s.responses); return t.Yes === 2 && t.Maybe === 2 && t.No === 1 && /no clear majority/i.test(s.summary || ''); } },
    real: 'In Microsoft Forms, open the Responses tab to see a summary chart for each question, and use the Excel export to analyse the data further.',
  },
];
if (typeof module !== 'undefined') module.exports = FORMS_LESSONS; else (window.CATALOG = window.CATALOG || {}).forms = { name: 'Forms', lessons: FORMS_LESSONS };
})();
