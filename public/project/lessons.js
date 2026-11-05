(function () {
// check(s): s.tasks [{id,name,dur,pred:[ids]}], s.finish() project finish day, s.info(id) {s,f,slack,crit}, s.get(id)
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
];
if (typeof module !== 'undefined') module.exports = PROJECT_LESSONS; else (window.CATALOG = window.CATALOG || {}).project = { name: 'Project', lessons: PROJECT_LESSONS };
})();
