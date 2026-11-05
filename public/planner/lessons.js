(function () {
// check(s): s.tasks [{id,title,bucket,assignee,progress,priority,due}], s.byTitle(title)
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
];
if (typeof module !== 'undefined') module.exports = PLANNER_LESSONS; else (window.CATALOG = window.CATALOG || {}).planner = { name: 'Planner', lessons: PLANNER_LESSONS };
})();
