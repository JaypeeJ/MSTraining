(function () {
// check(s): s.meta (title), s.items [{id,type,text,options,required,long,levels}], s.settings {orgOnly,onePerPerson,closeDate}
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
];
if (typeof module !== 'undefined') module.exports = FORMS_LESSONS; else (window.CATALOG = window.CATALOG || {}).forms = { name: 'Forms', lessons: FORMS_LESSONS };
})();
