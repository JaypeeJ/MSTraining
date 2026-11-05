(function () {
// check(s): s.items [{id,type,...fields}], s.run {ok,error,path,input} or null. Types: trigger, email, teams, planner, approval, condition
const first = (s, t) => s.items.find(i => i.type === t);
const T = (event) => ({ type: 'trigger', event });
const COND = { type: 'condition', field: 'Amount', op: '>', value: '1000', yes: 'Start approval', no: 'Send an email' };
const PA_LESSONS = [
  {
    id: 'trigger-action', title: 'Build a flow: trigger and action', time: '8 min',
    summary: 'Every automation is "when this happens, do that".',
    why: `<p>A flow always has two parts. The <b>trigger</b> is the event that starts it ("when a new response is submitted", "every day"). The <b>actions</b> are what it does next, in order.</p>
      <p>Choose the trigger first, because everything after it depends on what information the trigger provides. Then add each action and fill in its required boxes: an email needs a <b>To</b>, a Teams post needs a channel and a message.</p>
      <p>Start small and make one trigger and one action work before adding more. A flow with two steps that runs is more useful than a flow with ten that fails.</p>`,
    quiz: { q: 'What starts a flow running?', opts: ['The trigger', 'The last action', 'The condition'], a: 0 },
    guided: { task: 'Build a flow: when a <b>new response is submitted</b>, <b>send an email</b> to <b>manager@contoso.com</b> with the subject <b>New response</b>.', steps: ['Click Trigger and choose "When a new response is submitted".', 'Click Send an email.', 'Fill in To and Subject.'], par: 5, setup: { items: [] }, check: s => { const t = s.items[0], e = first(s, 'email'); return !!t && t.type === 'trigger' && t.event === 'When a new response is submitted' && !!e && e.to.trim().toLowerCase() === 'manager@contoso.com' && e.subject.trim().toLowerCase() === 'new response'; } },
    unguided: { task: 'Build a flow that runs <b>every day (Recurrence)</b> and <b>posts to Teams</b> in the channel <b>General</b> with the message <b>Daily stand-up</b>.', hint: 'Trigger first: Recurrence. Then the Teams action needs a channel and a message.', par: 5, setup: { items: [] }, check: s => { const t = s.items[0], m = first(s, 'teams'); return !!t && t.type === 'trigger' && t.event === 'Recurrence' && !!m && m.channel.trim().toLowerCase() === 'general' && m.message.trim().toLowerCase() === 'daily stand-up'; } },
    real: 'In Power Automate, choose Create > Automated cloud flow, search for a trigger, then click New step to add an action.',
  },
  {
    id: 'condition', title: 'Add a condition (branching)', time: '8 min',
    summary: 'Let the flow take a different path depending on the data.',
    why: `<p>A <b>condition</b> checks a value and sends the flow down one of two paths: <b>yes</b> or <b>no</b>. It is the flow version of IF.</p>
      <p>Pick the <b>field</b> to test, the <b>comparison</b>, and the <b>value</b>. The comparison matters at the boundary: "greater than 1000" does not include exactly 1000, while "equals" only matches one exact value.</p>
      <p>Then choose what happens on each path. A good habit is to give <b>both</b> paths a purpose, even if one only sends a short notice, so nothing is silently skipped.</p>`,
    quiz: { q: 'A condition tests "Amount is greater than 1000". An amount of exactly 1000 takes which path?', opts: ['No', 'Yes', 'It causes an error'], a: 0 },
    guided: { task: 'Add a Condition: if <b>Amount</b> is <b>greater than 1000</b> then <b>Start approval</b>, otherwise <b>Send an email</b>.', steps: ['Click Condition.', 'Set the comparison to ">" and the value to 1000.', 'Choose Start approval for yes and Send an email for no.'], par: 5, setup: { items: [T('When a new response is submitted')] }, check: s => { const c = first(s, 'condition'); return !!c && c.field === 'Amount' && c.op === '>' && c.value.trim() === '1000' && c.yes === 'Start approval' && c.no === 'Send an email'; } },
    unguided: { task: 'Add a Condition: if <b>Status</b> <b>equals Urgent</b> then <b>Post a message in Teams</b>, otherwise <b>Create a task in Planner</b>.', hint: 'Change the field to Status. The comparison "=" is already selected.', par: 5, setup: { items: [T('When a new response is submitted')] }, check: s => { const c = first(s, 'condition'); return !!c && c.field === 'Status' && c.op === '=' && c.value.trim().toLowerCase() === 'urgent' && c.yes === 'Post a message in Teams' && c.no === 'Create a task in Planner'; } },
    real: 'In Power Automate, add a Condition control, then expand both the "If yes" and "If no" boxes and drag actions into each.',
  },
  {
    id: 'test-and-fix', title: 'Test a flow and fix the error', time: '8 min',
    summary: 'Run it, read the message, fix the cause, run it again.',
    why: `<p>A flow that has never been tested is a guess. Use <b>Test</b> with sample data before you rely on it, and test the <b>paths</b> as well as the happy case.</p>
      <p>When a test fails, <b>read the message</b>. It names the step and the box that is wrong, such as "To is required". Fix exactly that, then test again. Changing the flow clears the old result, so you always re-run to confirm.</p>
      <p>For a flow with a condition, choose test data that takes each path, for example an amount above the limit and one below it.</p>`,
    quiz: { q: 'A test fails with "Send an email: To is required." What do you do?', opts: ['Fill in the To box, then test again', 'Delete the trigger', 'Ignore it, the flow still works'], a: 0 },
    guided: { task: 'The flow below fails. <b>Run a test</b>, read the error, <b>fix it</b>, and run the test until it succeeds.', steps: ['Click Test and read the message.', 'Fill in the missing box (use any email address).', 'Click Test again.'], par: 3, setup: { items: [T('Recurrence'), { type: 'email', to: '', subject: 'Alert' }] }, check: s => !!s.run && s.run.ok && first(s, 'email').to.trim() !== '' },
    unguided: { task: 'Test the flow with <b>Amount = 1500</b>. Fix whatever fails until it <b>succeeds on the Yes path</b>.', hint: 'Type 1500 in the Amount box, test, and read the message.', par: 3, setup: { items: [T('When a new response is submitted'), COND, { type: 'email', to: '', subject: 'Done' }] }, check: s => !!s.run && s.run.ok && s.run.path === 'yes' && s.run.input.Amount === '1500' && first(s, 'email').to.trim() !== '' },
    real: 'In Power Automate, click Test, choose Manually, and run it. Open the run history to see which step failed and why.',
  },
];
if (typeof module !== 'undefined') module.exports = PA_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerautomate = { name: 'Power Automate', lessons: PA_LESSONS };
})();
