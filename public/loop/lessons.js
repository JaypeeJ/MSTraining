(function () {
// check(s): s.comps [{id,title,items:[{id,text,done,assignee,due?}]}], s.shared [ids], s.log [{a,ctx}], s.byTitle(t), s.item(comp, text), s.progress(id)
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const L2 = [{ title: 'Launch tasks', items: ['Draft email', 'Review deck'] }];
const LOOP_LESSONS = [
  {
    id: 'component', title: 'Create a Loop component', time: '5 min',
    summary: 'A small piece of content you can drop anywhere.',
    why: `<p>A <b>Loop component</b> is a small, live piece of content such as a task list, a table or a checklist. Unlike a document, it is meant to be <b>dropped into other places</b> (a page, a chat, an email) and edited there.</p>
      <p>Start by adding the component and giving it a <b>clear title</b>, because it will appear on its own in other apps and people need to know what it is. Then add its items.</p>
      <p>Keep a component to one purpose. A task list for one launch is easier to share and keep up to date than a list of everything.</p>`,
    quiz: { q: 'What is a Loop component?', opts: ['A small live block of content you can place in different apps', 'A type of email folder', 'A shortcut to a document'], a: 0 },
    guided: { task: 'Add a <b>Task list</b> titled <b>Launch tasks</b> with the items <b>Draft email</b> and <b>Review deck</b>.', steps: ['Click + Task list.', 'Replace the title with Launch tasks.', 'Type each item and press Enter.'], par: 4, setup: { comps: [] }, check: s => { const c = s.byTitle('Launch tasks'); return !!c && eq(c.items.map(i => i.text), ['Draft email', 'Review deck']); } },
    unguided: { task: 'Add a <b>Task list</b> titled <b>Event checklist</b> with <b>Book venue</b>, <b>Send invites</b> and <b>Order food</b>.', hint: 'Title first, then one item per Enter.', par: 5, setup: { comps: [] }, check: s => { const c = s.byTitle('Event checklist'); return !!c && eq(c.items.map(i => i.text), ['Book venue', 'Send invites', 'Order food']); } },
    real: 'In Loop, open a workspace and a page, type / to insert a component, and choose Task list.',
  },
  {
    id: 'live-sync', title: 'One component, shown everywhere', time: '6 min',
    summary: 'A shared component is the same object, not a copy.',
    why: `<p>When you share a Loop component into a chat, you are <b>not</b> sending a copy. The chat and the page show the <b>same live object</b>. A change made in either place appears in both straight away.</p>
      <p>That is the point: nobody has to ask "is this the latest version?", because there is only one version. It also means you should be careful. A change made in the chat changes the page too.</p>
      <p>Use components for things that change often and are used by several people, such as task lists and agendas.</p>`,
    quiz: { q: 'You tick an item on a component shared in a chat. What happens on the original page?', opts: ['The item is ticked there too, because it is one live component', 'Nothing, the chat holds a copy', 'The page asks you to approve it'], a: 0 },
    guided: { task: '<b>Copy the task list to the Teams chat</b>, then tick <b>Draft email</b> <b>from the chat copy</b>. Check the page shows it ticked too.', steps: ['Click Copy to Teams chat under the list.', 'In the Teams chat panel, tick Draft email.', 'Look at the page: it is ticked there too.'], par: 2, setup: { comps: L2 }, check: s => { const c = s.byTitle('Launch tasks'); return !!c && s.shared.includes(c.id) && !!s.item(c, 'Draft email').done && s.log.some(l => l.a === 'toggle' && l.ctx === 'chat'); } },
    unguided: { task: 'Share <b>Agenda</b> to the chat, then add the item <b>Budget review</b> <b>from the chat copy</b>.', hint: 'Use the Add an item box in the Teams chat panel.', par: 2, setup: { comps: [{ title: 'Agenda', items: ['Intro'] }] }, check: s => { const c = s.byTitle('Agenda'); return !!c && s.shared.includes(c.id) && !!s.item(c, 'Budget review') && s.log.some(l => l.a === 'add' && l.ctx === 'chat'); } },
    real: 'In Loop, click Copy component, paste it into a Teams chat, and edit it there. Then reopen the Loop page and see the change.',
  },
  {
    id: 'assign', title: 'Assign items in a component', time: '5 min',
    summary: 'Make each item someone\'s job.',
    why: `<p>An item with no owner is just a wish. In a task list component you can <b>assign</b> each item to a person, so it is clear who is doing what.</p>
      <p>Assign when the work is handed out, and tick items as they are <b>done</b>. Because the component is live, everybody sees the owners and the progress without a status meeting.</p>
      <p>One owner per item works best. Two owners often means neither acts.</p>`,
    quiz: { q: 'How many owners should one task item have?', opts: ['One, so it is clear who acts', 'As many as possible', 'None, assign the whole list'], a: 0 },
    guided: { task: 'Assign <b>Review deck</b> to <b>Ben</b> and tick <b>Draft email</b> as done.', steps: ['Choose Ben in the Assign box next to Review deck.', 'Tick Draft email.'], par: 2, setup: { comps: L2 }, check: s => { const c = s.byTitle('Launch tasks'); return s.item(c, 'Review deck').assignee === 'Ben' && !!s.item(c, 'Draft email').done; } },
    unguided: { task: 'Assign <b>Book venue</b> to <b>Ana</b> and <b>Send invites</b> to <b>Cy</b>.', hint: 'Use the Assign box beside each item.', par: 2, setup: { comps: [{ title: 'Event checklist', items: ['Book venue', 'Send invites', 'Order food'] }] }, check: s => { const c = s.byTitle('Event checklist'); return s.item(c, 'Book venue').assignee === 'Ana' && s.item(c, 'Send invites').assignee === 'Cy' && s.item(c, 'Order food').assignee === ''; } },
    real: 'In Loop, type @ followed by a name inside a task list item to assign it, and add a due date from the item menu.',
  },
  {
    id: 'due-dates', group: 'Keeping components current', title: 'Give shared items a due date', time: '6 min',
    summary: 'A due date on an item shows the deadline wherever the list appears.',
    why: `<p>A shared task list is only useful if people know when things are needed. A <b>due date</b> on each item shows the deadline in the list, so everyone who sees the component sees the same date.</p>
      <p>Put the date on the item, not in its text. "Send invites (by 1 Dec)" cannot be sorted or checked, while a real due date can. Keep dates in one format, so everyone reads them the same way.</p>
      <p>Review the dates when the plan changes. A date that is no longer true is worse than none, because people still act on it.</p>`,
    quiz: { q: 'Where should a deadline for a shared task go?', opts: ['As the due date on that item', 'Typed into the item text', 'In a separate message nobody reads'], a: 0 },
    guided: { task: 'Give <b>Send invites</b> the due date <b>2026-12-01</b>, so the deadline shows on the list.', steps: ['Open the Event checklist component.', 'Set the due date on Send invites to 2026-12-01.'], par: 1, setup: { comps: [{ title: 'Event checklist', items: ['Book venue', 'Send invites'] }] }, check: s => { const c = s.byTitle('Event checklist'); return !!c && s.item(c, 'Send invites').due === '2026-12-01' && !s.item(c, 'Book venue').due; } },
    unguided: { task: 'Set <b>Book venue</b> to be due <b>2026-11-28</b> and <b>Order food</b> to be due <b>2026-12-05</b>. Leave <b>Send invites</b> without a date.', hint: 'Each item has its own due date. Use the date format 2026-12-05.', par: 2, setup: { comps: [{ title: 'Event checklist', items: ['Book venue', 'Send invites', 'Order food'] }] }, check: s => { const c = s.byTitle('Event checklist'); return !!c && s.item(c, 'Book venue').due === '2026-11-28' && s.item(c, 'Order food').due === '2026-12-05' && !s.item(c, 'Send invites').due; } },
    real: 'In Loop, type / and choose Date, or add a due date to a task list item from its menu, so it shows wherever the component is shared.',
  },
  {
    id: 'progress', group: 'Keeping components current', title: 'Track progress across a shared list', time: '6 min',
    summary: 'See how many items are done, without counting by eye.',
    why: `<p>A list of ten items where seven are ticked tells a reader how far the work has got. Count the progress honestly: done items out of all items, not just the ones you remember.</p>
      <p>Tick an item when it is actually done, not when it is started. A list that shows 100% while a step is still open gives a false sense that the work is finished.</p>
      <p>When you remove an item because it no longer applies, the progress recalculates. Check that the total you report still means what you intend.</p>`,
    quiz: { q: 'Your list has four items and you have ticked two. What progress should you report?', opts: ['50%, two of four done', '100%, because two are in hand', '2%, because the list is short'], a: 0 },
    guided: { task: 'Tick <b>Book venue</b> and <b>Send invites</b> in the Event checklist, so the component shows two of three done.', steps: ['Tick Book venue.', 'Tick Send invites.'], par: 2, setup: { comps: [{ title: 'Event checklist', items: ['Book venue', 'Send invites', 'Order food'] }] }, check: s => { const c = s.byTitle('Event checklist'); const p = s.progress(c.id); return p.done === 2 && p.total === 3 && p.pct === 67; } },
    unguided: { task: 'The Launch tasks list has four items and <b>Draft email</b> is no longer needed. Remove it, then tick the two remaining finished items so progress reads 100%.', hint: 'Remove the item that no longer applies, then tick the others. Progress uses the items left.', par: 4, setup: { comps: [{ title: 'Launch tasks', items: ['Draft email', 'Review deck', 'Book room', 'Send copy'] }] }, check: s => { const c = s.byTitle('Launch tasks'); const p = s.progress(c.id); return c.items.length === 3 && !c.items.some(i => i.text === 'Draft email') && p.pct === 100; } },
    real: 'In Loop, tick an item to mark it done. Progress shows on the component, so anyone who opens it sees how far the work has got.',
  },
  {
    id: 'tidy', group: 'Keeping components current', title: 'Remove what no longer applies', time: '5 min',
    summary: 'Take out items that are finished or no longer needed, so the list stays useful.',
    why: `<p>A shared list grows over time, and old items crowd out the ones that matter. Remove items that no longer apply, rather than leaving them ticked or ignored.</p>
      <p>Be careful with items someone else added. Check before you remove one, because it may still be needed. A quick note of what you removed and why saves a question later.</p>
      <p>Because a component is shared, a removal is seen everywhere the list appears. Do it with the same care you would give a change to a live document.</p>`,
    quiz: { q: 'An item on a shared list is no longer needed, but a colleague added it. What should you do first?', opts: ['Check with the colleague, then remove it', 'Remove it without checking', 'Leave it, because it is not yours'], a: 0 },
    guided: { task: 'Remove the item <b>Old venue quote</b> from the Event checklist. Leave the other items in place.', steps: ['Select Old venue quote.', 'Remove it from the list.'], par: 1, setup: { comps: [{ title: 'Event checklist', items: ['Book venue', 'Old venue quote', 'Send invites'] }] }, check: s => { const c = s.byTitle('Event checklist'); return c.items.length === 2 && !s.item(c, 'Old venue quote') && !!s.item(c, 'Book venue') && !!s.item(c, 'Send invites'); } },
    unguided: { task: 'Remove the two items marked as finished in the Launch tasks list (<b>Draft email</b> and <b>Review deck</b>, both ticked). Keep <b>Book room</b>, which is not yet done.', hint: 'Remove only the two ticked items. Book room stays.', par: 2, setup: { comps: [{ title: 'Launch tasks', items: [{ text: 'Draft email', done: true }, { text: 'Review deck', done: true }, { text: 'Book room', done: false }] }] }, check: s => { const c = s.byTitle('Launch tasks'); return c.items.length === 1 && c.items[0].text === 'Book room'; } },
    real: 'In Loop, open the item menu and choose Delete. Removing an item from one copy of a shared component removes it from every copy.',
  },
];
if (typeof module !== 'undefined') module.exports = LOOP_LESSONS; else (window.CATALOG = window.CATALOG || {}).loop = { name: 'Loop', lessons: LOOP_LESSONS };
})();
