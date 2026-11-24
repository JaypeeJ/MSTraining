(function () {
// check(s): s.objs [{id,kind,x,y,w,h,text,data?}], s.conns [{from,to,text}], s.byText(text), s.lanes(), s.orphans()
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
  {
    id: 'lanes', group: 'Diagrams for people', title: 'Show who does each step with swimlanes', time: '7 min',
    summary: 'Tag each step with its owner so responsibility is visible at a glance.',
    why: `<p>A process is easier to trust when you can see <b>who</b> does each step. A swimlane diagram groups steps by role, so a reader can see at once where work passes from one person to another, and where it waits.</p>
      <p>Give each shape an <b>owner</b> as shape data, rather than writing the name into the label. The label says what happens; the owner says who does it. You can then check that every step has someone responsible.</p>
      <p>Hand-offs are the places most processes break. Look at each connector that crosses from one owner to another and ask whether the receiver knows the work is coming.</p>`,
    quiz: { q: 'Why give each step an owner in the diagram?', opts: ['So a reader can see who is responsible for each step and where work changes hands', 'So the shapes look more colourful', 'Visio needs an owner before it saves the file'], a: 0 },
    guided: { task: 'Give the steps their owners: <b>Receive order</b> and <b>Pack order</b> belong to <b>Warehouse</b>, and <b>Send invoice</b> belongs to <b>Finance</b>.', steps: ['Click Receive order, then set its owner to Warehouse in the shape data.', 'Repeat for Pack order and Send invoice.'], par: 3, setup: { objs: [{ id: 'a', kind: 'process', x: 40, y: 80, w: 130, h: 56, text: 'Receive order' }, { id: 'b', kind: 'process', x: 230, y: 80, w: 130, h: 56, text: 'Pack order' }, { id: 'c', kind: 'process', x: 420, y: 80, w: 130, h: 56, text: 'Send invoice' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }, { id: 'y', from: 'b', to: 'c', text: '' }] }, check: s => { const own = t => { const x = s.byText(t); return !!x && !!x.data && x.data.owner; }; return own('Receive order') === 'Warehouse' && own('Pack order') === 'Warehouse' && own('Send invoice') === 'Finance'; } },
    unguided: { task: 'Assign owners so each lane is clear: <b>Approve refund</b> belongs to <b>Manager</b>, and <b>Issue refund</b> belongs to <b>Finance</b>.', hint: 'Select each shape and set its owner in the shape data.', par: 2, setup: { objs: [{ id: 'a', kind: 'process', x: 60, y: 80, w: 130, h: 56, text: 'Approve refund' }, { id: 'b', kind: 'process', x: 260, y: 80, w: 130, h: 56, text: 'Issue refund' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }] }, check: s => { const own = t => { const x = s.byText(t); return !!x && !!x.data && x.data.owner; }; return own('Approve refund') === 'Manager' && own('Issue refund') === 'Finance'; } },
    real: 'In Visio, use Insert > Swimlanes to draw lanes, then drag each shape into the lane of its owner. Shape Data holds values such as owner and cost.',
  },
  {
    id: 'orphans', group: 'Diagrams for people', title: 'Find steps that connect to nothing', time: '6 min',
    summary: 'A step with no arrow in or out is a gap in the process.',
    why: `<p>Every step in a flowchart should be reached from somewhere and lead somewhere, except the start and the end. A shape with <b>no connector</b> is an orphan: either a step that was forgotten, or a leftover that no longer belongs.</p>
      <p>Check the diagram once it is drawn. Every step should have an arrow in (except the start) and an arrow out (except the end). Each missing arrow is a question: does the process really stop here, or did a connection go missing?</p>
      <p>A diagram with orphans looks finished but describes a process that cannot run as drawn.</p>`,
    quiz: { q: 'A step in your flowchart has no arrow leading into it or out of it. What does that mean?', opts: ['It is a gap: the step is either forgotten or does not belong', 'It is a normal decision shape', 'Visio will connect it automatically'], a: 0 },
    guided: { task: 'Find the step that connects to nothing, <b>Notify customer</b>, and connect it so it follows <b>Ship order</b>. Then the diagram has no orphans.', steps: ['Look for the shape with no arrows touching it.', 'Use the Connector tool to join Ship order to Notify customer.'], par: 1, setup: { objs: [{ id: 'a', kind: 'start', x: 40, y: 90, w: 120, h: 50, text: 'Start' }, { id: 'b', kind: 'process', x: 220, y: 90, w: 130, h: 56, text: 'Ship order' }, { id: 'c', kind: 'process', x: 420, y: 90, w: 140, h: 56, text: 'Notify customer' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }] }, check: s => s.orphans().length === 0 && s.conns.some(c => c.from === s.byText('Ship order').id && c.to === s.byText('Notify customer').id), warn: s => s.orphans().length ? 'There is still a step with no connector: ' + s.orphans().join(', ') + '.' : '' },
    unguided: { task: 'The diagram has a forgotten step, <b>Archive file</b>. Connect it after <b>Close ticket</b> so the process ends properly, with no orphans left.', hint: 'Connect Close ticket to Archive file. The diagram then has no orphan steps.', par: 1, setup: { objs: [{ id: 'a', kind: 'start', x: 40, y: 90, w: 120, h: 50, text: 'Open ticket' }, { id: 'b', kind: 'process', x: 220, y: 90, w: 130, h: 56, text: 'Fix issue' }, { id: 'c', kind: 'process', x: 420, y: 90, w: 130, h: 56, text: 'Close ticket' }, { id: 'd', kind: 'process', x: 420, y: 230, w: 130, h: 56, text: 'Archive file' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }, { id: 'y', from: 'b', to: 'c', text: '' }] }, check: s => s.orphans().length === 0 && s.conns.some(c => c.from === s.byText('Close ticket').id && c.to === s.byText('Archive file').id) },
    real: 'In Visio, use the Diagram Validation options (Process tab) to check for shapes that are not connected, and fix them before you share the diagram.',
  },
  {
    id: 'shape-data', group: 'Diagrams for people', title: 'Attach data to shapes', time: '6 min',
    summary: 'Store the facts about a step on the step, not in a separate list.',
    why: `<p><b>Shape data</b> stores facts about a shape: its owner, its time, its cost, its system. The shape carries the facts, so they stay with the step when the diagram is moved, copied, or reused.</p>
      <p>Use shape data for information that varies from step to step. Keep the shape's label short and readable, and let the data hold the detail. A reader who needs the cost of a step can look it up without a separate spreadsheet.</p>
      <p>Be consistent: use the same name for the same kind of data (always "owner", never a mix of "owner" and "responsible") so that you can count, filter, or report on it later.</p>`,
    quiz: { q: 'Where is the best place to record how long each step takes?', opts: ['As shape data on that step', 'In the shape label, mixed into the text', 'In a separate document nobody updates'], a: 0 },
    guided: { task: 'Record the time for <b>Review</b> as <b>2 days</b> in its shape data, using the name <b>time</b>.', steps: ['Click the Review shape.', 'Add shape data: name it time and set it to 2 days.'], par: 1, setup: { objs: [{ id: 'a', kind: 'process', x: 60, y: 90, w: 130, h: 56, text: 'Draft' }, { id: 'b', kind: 'process', x: 260, y: 90, w: 130, h: 56, text: 'Review' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }] }, check: s => { const r = s.byText('Review'); return !!r && !!r.data && r.data.time === '2 days' && !/2 days/.test(r.text || ''); }, warn: s => { const r = s.byText('Review'); return r && /\d/.test(r.text || '') ? 'Keep the time in shape data, not in the label. The label should only say what the step is.' : ''; } },
    unguided: { task: 'Record the <b>cost</b> of <b>Print</b> as <b>£40</b> and its <b>system</b> as <b>Printer 2</b>, both in its shape data.', hint: 'Two data values on the same shape: cost and system.', par: 2, setup: { objs: [{ id: 'a', kind: 'process', x: 60, y: 90, w: 130, h: 56, text: 'Design' }, { id: 'b', kind: 'process', x: 260, y: 90, w: 130, h: 56, text: 'Print' }], conns: [{ id: 'x', from: 'a', to: 'b', text: '' }] }, check: s => { const p = s.byText('Print'); return !!p && !!p.data && p.data.cost === '£40' && p.data.system === 'Printer 2'; } },
    real: 'In Visio, right-click a shape and choose Shape Data, then add a row for each value. The Data tab can report every shape with a given value.',
  },
];
if (typeof module !== 'undefined') module.exports = VISIO_LESSONS; else (window.CATALOG = window.CATALOG || {}).visio = { name: 'Visio', lessons: VISIO_LESSONS };
})();
