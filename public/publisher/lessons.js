(function () {
// check(s): s.objs [{id,kind,x,y,w,h,text,page}] (page 1..n or 'm' for the master), s.mastering, s.byText(text), s.pages, s.overflows()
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
  {
    id: 'pages', group: 'Multi-page and print', title: 'Build a two-page publication', time: '7 min',
    summary: 'Add a page, then put each piece of content on the page it belongs to.',
    why: `<p>A newsletter, a menu, or a brochure usually runs over several pages. Add a page when the content needs one, then place each object on the page where it belongs.</p>
      <p>Keep <b>one idea per page</b>. A reader turns the page expecting something new. Content that spills onto the wrong page confuses the reader, even if the design looks fine.</p>
      <p>Check the page order once the publication is finished. A page added at the end is easy to forget, and an empty page prints as a blank sheet.</p>`,
    quiz: { q: 'Your publication has two pages and the prices belong on page 2. Where should you place them?', opts: ['On page 2', 'On page 1, so they are seen first', 'On the master page, so they appear on both'], a: 0 },
    guided: { task: 'Add a second page, then move the <b>Prices</b> text box from page 1 onto page 2.', steps: ['Click Add Page.', 'Select the Prices box, then move it to page 2.'], par: 2, setup: { pages: 1, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Our menu', page: 1 }, { id: 'b', kind: 'text', x: 40, y: 120, w: 170, h: 50, text: 'Prices', page: 1 }] }, check: s => s.pages >= 2 && s.byText('Prices').page === 2 && s.byText('Our menu').page === 1 },
    unguided: { task: 'Add a third page and move the <b>Contact us</b> box onto it. Keep the other boxes where they are.', hint: 'Add a page first, then move only the Contact us box.', par: 2, setup: { pages: 2, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Welcome', page: 1 }, { id: 'b', kind: 'text', x: 40, y: 120, w: 170, h: 50, text: 'Specials', page: 2 }, { id: 'c', kind: 'text', x: 40, y: 200, w: 170, h: 50, text: 'Contact us', page: 2 }] }, check: s => s.pages >= 3 && s.byText('Contact us').page === 3 && s.byText('Specials').page === 2 && s.byText('Welcome').page === 1 },
    real: 'In Publisher, use Insert > Page to add pages, and the Pages pane to drag them into order. Ctrl+click objects to move several at once to another page.',
  },
  {
    id: 'print-check', group: 'Multi-page and print', title: 'Check text fits before you print', time: '6 min',
    summary: 'Text that does not fit its box is cut off on paper.',
    why: `<p>On screen, text that is too long for its box can look fine. On paper it is <b>cut off</b>. Before you print or send a publication, check that every text box holds all its words.</p>
      <p>The fix is to make the box bigger, shorten the text, or use a smaller font. Prefer shortening: a headline that fits on one line is easier to read than a small one that is squeezed.</p>
      <p>A printed mistake costs more than a screen one. Check once more after any change to the text or the font.</p>`,
    quiz: { q: 'A headline looks fine on screen but is cut off on the printed sheet. What is the likely cause?', opts: ['The text is too long for its box', 'The printer is broken', 'The headline is in the wrong font colour'], a: 0 },
    guided: { task: 'The <b>Summer headline</b> box is too small for its text. Make the text fit by shortening it to <b>Summer sale</b>, so nothing is cut off.', steps: ['Check the print warning for overflowing text.', 'Shorten the text in the box to Summer sale.'], par: 1, setup: { pages: 1, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Summer headline in the window of the high street shop front for the sale', page: 1 }] }, check: s => s.overflows().length === 0 && s.byText('Summer sale') !== undefined },
    unguided: { task: 'Two boxes overflow. Fix <b>both</b> so no text is cut off: shorten the long one, and do not change the short one.', hint: 'The status line names the boxes that overflow. Shorten only those.', par: 2, setup: { pages: 1, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Our new spring collection arrives this weekend in store', page: 1 }, { id: 'b', kind: 'text', x: 240, y: 40, w: 170, h: 50, text: 'Open daily', page: 1 }, { id: 'c', kind: 'text', x: 40, y: 140, w: 170, h: 50, text: 'Free parking is available for all customers visiting the shop', page: 1 }] }, check: s => s.overflows().length === 0 && s.byText('Open daily') !== undefined },
    real: 'In Publisher, select a text box and look for the overflow indicator, or use Text Fit to shrink text to the box. Use Print Preview before you print.',
  },
  {
    id: 'page-numbers', group: 'Multi-page and print', title: 'Number pages from the master page', time: '6 min',
    summary: 'Put the page number once on the master, and it counts itself.',
    why: `<p>A page number typed on each page is a mistake waiting to happen: the next page you add will have the wrong number. Put the number on the <b>Master Page</b>, and every page gets its own number automatically.</p>
      <p>Items on the master repeat on every page, so one change updates them all. Use the master for anything that appears throughout the publication: page numbers, a logo, a footer.</p>
      <p>Keep master items clear of the content, so they do not overlap the text on each page.</p>`,
    quiz: { q: 'You want page numbers on every page, and more pages may be added later. Where should you place the number?', opts: ['Once on the Master Page', 'Typed on each page', 'On the last page only'], a: 0 },
    guided: { task: 'Add a text box with the page number label <b>Page</b> to the <b>Master Page</b>, so it shows on every page.', steps: ['Click Master Page to switch to it.', 'Add a Text Box, then type Page and press Enter to finish the label.', 'Click Master Page again to return.'], par: 4, setup: { pages: 2, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Chapter one', page: 1 }, { id: 'b', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Chapter two', page: 2 }] }, check: s => !s.mastering && s.objs.some(o => o.page === 'm' && o.kind === 'text' && o.text.trim() === 'Page') && !s.objs.some(o => o.text.trim() === 'Page' && o.page !== 'm') },
    unguided: { task: 'Add the text <b>Confidential</b> to the <b>Master Page</b> so it appears on every page, and leave the page content alone.', hint: 'Switch to Master Page, add the text box, type the label and press Enter, then switch back.', par: 4, setup: { pages: 3, objs: [{ id: 'a', kind: 'text', x: 40, y: 40, w: 170, h: 50, text: 'Annual report', page: 1 }] }, check: s => !s.mastering && s.objs.some(o => o.page === 'm' && o.text.trim() === 'Confidential') && s.byText('Annual report').page === 1 },
    real: 'In Publisher, use View > Master Page. Insert page numbers from Insert > Page Number so each page counts itself.',
  },
];
if (typeof module !== 'undefined') module.exports = PUBLISHER_LESSONS; else (window.CATALOG = window.CATALOG || {}).publisher = { name: 'Publisher', lessons: PUBLISHER_LESSONS };
})();
