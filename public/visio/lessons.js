(function () {
// check(s): s.objs [{id,kind,x,y,w,h,text}], s.conns [{from,to,text}], s.byText(text)
const O = (id, kind, x, y, text) => ({ id, kind, x, y, w: { start: 120, process: 130, decision: 130 }[kind], h: { start: 50, process: 56, decision: 80 }[kind], text });
const kind = (s, t, k) => { const o = s.byText(t); return !!o && o.kind === k; };
const link = (s, a, b) => { const x = s.byText(a), y = s.byText(b); return x && y && s.conns.find(c => c.from === x.id && c.to === y.id); };
const VISIO_LESSONS = [
  {
    id: 'shapes', title: 'Choose the right flowchart shapes', time: '8 min',
    summary: 'Each shape has a meaning, so readers can follow without a legend.',
    why: `<p>In a flowchart the <b>shape is part of the message</b>. An oval (Start/End) marks where the process begins or ends, a rectangle is an action (Process), and a diamond is a <b>decision</b> with a question and two or more exits.</p>
      <p>Using the right shape means anyone can read your diagram the same way. A decision drawn as a rectangle hides that there is a choice.</p>
      <p>To add a shape, pick it from the Shapes pane and click the page. With the shape selected, <b>just start typing</b> to label it, then press Enter.</p>`,
    quiz: { q: 'Which shape do you use for a yes/no question in a flowchart?', opts: ['A diamond (Decision)', 'A rectangle (Process)', 'An oval (Start/End)'], a: 0 },
    guided: { task: 'Place a <b>Start/End</b> shape labelled <b>Start</b>, a <b>Process</b> labelled <b>Pack order</b>, and a <b>Decision</b> labelled <b>Shipped?</b>.', steps: ['Click Start/End in the Shapes pane, then click the page.', 'With it selected, type Start and press Enter.', 'Repeat for Process (Pack order) and Decision (Shipped?).'], par: 6, setup: { objs: [] }, check: s => kind(s, 'Start', 'start') && kind(s, 'Pack order', 'process') && kind(s, 'Shipped?', 'decision') },
    unguided: { task: 'Place a <b>Process</b> labelled <b>Review request</b>, a <b>Decision</b> labelled <b>Valid?</b> and a <b>Start/End</b> labelled <b>End</b>.', hint: 'Pick the shape, click the page, type the label, press Enter.', par: 6, setup: { objs: [] }, check: s => kind(s, 'Review request', 'process') && kind(s, 'Valid?', 'decision') && kind(s, 'End', 'start') },
    real: 'In Visio, open File > New > Basic Flowchart and compare the shape names in the Shapes pane. Each shape also has a tooltip explaining its meaning.',
  },
  {
    id: 'connect', title: 'Connect shapes', time: '6 min',
    summary: 'Connectors stay glued to shapes when you move them.',
    why: `<p>A <b>connector</b> is a line that is <b>glued</b> to two shapes. Move a shape and the connector follows. A plain line drawn near two shapes would be left behind.</p>
      <p>Choose the <b>Connector</b> tool, click the first shape, then click the next. Direction matters: the arrow shows the order of the process, so connect in the order things happen.</p>
      <p>Switch back to the <b>Pointer Tool</b> to select and move shapes again.</p>`,
    quiz: { q: 'You move a shape that has connectors glued to it. What happens to them?', opts: ['They follow the shape', 'They stay where they were', 'They are deleted'], a: 0 },
    guided: { task: 'Connect <b>Start</b> to <b>Pack order</b>, then <b>Pack order</b> to <b>End</b>, using the Connector tool.', steps: ['Click the Connector tool on the Home tab.', 'Click Start, then click Pack order.', 'Click Pack order, then click End.'], par: 2, setup: { objs: [O('a', 'start', 30, 150, 'Start'), O('b', 'process', 230, 147, 'Pack order'), O('c', 'start', 440, 150, 'End')] }, check: s => s.conns.length === 2 && !!link(s, 'Start', 'Pack order') && !!link(s, 'Pack order', 'End') },
    unguided: { task: 'Connect the four steps in order: <b>Receive, Check, Approve, Archive</b>.', hint: 'Connector tool, then click each pair in sequence.', par: 3, setup: { objs: [O('a', 'process', 20, 150, 'Receive'), O('b', 'process', 170, 150, 'Check'), O('c', 'process', 320, 150, 'Approve'), O('d', 'process', 460, 150, 'Archive')].map(o => ({ ...o, w: 100 })) }, check: s => s.conns.length === 3 && !!link(s, 'Receive', 'Check') && !!link(s, 'Check', 'Approve') && !!link(s, 'Approve', 'Archive') },
    real: 'In Visio, drag a shape after connecting it and watch the connector reroute. Press Ctrl+3 for the Connector tool and Ctrl+1 for the Pointer Tool.',
  },
  {
    id: 'decision', title: 'Label decision branches', time: '8 min',
    summary: 'Every exit from a decision needs a label.',
    why: `<p>A decision asks a question, so each line leaving it must say <b>which answer</b> it follows: Yes or No. Without labels the reader has to guess.</p>
      <p>Connect the decision to each outcome, then click a connector to select it and <b>type its label</b>. Check both branches are labelled and that they lead to different outcomes.</p>
      <p>A decision usually has one entry and two exits. If you need more than two outcomes, label each one clearly.</p>`,
    quiz: { q: 'Why label the lines that leave a decision shape?', opts: ['So readers know which answer leads where', 'To make the lines thicker', 'Visio requires labels'], a: 0 },
    guided: { task: 'Connect <b>In stock?</b> to both outcomes. Label the line to <b>Ship order</b> as <b>Yes</b> and the line to <b>Back-order</b> as <b>No</b>.', steps: ['Use the Connector tool from the decision to each outcome.', 'Click a connector to select it.', 'Type Yes or No and press Enter.'], par: 4, setup: { objs: [O('d', 'decision', 230, 40, 'In stock?'), O('s', 'process', 60, 230, 'Ship order'), O('b', 'process', 400, 230, 'Back-order')] }, check: s => { const y = link(s, 'In stock?', 'Ship order'), n = link(s, 'In stock?', 'Back-order'); return !!y && !!n && /^yes$/i.test(y.text.trim()) && /^no$/i.test(n.text.trim()); } },
    unguided: { task: 'From <b>Approved?</b>, <b>Yes</b> goes to <b>Pay invoice</b> and <b>No</b> goes to <b>Reject</b>.', hint: 'Connect each branch, then select the connector and type its label.', par: 4, setup: { objs: [O('d', 'decision', 230, 40, 'Approved?'), O('p', 'process', 60, 230, 'Pay invoice'), O('r', 'process', 400, 230, 'Reject')] }, check: s => { const y = link(s, 'Approved?', 'Pay invoice'), n = link(s, 'Approved?', 'Reject'); return !!y && !!n && /^yes$/i.test(y.text.trim()) && /^no$/i.test(n.text.trim()); } },
    real: 'In Visio, double-click a connector to type its label. Move the label by dragging its yellow handle.',
  },
];
if (typeof module !== 'undefined') module.exports = VISIO_LESSONS; else (window.CATALOG = window.CATALOG || {}).visio = { name: 'Visio', lessons: VISIO_LESSONS };
})();
