(function () {
// check(s): s.tasks [{id,title,bucket,assignee,progress,priority,due,checks?:[{text,done}],labels?:[]}], s.byTitle(title), s.filter(f,today)
const urgentTrap = s => s.tasks.filter(t => t.priority === 'Urgent').length > 1 ? 'If everything is Urgent, nothing stands out. Keep Urgent for the one task that cannot wait.' : '';
const PLANNER_LESSONS = [
  {
    id: 'add-assign', title: 'Add tasks and assign them', time: '5 min',
    summary: 'A task with no owner is a task nobody does.',
    why: `<p>Planner is a <b>board</b>. Each column is a <b>bucket</b>, a stage or category such as To do, Doing and Done. Each card is a <b>task</b>.</p>
      <p>Add a task by typing its title in the bucket where it belongs. Keep titles short and starting with a verb ("Write brief"), so anyone can see what has to happen.</p>
      <p>Then <b>assign</b> it. A task with no owner is a task nobody does. Open the card to choose who is responsible.</p>`,
    quiz: { q: 'Why assign every task to a person?', opts: ['So someone is clearly responsible for it', 'To change its colour', 'Planner will not save it otherwise'], a: 0 },
    guided: { task: 'Add the task <b>Write brief</b> in <b>To do</b> and assign it to <b>Ana</b>.', steps: ['Type the title in the To do box and press Enter.', 'Click the new card.', 'Choose Ana under Assigned to and click Save.'], par: 2, setup: { tasks: [] }, check: s => { const t = s.byTitle('Write brief'); return !!t && t.bucket === 'To do' && t.assignee === 'Ana'; } },
    unguided: { task: 'Add <b>Book catering</b> in <b>Doing</b> and assign it to <b>Ben</b>.', hint: 'Type in the Doing bucket, then open the card.', par: 2, setup: { tasks: [] }, check: s => { const t = s.byTitle('Book catering'); return !!t && t.bucket === 'Doing' && t.assignee === 'Ben'; } },
    real: 'In Planner, click Add task under a bucket, type a title, then click the task to set Assign, Due date and more.',
  },
  {
    id: 'progress', title: 'Track progress with buckets and status', time: '5 min',
    summary: 'Status and bucket should always tell the same story.',
    why: `<p>Every task has a <b>progress</b> status: Not started, In progress or Completed. The <b>bucket</b> shows where the task sits in your process. They should agree: a Completed task belongs in Done.</p>
      <p>When status and bucket disagree, the board lies. A card marked Completed but still under Doing makes the team think work is open.</p>
      <p>Update both together. You can drag a card to a new bucket, or open it and change the progress and the bucket in one save.</p>`,
    quiz: { q: 'A task is finished. What should you update?', opts: ['Progress to Completed, and move it to Done', 'Only its colour', 'Nothing, Planner updates it'], a: 0 },
    guided: { task: '<b>Draft email</b> is finished. Mark it <b>Completed</b> and move it to <b>Done</b>.', steps: ['Click the Draft email card.', 'Set Progress to Completed and Bucket to Done.', 'Click Save.'], par: 1, setup: { tasks: [{ title: 'Draft email', bucket: 'Doing', progress: 'In progress' }, { title: 'Review deck', bucket: 'To do' }] }, check: s => { const d = s.byTitle('Draft email'), r = s.byTitle('Review deck'); return d.progress === 'Completed' && d.bucket === 'Done' && r.bucket === 'To do' && r.progress === 'Not started'; } },
    unguided: { task: '<b>Review deck</b> has started. Set it to <b>In progress</b> and move it to <b>Doing</b>. Leave the others alone.', hint: 'Open the card and change Progress and Bucket, then Save.', par: 1, setup: { tasks: [{ title: 'Draft email', bucket: 'Doing', progress: 'In progress' }, { title: 'Review deck', bucket: 'To do' }, { title: 'Send report', bucket: 'To do' }] }, check: s => { const r = s.byTitle('Review deck'), x = s.byTitle('Send report'), d = s.byTitle('Draft email'); return r.progress === 'In progress' && r.bucket === 'Doing' && x.bucket === 'To do' && x.progress === 'Not started' && d.bucket === 'Doing'; } },
    real: 'In Planner, drag a card between buckets, and open it to change Progress. Try the Charts view to see progress by bucket.',
  },
  {
    id: 'priority-due', title: 'Set priority and due dates', time: '5 min',
    summary: 'Use priority sparingly, and give real work a real date.',
    why: `<p>A <b>due date</b> turns a wish into a commitment, and Planner can show what is late. Add one to every task that matters.</p>
      <p><b>Priority</b> (Low, Medium, Important, Urgent) says what to do first. It only works if it is used <b>sparingly</b>: if everything is Urgent, nothing is.</p>
      <p>Set priority and due date together when you open the card, and check them against the other tasks on the board.</p>`,
    quiz: { q: 'What goes wrong if you mark every task Urgent?', opts: ['Nothing stands out, so priority stops helping', 'The tasks are deleted', 'The due dates are removed'], a: 0 },
    guided: { task: 'Make <b>Launch page</b> <b>Urgent</b>, due <b>2026-11-15</b>. Leave the other task alone.', steps: ['Click the Launch page card.', 'Set Priority to Urgent and the Due date.', 'Click Save.'], par: 1, setup: { tasks: [{ title: 'Launch page', bucket: 'Doing' }, { title: 'Update FAQ', bucket: 'To do' }] }, check: s => { const t = s.byTitle('Launch page'), f = s.byTitle('Update FAQ'); return t.priority === 'Urgent' && t.due === '2026-11-15' && f.priority === 'Medium' && f.due === ''; }, warn: urgentTrap },
    unguided: { task: 'Make <b>Send invoice</b> <b>Important</b>, due <b>2026-12-01</b>, and assign it to <b>Ben</b>.', hint: 'One card, one Save: priority, due date and assignee together.', par: 1, setup: { tasks: [{ title: 'Send invoice', bucket: 'To do' }, { title: 'Update FAQ', bucket: 'To do' }] }, check: s => { const t = s.byTitle('Send invoice'); return t.priority === 'Important' && t.due === '2026-12-01' && t.assignee === 'Ben'; }, warn: urgentTrap },
    real: 'In Planner, open a task and use Priority and Due date. Then use Group by on the board to group by Priority or Due date.',
  },
  {
    id: 'checklists', group: 'Working the board', title: 'Break work into a checklist', time: '6 min',
    summary: 'Sub-steps show partial progress, and finish the task when they are all done.',
    why: `<p>A big task such as "Launch the campaign" is hard to move forward. A <b>checklist</b> breaks it into smaller steps, so you can see how far along it is and what is next.</p>
      <p>Tick items as they are done. Planner moves the task to <b>In progress</b> as soon as one item is ticked, and to <b>Completed</b> when every item is ticked. You do not have to update the status by hand.</p>
      <p>Keep items concrete ("Draft the email"), not vague ("Work on email"). A vague item is never finished, and the checklist stops being useful.</p>`,
    quiz: { q: 'A task has three checklist items and one is ticked. What is its progress?', opts: ['In progress', 'Completed', 'Not started'], a: 0 },
    guided: { task: 'Add two checklist items to <b>Launch campaign</b>: <b>Draft the email</b> and <b>Send to the list</b>. Then tick <b>Draft the email</b>.', steps: ['Click Launch campaign and add the two items to its checklist.', 'Tick Draft the email. The task moves to In progress.'], par: 3, setup: { tasks: [{ title: 'Launch campaign', bucket: 'To do', progress: 'Not started' }] }, check: s => { const t = s.byTitle('Launch campaign'); return !!t && Array.isArray(t.checks) && t.checks.length === 2 && t.checks[0].done === true && t.checks[1].done === false && t.progress === 'In progress'; } },
    unguided: { task: 'The <b>Website update</b> task has a checklist of two items, both done. Confirm it finishes on its own, so its progress is <b>Completed</b> and it sits in <b>Done</b>.', hint: 'Tick the items. Planner completes the task when all of them are ticked. Move the card to Done.', par: 3, setup: { tasks: [{ title: 'Website update', bucket: 'Doing', progress: 'In progress', checks: [{ text: 'Write copy', done: false }, { text: 'Publish page', done: false }] }] }, check: s => { const t = s.byTitle('Website update'); return !!t && t.progress === 'Completed' && t.bucket === 'Done' && t.checks.every(c => c.done); } },
    real: 'In Planner, open a task and use the Checklist section to add items. Ticking every item completes the task in Planner.',
  },
  {
    id: 'labels-filter', group: 'Working the board', title: 'Label tasks and filter the board', time: '6 min',
    summary: 'Tags and filters show you the tasks that matter to you right now.',
    why: `<p>A board with twenty cards is hard to scan. <b>Labels</b> are short tags such as "client", "blocked" or "budget". A <b>filter</b> shows only the cards that carry a label, a person, or are overdue.</p>
      <p>Use labels for kinds of work, and keep the set small. Ten labels is more to remember than none. Use the same spelling every time, so the filter finds every card.</p>
      <p>Check the overdue filter at the start of each week. A card with a past due date and no completed status needs a decision: do it, move the date, or drop it.</p>`,
    quiz: { q: 'You want to see only the tasks blocked on a client. What do you use?', opts: ['A label on each blocked task, then a filter on that label', 'Move every blocked task into a separate bucket', 'Read every card one by one'], a: 0 },
    guided: { task: 'Label <b>Send invoice</b> as <b>client</b>, then filter the board to show only tasks with the <b>client</b> label.', steps: ['Click Send invoice and add the label client.', 'Filter the board by the client label.'], par: 2, setup: { tasks: [{ title: 'Send invoice', bucket: 'To do', progress: 'Not started' }, { title: 'Book room', bucket: 'To do', progress: 'Not started' }] }, check: s => { const t = s.byTitle('Send invoice'); return !!t && (t.labels || []).includes('client') && s.filter({ label: 'client' }).length === 1 && s.filter({ label: 'client' })[0] === t.id; } },
    unguided: { task: 'Show every <b>overdue</b> task as of <b>2026-11-19</b>, which is <b>Pay supplier</b> (due 2026-11-10, not done). Do not change any other task.', hint: 'Use the overdue filter with that date. Only tasks due before the date and not completed show.', par: 1, setup: { tasks: [{ title: 'Pay supplier', bucket: 'To do', progress: 'Not started', due: '2026-11-10' }, { title: 'Plan trip', bucket: 'To do', progress: 'Not started', due: '2026-12-20' }, { title: 'Old report', bucket: 'Done', progress: 'Completed', due: '2026-10-01' }] }, check: s => !!s.activeFilter && s.activeFilter.overdue === true && JSON.stringify(s.filter(s.activeFilter, '2026-11-19')) === JSON.stringify([s.byTitle('Pay supplier').id]) },
    real: 'In Planner, use the filter button on the board, choose Labels, People or Due date, and pick the value to show only matching cards.',
  },
  {
    id: 'workload', group: 'Working the board', title: 'Check who has too much', time: '6 min',
    summary: 'See one person\'s open work before you give them more.',
    why: `<p>Planner shows who each task is assigned to. Before you give someone more work, look at their open tasks. A person with eight open tasks and a deadline next week is already full, however small each task looks.</p>
      <p>Filter by person to see their work in one place. Count the open tasks, not the finished ones, and look at the due dates together. Move a task to someone less busy when that makes the plan realistic.</p>
      <p>Balance is a decision, not a rule. Say who you moved a task to and why, so the team understands the change.</p>`,
    quiz: { q: 'Before assigning a new task to Ben, what should you check?', opts: ['Ben\'s open tasks and their due dates', 'How many finished tasks Ben has', 'The colour of the cards'], a: 0 },
    guided: { task: 'Show only <b>Ben\'s</b> tasks, then move <b>Review deck</b> (assigned to Ben, not started) to <b>Cy</b> so Ben has less to do.', steps: ['Filter the board to show Ben\'s tasks.', 'Open Review deck and change its assignee to Cy.'], par: 2, setup: { tasks: [{ title: 'Review deck', bucket: 'To do', assignee: 'Ben', progress: 'Not started', due: '2026-11-25' }, { title: 'Pay supplier', bucket: 'To do', assignee: 'Ben', progress: 'Not started', due: '2026-11-22' }, { title: 'Plan trip', bucket: 'To do', assignee: 'Ana', progress: 'Not started', due: '2026-12-20' }] }, check: s => { const r = s.byTitle('Review deck'); return !!r && r.assignee === 'Cy' && s.filter({ who: 'Ben' }).length === 1; } },
    unguided: { task: 'Ana has three open tasks and Cy has none. Give <b>Plan trip</b> to <b>Cy</b> so the work is shared more evenly, and leave Ana\'s other tasks as they are.', hint: 'Filter by person to count each person\'s open work, then reassign one task.', par: 1, setup: { tasks: [{ title: 'Plan trip', bucket: 'To do', assignee: 'Ana', progress: 'Not started', due: '2026-12-20' }, { title: 'Write brief', bucket: 'To do', assignee: 'Ana', progress: 'Not started', due: '2026-11-30' }, { title: 'Review deck', bucket: 'To do', assignee: 'Ana', progress: 'Not started', due: '2026-12-05' }] }, check: s => { const p = s.byTitle('Plan trip'); return !!p && p.assignee === 'Cy' && s.filter({ who: 'Ana' }).length === 2; } },
    real: 'In Planner, switch to the Charts view to see how many tasks each person has, and use Group by to see the workload by person.',
  },
];
if (typeof module !== 'undefined') module.exports = PLANNER_LESSONS; else (window.CATALOG = window.CATALOG || {}).planner = { name: 'Planner', lessons: PLANNER_LESSONS };
})();
