(function () {
// check(s): s.objs [{id,kind,x,y,w,h,text,page}] (page 1..n or 'm' for the master), s.mastering, s.byText(text)
const B = (id, x, y, text, kind = 'text', page = 1, w = 170, h = 50) => ({ id, kind, x, y, w, h, text, page });
const texts = (s, pg) => s.objs.filter(o => o.kind === 'text' && o.page === pg).map(o => o.text.trim());
const gaps = (list, p, z) => { const a = [...list].sort((m, n) => m[p] - n[p]), g = []; for (let i = 1; i < a.length; i++) g.push(a[i][p] - (a[i - 1][p] + a[i - 1][z])); return g; };
const even = g => g.length > 0 && g.every(x => Math.abs(x - g[0]) <= 1);
const PUBLISHER_LESSONS = [
  {
    id: 'text-boxes', title: 'Add text boxes', time: '5 min',
    summary: 'In Publisher, every piece of text lives in its own box.',
    why: `<p>A Publisher page is built from <b>boxes</b>: text boxes, pictures and shapes. Unlike a word processor, text does not flow across the page by itself. You place a <b>text box</b> wherever you want words.</p>
      <p>That gives you control over layout, so you can put a headline here and details there. It also means you manage each box: position it, size it, and fill it.</p>
      <p>Pick Text Box, click the page, then <b>start typing</b>. Press Enter to finish the label.</p>`,
    quiz: { q: 'Where does text go on a Publisher page?', opts: ['In a text box that you place', 'Straight onto the page like in Word', 'Only in the header'], a: 0 },
    guided: { task: 'Add two text boxes: <b>Summer Sale</b> and <b>Everything 20% off</b>.', steps: ['Click Text Box in the Objects list, then click the page.', 'Type Summer Sale and press Enter.', 'Add a second text box and type Everything 20% off.'], par: 4, setup: { pages: 1, objs: [] }, check: s => { const t = texts(s, 1); return t.includes('Summer Sale') && t.includes('Everything 20% off'); } },
    unguided: { task: 'Add two text boxes: <b>Open Day</b> and <b>Saturday 10am</b>.', hint: 'Text Box, click the page, type, Enter. Twice.', par: 4, setup: { pages: 1, objs: [] }, check: s => { const t = texts(s, 1); return t.includes('Open Day') && t.includes('Saturday 10am'); } },
    real: 'In Publisher, drag a text box on the page and type. Drag its corner handles to resize it, and use Text Box Tools > Format to style it.',
  },
  {
    id: 'align', title: 'Align and distribute', time: '6 min',
    summary: 'Neat layouts come from alignment, not from nudging by eye.',
    why: `<p>Objects that almost line up look like a mistake. <b>Align</b> snaps the selected objects to a shared edge or centre exactly, which is faster and more precise than dragging.</p>
      <p><b>Distribute</b> spaces three or more objects <b>evenly</b>, keeping the first and last where they are and adjusting the ones between.</p>
      <p>Select all the objects (<kbd>Ctrl</kbd>+<kbd>A</kbd>, or Shift+click), then align and distribute. Align first, then distribute.</p>`,
    quiz: { q: 'What does Distribute do to the objects you select?', opts: ['Spaces them evenly between the first and last', 'Makes them the same size', 'Moves them all to the left edge'], a: 0 },
    guided: { task: 'Align the three boxes by their <b>left edges</b> and space them <b>evenly down the page</b>.', steps: ['Press Ctrl+A to select all three boxes.', 'Click Align Left.', 'Click Distribute Vertically.'], par: 2, setup: { pages: 1, objs: [B('a', 30, 20, 'Welcome'), B('b', 120, 120, 'About us'), B('c', 60, 270, 'Contact')] }, check: s => { const o = s.objs; return new Set(o.map(x => x.x)).size === 1 && even(gaps(o, 'y', 'h')); } },
    unguided: { task: 'Line the four shapes up on the <b>same horizontal line</b> (Align Middle) and space them <b>evenly across</b>.', hint: 'Ctrl+A, Align Middle, then Distribute Horizontally.', par: 2, setup: { pages: 1, objs: [B('a', 20, 30, '1', 'shape', 1, 110, 60), B('b', 170, 120, '2', 'shape', 1, 110, 60), B('c', 260, 60, '3', 'shape', 1, 110, 60), B('d', 470, 200, '4', 'shape', 1, 110, 60)] }, check: s => { const o = s.objs; return new Set(o.map(x => x.y + x.h / 2)).size === 1 && even(gaps(o, 'x', 'w')); } },
    real: 'In Publisher, select objects and use Arrange > Align. Turn on Layout Guides in Page Design to see the page grid.',
  },
  {
    id: 'master', title: 'Use the Master Page', time: '6 min',
    summary: 'Put repeating items once, and they appear on every page.',
    why: `<p>A logo, a footer or a "Confidential" note belongs on <b>every page</b>. Copying it onto each page works until you need to change it, and then you must edit every copy.</p>
      <p>The <b>Master Page</b> holds items that repeat. Whatever you place there shows on all pages, and you edit it in one place. It is the same idea as the Slide Master in PowerPoint.</p>
      <p>Switch to Master Page view, add the item, then switch back. The item shows faintly on each page and can only be changed from the master.</p>`,
    quiz: { q: 'Where should a company logo go if it appears on all pages?', opts: ['On the Master Page, once', 'Copied onto each page', 'Only on page 1'], a: 0 },
    guided: { task: 'Add a <b>Picture</b> to the <b>Master Page</b> so it appears on every page.', steps: ['Click Master Page to switch views.', 'Click Picture, then click the page.', 'Click Master Page again to return to the pages.'], par: 3, setup: { pages: 3, objs: [] }, check: s => { const p = s.objs.filter(o => o.kind === 'picture'); return p.length === 1 && p[0].page === 'm' && !s.mastering; }, warn: s => s.objs.some(o => o.kind === 'picture' && o.page !== 'm') ? 'That picture is on one page only. Use the Master Page for things that repeat.' : '' },
    unguided: { task: 'Add a text box <b>Confidential</b> to the <b>Master Page</b>.', hint: 'Master Page view first, then a Text Box, then go back.', par: 4, setup: { pages: 3, objs: [B('t', 40, 40, 'Annual Report', 'text', 1)] }, check: s => { const o = s.objs.filter(x => x.text.trim() === 'Confidential'); return o.length === 1 && o[0].page === 'm' && !s.mastering; }, warn: s => s.objs.some(o => o.text.trim() === 'Confidential' && o.page !== 'm') ? 'That text is on one page only. Add it in Master Page view.' : '' },
    real: 'In Publisher, open the Master Page view from View > Master Page. Items you place there appear on every page, and page numbers are usually added there.',
  },
];
if (typeof module !== 'undefined') module.exports = PUBLISHER_LESSONS; else (window.CATALOG = window.CATALOG || {}).publisher = { name: 'Publisher', lessons: PUBLISHER_LESSONS };
})();
