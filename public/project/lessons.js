(function () {
// check(s): s.tasks [{id,name,dur,pred,lag?:{predId:days},notBefore?:day}], s.finish(), s.info(id) {s,f,slack,crit}, s.get(id), s.setLag, s.setNotBefore, s.saveBaseline(), s.slips()
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const T = (id, name, dur, pred = []) => ({ id, name, dur, pred });
const preds = s => s.tasks.map(t => [...t.pred].sort());
const PROJECT_LESSONS = [
  {
    id: 'link-tasks', title: 'Link tasks with dependencies', time: '8 min',
    summary: 'Let predecessors, not typed dates, decide the schedule.',
    why: `<p>A project plan is tasks plus <b>dependencies</b>. A <b>predecessor</b> is a task that must finish before another can start (finish-to-start). Link tasks and Project calculates every start and finish for you.</p>
      <p>Never type start dates by hand. When one task slips, linked tasks move automatically. Tasks that do <b>not</b> depend on each other can run in <b>parallel</b>, which shortens the project.</p>
      <p>Select tasks (click, then Shift+click) and use <b>Link Tasks</b> for a simple chain. For anything else, type the predecessor IDs in the Predecessors column, separated by commas.</p>`,
    quiz: { q: 'Task B lists task A as its predecessor. What does that mean?', opts: ['B cannot start until A finishes', 'A and B always start together', 'B must be shorter than A'], a: 0 },
    guided: { task: 'Link the four tasks so each starts when the previous one finishes. The project should finish on <b>day 11</b>.', steps: ['Click the first task, then Shift+click the last.', 'Click Link Tasks.', 'Check the finish day in the status bar.'], par: 1, setup: { tasks: [T(1, 'Design', 3), T(2, 'Build', 5), T(3, 'Test', 2), T(4, 'Release', 1)] }, check: s => eq(preds(s), [[], [1], [2], [3]]) && s.finish() === 11 },
    unguided: { task: 'B follows A. <b>C and D both follow B</b> and can run in parallel. <b>E follows both C and D</b>.', hint: 'Type predecessor IDs in the Predecessors column. E needs two, like 3,4.', par: 4, setup: { tasks: [T(1, 'A', 2), T(2, 'B', 3), T(3, 'C', 4), T(4, 'D', 2), T(5, 'E', 1)] }, check: s => eq(preds(s), [[], [1], [2], [2], [3, 4]]) && s.finish() === 10 },
    real: 'In Project, select tasks and press Ctrl+F2 to link them. Double-click a task and open the Predecessors tab to change the link type.',
  },
  {
    id: 'critical-path', title: 'Find and shorten the critical path', time: '10 min',
    summary: 'Only the longest chain of tasks controls the finish date.',
    why: `<p>The <b>critical path</b> is the longest chain of linked tasks. It decides when the project ends. A critical task has <b>zero slack</b>: if it slips by a day, the whole project slips by a day.</p>
      <p>Other tasks have <b>slack</b>: spare time they can use without moving the finish. Shortening a task with slack changes nothing. To finish sooner you must shorten a <b>critical</b> task.</p>
      <p>Turn on <b>Critical Tasks</b> to highlight the path in red, then look there first. After a change the critical path can switch to another chain, so check again.</p>`,
    quiz: { q: 'You shorten a task that is not on the critical path by 2 days. What happens to the finish date?', opts: ['It does not change', 'It moves 2 days earlier', 'It moves 2 days later'], a: 0 },
    guided: { task: 'The launch is on <b>day 12</b> but must happen by <b>day 10</b>. Shorten the schedule so the project finishes by day 10.', steps: ['Click Critical Tasks to highlight the path in red.', 'Pick a red task and shorten its duration.', 'Check the finish day is 10 or less.'], par: 2, setup: { tasks: [T(1, 'Plan', 3), T(2, 'Build UI', 5, [1]), T(3, 'Build API', 7, [1]), T(4, 'Launch', 2, [2, 3])] }, check: s => s.finish() <= 10, warn: s => s.finish() > 10 && s.get(2).dur < 5 ? 'That task has slack, so shortening it does not move the finish. Look for the red critical tasks.' : '' },
    unguided: { task: 'The project finishes on <b>day 16</b>. Get it to <b>day 13 or earlier</b>.', hint: 'Show the critical tasks first. The longest chain decides the finish.', par: 2, setup: { tasks: [T(1, 'Kickoff', 4), T(2, 'Design', 6, [1]), T(3, 'Build', 9, [1]), T(4, 'Launch', 3, [2, 3])] }, check: s => s.finish() <= 13, warn: s => s.finish() > 13 && s.get(2).dur < 6 ? 'That task has slack. Shortening it does not change the finish date.' : '' },
    real: 'In Project, tick Critical Tasks on the Format tab. Note that Project also shows slack in the Total Slack column of the Schedule table.',
  },
  {
    id: 'milestone', title: 'Add a milestone', time: '6 min',
    summary: 'A zero-day marker for the moment that matters.',
    why: `<p>A <b>milestone</b> is a task with <b>zero duration</b>. It marks a moment, such as "Launch" or "Approval received", rather than work. It shows as a diamond on the chart.</p>
      <p>Link a milestone to the work that must be finished first. It then moves automatically as the schedule changes, so you always see the true date of the event.</p>
      <p>To make one, add a task, name it, set its duration to 0, and give it its predecessor.</p>`,
    quiz: { q: 'What is special about a milestone task?', opts: ['Its duration is zero, so it marks a moment', 'It has no predecessors', 'It is always on the critical path'], a: 0 },
    guided: { task: 'Add a milestone named <b>Launch</b> that happens right after <b>Build</b>.', steps: ['Click Add Task.', 'Name it Launch and set the duration to 0.', 'Set its predecessor to Build (task 2).'], par: 4, setup: { tasks: [T(1, 'Design', 4), T(2, 'Build', 6, [1])] }, check: s => { const m = s.tasks.find(t => t.name.trim().toLowerCase() === 'launch'); return !!m && m.dur === 0 && eq(m.pred, [2]) && s.finish() === 10; } },
    unguided: { task: 'Add a milestone named <b>Go-live</b> after the last task, <b>Training</b>.', hint: 'Zero duration, with Training as its predecessor.', par: 4, setup: { tasks: [T(1, 'Plan', 2), T(2, 'Pilot', 5, [1]), T(3, 'Training', 3, [2])] }, check: s => { const m = s.tasks.find(t => t.name.trim().toLowerCase() === 'go-live'); return !!m && m.dur === 0 && eq(m.pred, [3]); } },
    real: 'In Project, enter 0 as a duration and the task becomes a milestone, or tick "Mark task as milestone" in Task Information.',
  },
  {
    id: 'lag', group: 'Dependencies and constraints', title: 'Add lag between linked tasks', time: '7 min',
    summary: 'Wait for a set number of days, such as paint drying, before the next task.',
    why: `<p>Not every gap is work. Paint must <b>dry</b> before you can furnish a room. That waiting is <b>lag</b>: a set number of days between one task finishing and the next starting.</p>
      <p>Lag is different from a task. A task uses people; lag uses time. Give the wait its own days on the link, rather than inventing a task called "wait" that nobody is doing.</p>
      <p>Use <b>negative</b> lag (called lead) when the next task can overlap the end of the previous one. Use lag only where the waiting is real, because every day of lag moves the finish date.</p>`,
    quiz: { q: 'Paint must dry for one day before you furnish the room. What do you add?', opts: ['A one-day lag on the link from Dry to Furnish', 'A task called "Wait" that takes one day', 'Nothing, the tasks are linked'], a: 0 },
    guided: { task: 'The room needs <b>one day</b> of lag between <b>Dry</b> (task 2) and <b>Furnish</b> (task 3). Check the project finishes on <b>day 7</b>.', steps: ['Select the Furnish task.', 'Set its lag after task 2 to 1 day.', 'Check the finish day in the status bar.'], par: 1, setup: { tasks: [{ id: 1, name: 'Paint', dur: 3, pred: [] }, { id: 2, name: 'Dry', dur: 1, pred: [1] }, { id: 3, name: 'Furnish', dur: 2, pred: [2] }] }, check: s => s.get(3).lag && s.get(3).lag[2] === 1 && s.finish() === 7 },
    unguided: { task: 'Testing and sign-off need <b>two days of lag</b>, not a task. Set the lag on <b>Sign-off</b> (task 3) after <b>Test</b> (task 2), and make the project finish on <b>day 9</b>.', hint: 'Add lag to the link rather than a new task. Check the finish.', par: 1, setup: { tasks: [{ id: 1, name: 'Build', dur: 4, pred: [] }, { id: 2, name: 'Test', dur: 2, pred: [1] }, { id: 3, name: 'Sign-off', dur: 1, pred: [2] }] }, check: s => s.get(3).lag && s.get(3).lag[2] === 2 && s.finish() === 9 && s.tasks.length === 3, warn: s => s.tasks.length > 3 ? 'Do not add a task for waiting. Put the days of lag on the link.' : '' },
    real: 'In Project, open Task Information for a task, go to the Predecessors tab, and type the lag after the predecessor, such as FS+1 days.',
  },
  {
    id: 'constraints', group: 'Dependencies and constraints', title: 'Set a start-no-earlier-than constraint', time: '7 min',
    summary: 'Hold a task until a real date, even when its links would allow earlier.',
    why: `<p>Sometimes a task cannot start before a fixed date: a supplier delivers on the 6th, a venue opens on the 10th, a payment is released on the 1st. A <b>constraint</b> holds the task until that date, even when its links would let it start sooner.</p>
      <p>Constraints are a commitment, so use them only for real external dates. Too many constraints hide the logic of the plan, and the schedule stops responding to changes.</p>
      <p>A constraint can push the finish later, so check the finish day after you add one.</p>`,
    quiz: { q: 'The delivery arrives on day 6, but the link would start the install on day 3. What should you use?', opts: ['A start-no-earlier-than constraint of day 6 on the install', 'Delete the link', 'Shorten the install task'], a: 0 },
    guided: { task: 'The supplier delivers on <b>day 6</b>. Set the <b>Install</b> task (task 2) to start no earlier than day 6, and check the finish is day 9.', steps: ['Select the Install task.', 'Set Start no earlier than to 6.', 'Check the finish day.'], par: 1, setup: { tasks: [{ id: 1, name: 'Order', dur: 2, pred: [] }, { id: 2, name: 'Install', dur: 3, pred: [1] }] }, check: s => s.get(2).notBefore === 6 && s.finish() === 9 },
    unguided: { task: 'The venue opens on <b>day 4</b>, so the <b>Setup</b> task (task 2) cannot start earlier. Set the constraint and make the project finish on <b>day 7</b>.', hint: 'Set the earliest start day on Setup. Check the finish.', par: 1, setup: { tasks: [{ id: 1, name: 'Book', dur: 1, pred: [] }, { id: 2, name: 'Setup', dur: 3, pred: [1] }] }, check: s => s.get(2).notBefore === 4 && s.finish() === 7 },
    real: 'In Project, open Task Information, choose the Advanced tab, and set Constraint type to Start No Earlier Than with a date.',
  },
  {
    id: 'baseline', group: 'Dependencies and constraints', title: 'Save a baseline and track slippage', time: '7 min',
    summary: 'Keep the original plan so you can see what has moved.',
    why: `<p>A plan changes. Without a record of the original, you cannot tell whether a task is late or was always scheduled that way. A <b>baseline</b> is a saved copy of the plan's start and finish dates.</p>
      <p>Save the baseline <b>once</b>, when the plan is agreed. After that, the schedule shows the difference between the plan and reality, so you can report slippage honestly and early.</p>
      <p>Saving a new baseline overwrites the old one. Only do that when the team has agreed a new plan, not to hide a delay.</p>`,
    quiz: { q: 'A task has moved two days later than planned. What tells you that?', opts: ['The difference between the saved baseline and the current schedule', 'The task colour', 'Asking the team how they feel'], a: 0 },
    guided: { task: 'Save the baseline now, then <b>lengthen Paint</b> (task 1) to 5 days. Check the task that slipped is shown.', steps: ['Save the baseline.', 'Change Paint to 5 days.', 'Look at the slipped tasks in the status bar.'], par: 2, setup: { tasks: [{ id: 1, name: 'Paint', dur: 3, pred: [] }, { id: 2, name: 'Dry', dur: 1, pred: [1] }] }, check: s => !!s.baseline && s.get(1).dur === 5 && s.slips().some(x => x.name === 'Paint') },
    unguided: { task: 'Save the baseline, then move the <b>Test</b> task (task 2) to 4 days. Only <b>Test</b> and the task after it should show as slipped, not <b>Build</b>.', hint: 'Save the baseline first, then change Test. Check which tasks show slippage.', par: 2, setup: { tasks: [{ id: 1, name: 'Build', dur: 3, pred: [] }, { id: 2, name: 'Test', dur: 2, pred: [1] }, { id: 3, name: 'Release', dur: 1, pred: [2] }] }, check: s => { const names = s.slips().map(x => x.name).sort(); return names.join(',') === 'Release,Test'; }, warn: s => s.slips().some(x => x.name === 'Build') ? 'Build did not change, so it should not show as slipped. Check the link logic.' : '' },
    real: 'In Project, choose Project > Set Baseline, then use the Variance table to compare planned and current dates after changes.',
  },
  {
    id: 'resources', group: 'Resources and workload', title: 'Assign people and spot a clash', time: '8 min',
    summary: 'A person cannot do two tasks at the same time.',
    why: `<p>Tasks need <b>people</b> as well as time. Assign each task to the person who will do it. A <b>clash</b> happens when one person is scheduled on two tasks on the same day. The plan looks fine on paper, and then one person is double-booked.</p>
      <p>Check the clashes after every change to the plan. When two tasks clash, you have three honest options: give one to someone else, move one later, or accept the delay. Make that choice on purpose rather than letting the schedule quietly break.</p>
      <p>Two tasks that do not overlap in time do not clash, even if the same person does both. The check looks at the dates, not the list.</p>`,
    quiz: { q: 'Ana is assigned to two tasks that both run on day 4. What is the problem?', opts: ['She is double-booked, so one task will be late', 'Nothing, tasks can share a person freely', 'The plan finishes earlier than it should'], a: 0 },
    guided: { task: 'Assign <b>Build</b> and <b>Docs</b> to <b>Ana</b>. Docs runs on days 0 to 2 and Build on days 3 to 7, so they do not clash. Then assign <b>Test</b> to <b>Ana</b> too: it runs on days 4 to 6, which clashes with Build. Resolve it by moving Test to start after Build.', steps: ['Click Build, type Ana as its resource.', 'Click Docs and Test, and assign Ana to each.', 'Click Test and set its Not before day to 8.'], par: 4, setup: { tasks: [{ id: 1, name: 'Design', dur: 3, pred: [] }, { id: 2, name: 'Build', dur: 4, pred: [1] }, { id: 3, name: 'Docs', dur: 2, pred: [] }, { id: 4, name: 'Test', dur: 3, pred: [1] }] }, check: s => { const b = s.get(2), d = s.get(3), t = s.get(4); return b.resource === 'Ana' && d.resource === 'Ana' && t.resource === 'Ana' && s.overlaps().length === 0 && s.info(4).s >= 8; } },
    unguided: { task: 'Two developers, <b>Ben</b> and <b>Cy</b>, each have two tasks. Give the tasks so nobody is double-booked, without moving any task.', hint: 'Check which tasks overlap in time. Put the overlapping ones on different people.', par: 4, setup: { tasks: [{ id: 1, name: 'API', dur: 4, pred: [] }, { id: 2, name: 'UI', dur: 4, pred: [] }, { id: 3, name: 'Tests', dur: 2, pred: [1] }, { id: 4, name: 'Docs', dur: 2, pred: [1] }] }, check: s => s.overlaps().length === 0 && ['1', '2', '3', '4'].every(i => s.get(+i).resource) && s.get(1).resource !== s.get(2).resource },
    real: 'In Microsoft Project, use the Resource Sheet to add people, assign them in the Resource Names column, then open the Resource Usage view. Red shows overallocation.',
  },
  {
    id: 'workload', group: 'Resources and workload', title: 'Resolve a clash by moving a task', time: '7 min',
    summary: 'Move one task later, and check that the clash is really gone.',
    why: `<p>When a person is double-booked, the fix is usually to move one task. Choose the task with the most <b>slack</b>, the one that can move without delaying the finish. Moving a task on the critical path moves the whole project.</p>
      <p>After any move, look again. A move can clear one clash and create another, so check the whole plan, not only the task you moved.</p>
      <p>Write down what you changed and why. The next person to read the plan should not have to work out your reasons.</p>`,
    quiz: { q: 'Two tasks clash for the same person. Which should you move?', opts: ['The one with spare time (slack) that will not delay the finish', 'The critical task, because it is the most important', 'Whichever is listed first'], a: 0 },
    guided: { task: 'Ben is double-booked on <b>Review</b> and <b>Report</b>, which both run on day 6. Clear the clash without moving the project finish past day 10. Moving Report later would push the finish out, so reassign it to <b>Cy</b> instead.', steps: ['Click Report and set its resource to Cy.', 'Check the clash is gone and the finish is still 10 or earlier.'], par: 1, setup: { tasks: [{ id: 1, name: 'Plan', dur: 6, pred: [] }, { id: 2, name: 'Review', dur: 2, pred: [1], resource: 'Ben' }, { id: 3, name: 'Report', dur: 2, pred: [1], resource: 'Ben' }, { id: 4, name: 'Launch', dur: 2, pred: [2, 3] }] }, check: s => s.overlaps().length === 0 && s.finish() <= 10 && s.get(3).resource === 'Cy' },
    unguided: { task: 'Cy is double-booked on <b>Build</b> and <b>Demo</b>. Clear the clash by moving the task with the most slack, and keep the finish at day 9 or earlier.', hint: 'Look at the slack of each task. Move the one that does not affect the finish.', par: 1, setup: { tasks: [{ id: 1, name: 'Spec', dur: 2, pred: [] }, { id: 2, name: 'Build', dur: 5, pred: [1], resource: 'Cy' }, { id: 3, name: 'Demo', dur: 1, pred: [1], resource: 'Cy' }, { id: 4, name: 'Release', dur: 2, pred: [2] }] }, check: s => s.overlaps().length === 0 && s.finish() <= 9 && s.info(3).slack > 0 && s.get(3).notBefore !== undefined },
    real: 'In Microsoft Project, select a task and check its Total Slack in the Schedule table. Use the Resource Usage view to see the clash, and Level Resources only if you accept the schedule changes it makes.',
  },
  {
    id: 'calendar', group: 'Resources and workload', title: 'Plan around a fixed date', time: '6 min',
    summary: 'Some tasks must happen on a set day, and that changes the plan.',
    why: `<p>Not every date is flexible. A <b>fixed date</b> (a vendor delivery, a legal deadline, a conference) must happen on that day. Set it as a constraint on the task, so the plan respects it.</p>
      <p>A "not before" date stops a task starting too early, such as a test that needs the software to arrive first. Use constraints sparingly: each one takes away some of the plan's flexibility.</p>
      <p>If a fixed-date task cannot fit in the plan, the plan is wrong, not the date. Say so and find the trade-off.</p>`,
    quiz: { q: 'A supplier delivers on day 12 whatever happens. How should the plan treat that?', opts: ['Set a fixed date of day 12 on the delivery task', 'Ignore it and hope it arrives on time', 'Start the delivery task on day 1'], a: 0 },
    guided: { task: 'The <b>Delivery</b> arrives on day 5 and must not start before then. Set Delivery\'s Not before day to 5, then check the <b>Install</b> task starts on or after day 5.', steps: ['Click Delivery and set Not before day to 5.', 'Check that Install starts on day 5 or later.'], par: 1, setup: { tasks: [{ id: 1, name: 'Order', dur: 1, pred: [] }, { id: 2, name: 'Delivery', dur: 1, pred: [1] }, { id: 3, name: 'Install', dur: 2, pred: [2] }] }, check: s => s.get(2).notBefore === 5 && s.info(2).s >= 5 && s.info(3).s >= 5 },
    unguided: { task: 'The <b>Venue</b> is only free from day 6 (it must not start earlier), and <b>Setup</b> depends on the Venue. Set the constraint and keep the finish at day 10 or earlier.', hint: 'Set Not before day on the Venue task. Setup follows it automatically.', par: 1, setup: { tasks: [{ id: 1, name: 'Plan', dur: 2, pred: [] }, { id: 2, name: 'Venue', dur: 2, pred: [1] }, { id: 3, name: 'Setup', dur: 2, pred: [2] }] }, check: s => s.get(2).notBefore === 6 && s.finish() <= 10 && s.info(2).s >= 6 },
    real: 'In Microsoft Project, double-click a task, open Advanced, and set a constraint such as Must Start On or Start No Earlier Than. Check the Constraint Type column.',
  },
];
if (typeof module !== 'undefined') module.exports = PROJECT_LESSONS; else (window.CATALOG = window.CATALOG || {}).project = { name: 'Project', lessons: PROJECT_LESSONS };
})();
