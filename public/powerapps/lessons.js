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
];
if (typeof module !== 'undefined') module.exports = POWERAPPS_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerapps = { name: 'Power Apps', lessons: POWERAPPS_LESSONS };
})();
