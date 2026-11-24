(function () {
// check(s): s.items [{id,type,...fields,loop?:true,onFail?:[...]}], s.run {ok,error,path,input} or null, s.applyEach/s.runsAfter/s.simulateWithHandler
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
  {
    id: 'loops', group: 'Repeating and recovering', title: 'Repeat an action for every item', time: '8 min',
    summary: 'Run one action for each row in a list, instead of building it again and again.',
    why: `<p>Often one action must happen for <b>every item</b> in a list: send a reminder to each person, create a task for each row of a spreadsheet, post each new order. Building the action once per item is slow and breaks as soon as the list changes.</p>
      <p><b>Apply to each</b> takes a list and runs the inner action once for each item, so the flow works for three rows or three hundred. Check that the list is not empty, because an empty list runs nothing and you may not notice.</p>
      <p>Make sure the action depends on the current item, such as "send to this row's email", not one fixed address. Otherwise every run sends the same message to the same person.</p>`,
    quiz: { q: 'You need to send a reminder to each of 40 people on a list. What is the right tool?', opts: ['Apply to each, with the email action inside it', 'Forty separate email actions', 'One email to the first person on the list'], a: 0 },
    guided: { task: 'Send a reminder to each address in the <b>Team</b> list (three people: <b>ana@x.com</b>, <b>ben@x.com</b>, <b>cy@x.com</b>), using one action inside Apply to each.', steps: ['Click Apply to each, then type the three addresses into its list box.', 'Add one Send an email straight after it. It joins the loop and runs once for each address.'], par: 2, setup: { items: [{ type: 'trigger', event: 'Recurrence' }], list: ['ana@x.com', 'ben@x.com', 'cy@x.com'] }, check: s => { const e = s.items.find(x => x.type === 'email' && x.loop === true); const list = ['ana@x.com', 'ben@x.com', 'cy@x.com']; return !!e && String(e.to || '').trim() !== '' && s.applyEach(list, { ...e, to: e.to }).ran === 3; } },
    unguided: { task: 'Create a task in Planner for each of the four <b>Orders</b> rows (order numbers 101 to 104), using one Apply to each. Make sure the list is not empty.', hint: 'Click Apply to each and type the four order numbers into its list box. Then add one Planner task straight after it.', par: 2, setup: { items: [{ type: 'trigger', event: 'Recurrence' }], list: ['101', '102', '103', '104'] }, check: s => { const p = s.items.find(x => x.type === 'planner' && x.loop === true); const list = ['101', '102', '103', '104']; return !!p && String(p.title || '').trim() !== '' && s.applyEach(list, { ...p, to: p.title }).ran === 4; } },
    real: 'In Power Automate, add Apply to each from the Control actions, then put one action inside it. Its dynamic content picks the current item.',
  },
  {
    id: 'error-handling', group: 'Repeating and recovering', title: 'Keep a flow going when a step fails', time: '8 min',
    summary: 'Decide what happens when one step fails, instead of letting it stop everything.',
    why: `<p>Steps fail: an address is wrong, a service is down, a file is locked. By default a failed step stops the flow, and the rest of the work is never done. <b>Configure run after</b> lets you say what should happen when a step fails.</p>
      <p>Add an error-handling step that runs <b>when the step fails</b>, such as sending the problem to a person to fix. The rest of the flow can then continue for the items that worked.</p>
      <p>Do not hide failures. A handler that quietly does nothing is worse than a stopped flow, because nobody learns that work was lost.</p>`,
    quiz: { q: 'A step that sends an email fails for one address. What should the flow do?', opts: ['Run an error step that tells someone, and carry on with the rest', 'Stop silently and report nothing', 'Retry forever until it works'], a: 0 },
    guided: { task: 'Add an error step that runs when the Send email step <b>fails</b>, so the failure is sent to <b>support@x.com</b>.', steps: ['Open the Send email step and choose Configure run after.', 'Tick has failed, then add a Send an email to support@x.com that runs after it.'], par: 2, setup: { items: [{ type: 'trigger', event: 'Recurrence' }, { type: 'email', to: 'team@x.com', subject: 'Report' }] }, check: s => { const e = s.items.find(x => x.type === 'email'); return !!e && Array.isArray(e.onFail) && e.onFail.some(x => x.type === 'email' && /support@x\.com/i.test(x.to || '')); }, warn: s => { const e = s.items.find(x => x.type === 'email'); return e && e.onFail && e.onFail.some(x => x.type === 'email' && !/support@x\.com/i.test(x.to || '')) ? 'The error step should send the failure to support@x.com.' : ''; } },
    unguided: { task: 'When <b>Create task</b> fails, the flow should notify <b>manager@x.com</b>. Set that up so the rest of the flow still runs when it succeeds.', hint: 'Configure run after on the task step, with has failed ticked, and an email to the manager.', par: 2, setup: { items: [{ type: 'trigger', event: 'Recurrence' }, { type: 'planner', plan: 'Ops', title: 'Create task' }] }, check: s => { const t = s.items.find(x => x.type === 'planner'); return !!t && Array.isArray(t.onFail) && t.onFail.some(x => x.type === 'email' && /manager@x\.com/i.test(x.to || '')) && !t.onSuccessStops; } },
    real: 'In Power Automate, click the three dots on a step, choose Configure run after, and tick has failed to run a step only when the previous one fails.',
  },
  {
    id: 'approvals', group: 'Repeating and recovering', title: 'Wait for an approval before continuing', time: '7 min',
    summary: 'Send a request to a person and act on their answer.',
    why: `<p>Some work needs a decision before it can go on: a purchase, a leave request, a contract. An <b>approval</b> step sends the request to a named person and waits for their answer, then the flow continues down the approved or rejected path.</p>
      <p>Name the approver clearly, and say in the request what they are approving and by when. A vague request gets a slow answer, or none.</p>
      <p>Decide what happens on each answer. An approved request should move on; a rejected one should tell the requester why, rather than ending in silence.</p>`,
    quiz: { q: 'A purchase over £500 needs a manager to approve it before it goes ahead. What should the flow do?', opts: ['Start an approval for the manager, and continue only if it is approved', 'Send the purchase straight through', 'Ask the requester to approve their own purchase'], a: 0 },
    guided: { task: 'Add an approval for <b>Finance lead</b> that runs before the purchase. The approval should give the details <b>Office chairs, £480</b>.', steps: ['Click Start approval, then set the approver to Finance lead and the details to Office chairs, £480.', 'Use Move up so the approval sits before the purchase email.'], par: 2, setup: { items: [{ type: 'trigger', event: 'When a new response is submitted' }, { type: 'email', to: 'buyer@x.com', subject: 'Purchase done' }] }, check: s => { const a = s.items.find(x => x.type === 'approval'); return !!a && a.approver === 'Finance lead' && /office chairs/i.test(a.details || '') && s.items.findIndex(x => x.type === 'approval') < s.items.findIndex(x => x.type === 'email'); } },
    unguided: { task: 'Before any purchase is sent, an approval goes to <b>Manager</b> with the details <b>Laptop stand, £60</b>. The purchase email should come after it.', hint: 'The approval sits before the email in the flow, with the approver and details filled in.', par: 2, setup: { items: [{ type: 'trigger', event: 'When a new response is submitted' }, { type: 'email', to: 'buyer@x.com', subject: 'Purchase' }] }, check: s => { const a = s.items.find(x => x.type === 'approval'); return !!a && a.approver === 'Manager' && /laptop stand/i.test(a.details || '') && s.items.findIndex(x => x.type === 'approval') < s.items.findIndex(x => x.type === 'email'); } },
    real: 'In Power Automate, use Start and wait for an approval from the Approvals connector. The flow pauses until the approver responds in Teams or Outlook.',
  },
];
if (typeof module !== 'undefined') module.exports = PA_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerautomate = { name: 'Power Automate', lessons: PA_LESSONS };
})();
