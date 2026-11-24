(function () {
// check(s): s.controls [{id,type,name,props:{Text,OnSelect}}], s.evalProp(name,prop,inputs), s.simulatePress(name,inputs)
const bad = s => s.controls.some(c => s.evalProp(c.name, 'Text') === '#Error') ? 'That is not a valid formula. In Power Apps, text must be inside quotes, like "Hello".' : '';
const POWERAPPS_LESSONS = [
  {
    id: 'controls', title: 'Add controls and set their text', time: '6 min',
    summary: 'Every property is a formula, and text lives in quotes.',
    why: `<p>An app screen is made of <b>controls</b>: labels, text boxes, buttons. You add them from the Insert menu and each gets a name such as Label1.</p>
      <p>Every control property is a <b>formula</b>, not just a typed value. That is why text must be in <b>quotes</b>: <code>"Welcome"</code> is the text Welcome, while <code>Welcome</code> without quotes is a name Power Apps looks for and cannot find.</p>
      <p>Select a control, pick the <b>Text</b> property in the formula bar, type the formula, and press Enter.</p>`,
    quiz: { q: 'Which formula makes a label show the words Hello?', opts: ['"Hello"', 'Hello', '=Hello'], a: 0 },
    guided: { task: 'Add a <b>Label</b> and set its <b>Text</b> to <b>Welcome to the app</b>.', steps: ['Click Label on the Insert bar.', 'In the formula bar, type "Welcome to the app" with the quotes.', 'Press Enter.'], par: 2, setup: { controls: [] }, check: s => s.controls.some(c => c.type === 'Label' && s.evalProp(c.name, 'Text') === 'Welcome to the app'), warn: bad },
    unguided: { task: 'Add a <b>Button</b> and set its <b>Text</b> to <b>Submit</b>.', hint: 'Insert a Button, then type "Submit" in the formula bar with quotes.', par: 2, setup: { controls: [] }, check: s => s.controls.some(c => c.type === 'Button' && s.evalProp(c.name, 'Text') === 'Submit'), warn: bad },
    real: 'In Power Apps Studio, select a control and look at the property dropdown and formula bar above the canvas. Change Text and watch the control update as you type.',
  },
  {
    id: 'formulas', title: 'Connect controls with a formula', time: '8 min',
    summary: 'One control reads another, and updates itself.',
    why: `<p>The power of an app is that one control can <b>read another</b>. <code>TextInput1.Text</code> means "whatever is typed in TextInput1 right now".</p>
      <p>Join text with <b>&amp;</b>: <code>"Hello, " &amp; TextInput1.Text</code> shows Hello, followed by the typed name. The label updates <b>as the user types</b>, with no refresh button, because formulas are recalculated automatically.</p>
      <p>Test by pressing <b>Play</b>, typing in the box, and watching the label change.</p>`,
    quiz: { q: 'What does "Hello, " & TextInput1.Text show if the user types Ana?', opts: ['Hello, Ana', 'Hello, TextInput1.Text', 'An error'], a: 0 },
    guided: { task: 'Make <b>Label1</b> show <b>Hello, </b> followed by whatever is typed in <b>TextInput1</b>.', steps: ['Click Label1 to select it.', 'In the Text formula type "Hello, " & TextInput1.Text.', 'Press Enter, then try Play.'], par: 1, setup: { controls: [{ type: 'TextInput' }, { type: 'Label' }] }, check: s => s.evalProp('Label1', 'Text', { TextInput1: 'Ana' }) === 'Hello, Ana' && s.evalProp('Label1', 'Text', { TextInput1: 'Ben' }) === 'Hello, Ben', warn: bad },
    unguided: { task: 'Make <b>Label1</b> show <b>Full name: </b> then the text of <b>TextInput1</b>, a space, and the text of <b>TextInput2</b>.', hint: 'Join four pieces with &, and remember the space between the names.', par: 1, setup: { controls: [{ type: 'TextInput' }, { type: 'TextInput' }, { type: 'Label' }] }, check: s => s.evalProp('Label1', 'Text', { TextInput1: 'Ana', TextInput2: 'Lee' }) === 'Full name: Ana Lee' && s.evalProp('Label1', 'Text', { TextInput1: 'Bo', TextInput2: 'Wu' }) === 'Full name: Bo Wu', warn: bad },
    real: 'In Power Apps Studio, press F5 (or the Play button), type in a text box, and watch controls that refer to it update live.',
  },
  {
    id: 'button', title: 'Make a button do something', time: '6 min',
    summary: 'OnSelect holds the action, and Notify shows a message.',
    why: `<p>A <b>Text</b> property says what a control shows. A button's <b>OnSelect</b> property says what <b>happens when it is pressed</b>. They are different properties of the same control.</p>
      <p><code>Notify("Saved!")</code> shows a message banner. You can build the message from other controls too: <code>Notify("Thanks, " &amp; TextInput1.Text &amp; "!")</code>.</p>
      <p>Select the button, change the property dropdown from Text to <b>OnSelect</b>, then type the formula. Test it in Play mode.</p>`,
    quiz: { q: 'Which property holds the action a button runs when pressed?', opts: ['OnSelect', 'Text', 'Fill'], a: 0 },
    guided: { task: 'Make <b>Button1</b> show a message <b>Saved!</b> when it is pressed.', steps: ['Click Button1 to select it.', 'Change the property dropdown from Text to OnSelect.', 'Type Notify("Saved!") and press Enter.'], par: 1, setup: { controls: [{ type: 'Button', props: { Text: '"Save"' } }] }, check: s => s.simulatePress('Button1') === 'Saved!' },
    unguided: { task: 'When <b>Button1</b> is pressed, show <b>Thanks, </b> then the name typed in <b>TextInput1</b>, then <b>!</b>', hint: 'OnSelect with Notify, joining three pieces with &.', par: 1, setup: { controls: [{ type: 'TextInput' }, { type: 'Button', props: { Text: '"Send"' } }] }, check: s => s.simulatePress('Button1', { TextInput1: 'Ana' }) === 'Thanks, Ana!' && s.simulatePress('Button1', { TextInput1: 'Ben' }) === 'Thanks, Ben!' },
    real: 'In Power Apps Studio, select a button, choose OnSelect in the property list, and type Notify("Hello"). Press Play and click the button.',
  },
  {
    id: 'gallery', group: 'Data and lists', title: 'Show a filtered list of records', time: '8 min',
    summary: 'A gallery shows many records, filtered by a formula you write.',
    why: `<p>An app usually shows many records, such as tasks or orders. A <b>gallery</b> displays a list of them. Its <b>Items</b> property holds a formula that decides which records appear, so the list changes as the data changes.</p>
      <p><b>Filter</b> keeps only the records that match: for example, the tasks assigned to the person using the app. Check the field name and the text exactly, because a filter that matches nothing shows an empty gallery, which looks like a bug in the app.</p>
      <p>Keep filters simple. A filter you cannot explain in one sentence is hard to fix later.</p>`,
    quiz: { q: 'You want a gallery to show only Ana\'s tasks. What should its Items formula do?', opts: ['Filter the tasks table where owner is Ana', 'Show every task and hide them with a colour', 'Copy Ana\'s tasks into the app by hand'], a: 0 },
    guided: { task: 'Make a gallery that shows only the tasks whose <b>owner</b> is <b>Ana</b>, from the Tasks table.', steps: ['Add a Gallery and set its Items to Filter(Tasks, owner, "Ana").', 'Check it lists Write brief and Book room only.'], par: 2, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief', owner: 'Ana' }, { id: 2, title: 'Review deck', owner: 'Ben' }, { id: 3, title: 'Book room', owner: 'Ana' }] }, controls: [] }, check: s => { const g = s.by('Gallery1'); const rows = s.filterRows('Tasks', 'owner', 'Ana'); return !!g && /Filter\(\s*Tasks\s*,\s*owner\s*,\s*"Ana"\s*\)/.test(g.props.Items || '') && !!rows && rows.length === 2; } },
    unguided: { task: 'Make a gallery that shows only <b>finished</b> tasks, where <b>done</b> is <b>yes</b> in the Tasks table. Use the field name exactly as it is in the table.', hint: 'The filter field is done, and the value is "yes".', par: 2, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief', done: 'yes' }, { id: 2, title: 'Review deck', done: 'no' }] }, controls: [] }, check: s => { const g = s.by('Gallery1'); return !!g && /Filter\(\s*Tasks\s*,\s*done\s*,\s*"yes"\s*\)/.test(g.props.Items || ''); } },
    real: 'In Power Apps Studio, add a Gallery from Insert, select it, then type a Filter formula in the Items box. The gallery updates as you type.',
  },
  {
    id: 'collect', group: 'Data and lists', title: 'Remember a list while the app runs', time: '7 min',
    summary: 'Collect keeps records the user picks, until the app closes.',
    why: `<p>Sometimes the app must remember what the user picked: a basket of items, a set of selected tasks. A <b>collection</b> holds those records while the app runs. Use <b>Collect</b> to add a record, such as the one the user tapped.</p>
      <p>A collection lives only in the running app. When the app closes, it starts empty, so anything that must last belongs in the data source, not a collection.</p>
      <p>Add each record once. Collecting the same record twice gives duplicates, which show up as the same item appearing twice.</p>`,
    quiz: { q: 'A user picks several tasks to review together. Where should the picks be kept while the app runs?', opts: ['In a collection, using Collect', 'In a label that only shows the last pick', 'Nowhere, they are shown on screen anyway'], a: 0 },
    guided: { task: 'When the user taps <b>Review deck</b>, add it to a collection named <b>Picked</b>.', steps: ['Set the button\'s OnSelect to Collect(Picked, 2), using the id of Review deck.', 'Press Play, tap the button, and check Picked holds Review deck.'], par: 3, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief' }, { id: 2, title: 'Review deck' }] }, controls: [] }, check: s => { const p = (s.collections || {}).Picked || []; return p.length === 1 && p[0].title === 'Review deck'; } },
    unguided: { task: 'Collect <b>Write brief</b> and <b>Book room</b> into a collection named <b>Picked</b>, each one time, so it holds exactly two records.', hint: 'Collect each record once. For each one: add a button, set its OnSelect to Collect(Picked, id), then press Play and tap it. Collecting the same one twice gives a duplicate.', par: 6, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief' }, { id: 2, title: 'Review deck' }, { id: 3, title: 'Book room' }] }, controls: [] }, check: s => { const p = (s.collections || {}).Picked || []; const titles = p.map(x => x.title).sort(); return p.length === 2 && titles[0] === 'Book room' && titles[1] === 'Write brief'; } },
    real: 'In Power Apps, use Collect(CollectionName, Record) in an OnSelect formula. Here the record is named by its id, such as Collect(Picked, 2).',
  },
  {
    id: 'patch', group: 'Data and lists', title: 'Save a change back to the data', time: '8 min',
    summary: 'Patch changes one record in the data source, and only that record.',
    why: `<p>When the user changes something in the app, the change must be saved to the data, or it is lost when the app closes. <b>Patch</b> updates one record: you name the table, the record to change, and the new values.</p>
      <p>Patch changes only the fields you list. Other fields on the record stay as they were, so you can update one value without rewriting the whole record.</p>
      <p>Check the record id first. A Patch aimed at the wrong record changes someone else's data, and nothing warns you that it was the wrong one.</p>`,
    quiz: { q: 'A user marks one task done. Which change saves it without touching other tasks?', opts: ['Patch that task\'s record, setting done to yes', 'Patch every task to done', 'Collect the task into a list'], a: 0 },
    guided: { task: 'When the user taps <b>Done</b> for <b>Write brief</b> (id 1), patch its <b>done</b> field to <b>yes</b>. Leave Book room as it is.', steps: ['Set the Done button\'s OnSelect to Patch(Tasks, 1, "yes").', 'Press Play, tap the button, and check only Write brief changed.'], par: 3, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief', done: 'no' }, { id: 2, title: 'Book room', done: 'no' }] }, controls: [] }, check: s => { const t = s.tables.Tasks; return t[0].done === 'yes' && t[1].done === 'no'; } },
    unguided: { task: 'Mark <b>Book room</b> (id 2) as done, with <b>done</b> set to <b>yes</b>. Its title must stay Book room.', hint: 'Patch the record with id 2, changing only done. Set the button\'s OnSelect, press Play, then tap it.', par: 3, setup: { tables: { Tasks: [{ id: 1, title: 'Write brief', done: 'no' }, { id: 2, title: 'Book room', done: 'no' }] }, controls: [] }, check: s => { const t = s.tables.Tasks; return t[1].done === 'yes' && t[1].title === 'Book room' && t[0].done === 'no'; } },
    real: 'In Power Apps, use Patch(DataSource, Record, Value) in an OnSelect formula. This simulator sets the done field, and the record is named by its id.',
  },
];
if (typeof module !== 'undefined') module.exports = POWERAPPS_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerapps = { name: 'Power Apps', lessons: POWERAPPS_LESSONS };
})();
