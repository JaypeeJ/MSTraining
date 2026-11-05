(function () {
// check(s): s.comps [{id,title,items:[{id,text,done,assignee}]}], s.shared [ids], s.log [{a,ctx}], s.byTitle(t), s.item(comp, text)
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
];
if (typeof module !== 'undefined') module.exports = LOOP_LESSONS; else (window.CATALOG = window.CATALOG || {}).loop = { name: 'Loop', lessons: LOOP_LESSONS };
})();
