(function () {
// check(s): s.has('h1','Title'), s.q(sel), s.text(), s.count_of('x'), s.align(text) -> left|center|right|justify, s.tableData() rows of cell text,
// s.hf('header'|'footer') -> {shown,text,hasPn}, s.headings() / s.tocEntries() -> [{lvl,text}], s.comments [{id,anchor,text,author,resolved}], s.words()
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NEWS = 'Welcome to the autumn edition. This month we cover the new office, team news and training dates.';
const INV = 'Join us for lunch to celebrate the launch. There will be food, music and short speeches from the team, and everyone is welcome to bring a guest.';
const NOPN = s => { const f = s.hf('footer'); return f.shown && /\d/.test(f.text) && !f.hasPn ? 'A typed number is the same on every page. Use Insert > Page Number so it counts up by itself.' : ''; };
const SAMEDOC = s => (s.text().includes('budget is 4,000') ? '' : 'A comment suggests a change without editing the text. Leave the words as they are.');
const WORD_LESSONS = [
  {
    id: 'select-format', group: 'Basics', title: 'Select text, then format', time: '5 min',
    summary: 'The select-then-act rule behind every Word skill.',
    why: `<p>Word works in two moves: <b>select</b> what you want to change, then <b>apply</b> the change. Formatting only affects what is selected.</p>
      <p>Select without dragging: <b>double-click</b> picks a word, <b>triple-click</b> picks a paragraph, <kbd>Shift</kbd>+arrow keys extend by character, and <kbd>Ctrl</kbd>+<kbd>A</kbd> picks everything.</p>
      <p>With nothing selected, formatting applies to what you type <b>next</b>. The shortcuts <kbd>Ctrl</kbd>+<kbd>B</kbd>, <kbd>I</kbd> and <kbd>U</kbd> toggle bold, italic and underline. Press again to turn it off.</p>`,
    quiz: { q: 'You press Ctrl+B with nothing selected, then start typing. What happens?', opts: ['The text you type next is bold', 'The whole paragraph becomes bold', 'Nothing, you must select first'], a: 0 },
    guided: { task: 'Make the word <b>important</b> bold.', steps: ['Double-click the word "important" to select it.', 'Press Ctrl+B, or click the B button on the Home tab.'], par: 1, setup: { html: '<p>Please read this note carefully. The most important item is the deadline.</p><p>Thank you for your help.</p>' }, check: s => s.has('b,strong', 'important') },
    unguided: { task: 'Underline the word <b>Friday</b>.', hint: 'Double-click the word, then press Ctrl+U.', par: 1, setup: { html: '<p>The report is due on Friday afternoon.</p><p>Please send it to the team.</p>' }, check: s => s.has('u', 'Friday') },
    real: 'In Word, triple-click a paragraph, then press Ctrl+I. Press Ctrl+Z to undo and watch the whole paragraph change back at once.',
  },
  {
    id: 'styles', group: 'Basics', title: 'Styles and headings', time: '8 min',
    summary: 'Why a real heading beats big bold text.',
    why: `<p>A <b>style</b> is a saved set of formatting with a meaning. <b>Heading 1</b> says "this is a main title", and <b>Heading 2</b> says "this is a section under it".</p>
      <p>Making text big and bold only changes how it <b>looks</b>. A real heading also lets Word build a navigation pane and a table of contents, helps screen readers, and lets you restyle every heading at once by changing the style.</p>
      <p>A style applies to the whole paragraph, so you only need to click inside the line, not select it.</p>`,
    quiz: { q: 'Why use Heading 1 instead of making text large and bold?', opts: ['Word can build contents and navigation from headings, and one style change updates them all', 'Heading 1 prints darker', 'Large bold text is not allowed'], a: 0 },
    guided: { task: 'Apply <b>Heading 1</b> to "Quarterly Report", and <b>Heading 2</b> to "Summary" and "Next steps".', steps: ['Click anywhere in the line "Quarterly Report".', 'Click Heading 1 in the Styles group.', 'Do the same for Summary and Next steps with Heading 2.'], par: 3, setup: { html: '<p>Quarterly Report</p><p>Summary</p><p>Sales grew in every region.</p><p>Next steps</p><p>Hire two analysts.</p>' }, check: s => s.has('h1', 'Quarterly Report') && s.has('h2', 'Summary') && s.has('h2', 'Next steps'), warn: s => s.has('b,strong', 'Summary') || s.has('b,strong', 'Next steps') ? 'Bold only changes the look. Use the Styles group so Word knows it is a heading.' : '' },
    unguided: { task: 'Make "Project Plan" a <b>Heading 1</b>, and "Risks" and "Budget" <b>Heading 2</b>.', hint: 'Click inside each line and choose the style. No selecting needed.', par: 3, setup: { html: '<p>Project Plan</p><p>Risks</p><p>Weather may delay the build.</p><p>Budget</p><p>We have 40,000 approved.</p>' }, check: s => s.has('h1', 'Project Plan') && s.has('h2', 'Risks') && s.has('h2', 'Budget'), warn: s => s.has('b,strong', 'Risks') || s.has('b,strong', 'Budget') ? 'Bold only changes the look. Use the Styles group.' : '' },
    real: 'In Word, apply Heading 1 and 2, then open View > Navigation Pane. Your headings become a clickable outline, which bold text never gives you.',
  },
  {
    id: 'lists', group: 'Basics', title: 'Bulleted and numbered lists', time: '5 min',
    summary: 'Lists are structure: items, order, and levels.',
    why: `<p>A list is not lines with a symbol typed in front. It is a <b>structure</b> where Word knows each line is an item, so spacing and indents stay consistent and the numbering updates itself.</p>
      <p>Use <b>bullets</b> when order does not matter and <b>numbers</b> when it does (steps). Select the lines, then click the list button.</p>
      <p>While typing a list, <kbd>Enter</kbd> starts the next item, and <kbd>Enter</kbd> on an empty item ends the list. <kbd>Tab</kbd> indents an item to a sub-level.</p>`,
    quiz: { q: 'Which list type suits the steps of a procedure?', opts: ['Numbered, because the order matters', 'Bulleted, because it looks cleaner', 'Neither, type the numbers yourself'], a: 0 },
    guided: { task: 'Turn <b>Milk, Eggs and Bread</b> into a bulleted list.', steps: ['Drag from the start of "Milk" to the end of "Bread" to select the three lines.', 'Click Bullets on the Home tab.'], par: 1, setup: { html: '<p>Shopping</p><p>Milk</p><p>Eggs</p><p>Bread</p><p>Thanks!</p>' }, check: s => s.q('ul li').map(e => e.textContent.trim()).join('|') === 'Milk|Eggs|Bread' },
    unguided: { task: 'Make the three steps a <b>numbered</b> list.', hint: 'Select the three step lines, then click Numbering.', par: 1, setup: { html: '<p>How to save</p><p>Open the file</p><p>Edit the text</p><p>Save the file</p><p>That is all.</p>' }, check: s => s.q('ol li').map(e => e.textContent.trim()).join('|') === 'Open the file|Edit the text|Save the file' },
    real: 'In Word, type 1. then a space, then text, and press Enter. Word starts a numbered list for you automatically.',
  },
  {
    id: 'find-replace', group: 'Basics', title: 'Find and Replace', time: '6 min',
    summary: 'Fix every occurrence in one pass, and avoid the traps.',
    why: `<p>Fixing the same word by hand misses some and wastes time. <b>Find and Replace</b> (<kbd>Ctrl</kbd>+<kbd>H</kbd>) changes every match in one pass and reports how many it changed.</p>
      <p>The trap: Replace All changes <b>every</b> match, including inside other words. Replacing "cat" also changes "category". Check the count it reports, and tick <b>Match case</b> or <b>Find whole words only</b> in real Word when that matters.</p>`,
    quiz: { q: 'You Replace All "cat" with "dog". What goes wrong?', opts: ['"category" becomes "dogegory"', 'Nothing, Replace All only changes whole words', 'Only the first "cat" changes'], a: 0 },
    guided: { task: 'Replace every <b>Q3</b> with <b>Q4</b> using Find and Replace.', steps: ['Press Ctrl+H (or click Replace).', 'Type Q3 in "Find what" and Q4 in "Replace with".', 'Click Replace All and check the count says 3.'], par: 2, setup: { html: '<p>Q3 sales rose 8%. In Q3 we hired five people.</p><p>The Q3 report is due Friday.</p>' }, check: s => !s.text().includes('Q3') && s.count_of('Q4') === 3 },
    unguided: { task: 'Replace every <b>Acme</b> with <b>Zenith</b>.', hint: 'Ctrl+H, fill both boxes, Replace All.', par: 2, setup: { html: '<p>Dear Acme team,</p><p>Acme has been our partner for years. We value Acme highly.</p><p>Regards, the Acme account manager</p>' }, check: s => !s.text().includes('Acme') && s.count_of('Zenith') === 4 },
    real: 'In real Word, press Ctrl+H, click More, and try Match case and Find whole words only on a word like "on".',
  },
  {
    id: 'alignment', group: 'Page layout', title: 'Align paragraphs', time: '5 min',
    summary: 'Left, center, right and justified: a setting for the whole paragraph.',
    why: `<p><b>Alignment</b> is a paragraph setting. You do not need to select the words: click anywhere inside the paragraph and choose the alignment, and the whole paragraph changes.</p>
      <p>Use it with purpose. <b>Left</b> is the easiest to read for body text. <b>Center</b> suits titles. <b>Right</b> suits dates and page numbers. <b>Justify</b> makes both edges straight, but can leave odd gaps between words in narrow columns.</p>
      <p>The shortcut for center is <kbd>Ctrl</kbd>+<kbd>E</kbd>. Align the heading and the date once, instead of adding spaces to push text across.</p>`,
    quiz: { q: 'You want to center a title. What do you need to select first?', opts: ['Nothing: click inside the paragraph', 'The whole document', 'Every word of the title'], a: 0 },
    guided: { task: '<b>Center</b> the title <b>Company Newsletter</b> and <b>right-align</b> the date <b>October 2026</b>. Leave the paragraph left-aligned.', steps: ['Click inside the title line, then click Center.', 'Click inside the date line, then click Right.'], par: 2, setup: { html: `<p>Company Newsletter</p><p>October 2026</p><p>${NEWS}</p>` }, check: s => s.align('Company Newsletter') === 'center' && s.align('October 2026') === 'right' && s.align(NEWS) === 'left' },
    unguided: { task: '<b>Center</b> the heading <b>You are invited</b> and <b>justify</b> the long paragraph. Leave the last line alone.', hint: 'Click inside each paragraph, then use Center and Justify. Ctrl+E also centers.', par: 2, setup: { html: `<p>You are invited</p><p>${INV}</p><p>Friday, 12 noon</p>` }, check: s => s.align('You are invited') === 'center' && s.align(INV) === 'justify' && s.align('Friday, 12 noon') === 'left' },
    real: 'In Word, click in a paragraph and press Ctrl+E to center, Ctrl+L for left, Ctrl+R for right and Ctrl+J to justify. Compare justified and left-aligned text in a narrow column.',
  },
  {
    id: 'tables', group: 'Page layout', title: 'Insert and fill a table', time: '8 min',
    summary: 'Rows and columns that stay lined up, and Tab to move and grow.',
    why: `<p>A <b>table</b> puts information in rows and columns so it stays lined up. Never use spaces or tab stops to fake columns: change one word and everything shifts.</p>
      <p>Choose the number of <b>columns</b> and <b>rows</b> you need, then click into the first cell and type. <kbd>Tab</kbd> moves to the next cell, and pressing <kbd>Tab</kbd> in the <b>last cell</b> adds a new row, so you never need to count rows in advance.</p>
      <p>Put headings in the first row so readers know what each column holds.</p>`,
    quiz: { q: 'How do you add a new row at the end of a table while you are typing?', opts: ['Press Tab in the last cell', 'Press Enter in the last cell', 'Delete the table and start again'], a: 0 },
    guided: { task: 'Insert a table with <b>3 columns and 2 rows</b>. Fill it: <b>Name, Role, Email</b> in the first row and <b>Ana, Designer, ana@x.com</b> in the second.', steps: ['Click in the empty line, open the Insert tab and click Table.', 'Choose 3 columns and 2 rows and click OK.', 'Type each cell, pressing Tab to move to the next.'], par: 2, setup: { html: '<p>Team contacts</p><p><br></p>' }, check: s => eq(s.tableData(), [['Name', 'Role', 'Email'], ['Ana', 'Designer', 'ana@x.com']]) },
    unguided: { task: 'Make a price list as a table with <b>2 columns and 3 rows</b>: <b>Item, Price</b> / <b>Tea, 3</b> / <b>Coffee, 4</b>.', hint: 'Insert a 2 by 2 table, then press Tab in the last cell to add the third row.', par: 2, setup: { html: '<p>Price list</p><p><br></p>' }, check: s => eq(s.tableData(), [['Item', 'Price'], ['Tea', '3'], ['Coffee', '4']]) },
    real: 'In Word, use Insert > Table and drag across the grid to pick the size. Press Tab in the last cell to add a row, and try the Table Design tab for styles.',
  },
  {
    id: 'header-footer', group: 'Page layout', title: 'Headers, footers and page numbers', time: '6 min',
    summary: 'Write it once and it appears on every page.',
    why: `<p>Text in the <b>header</b> (top margin) and <b>footer</b> (bottom margin) repeats on <b>every page</b>. You type it once and change it once, which is far better than copying it onto each page.</p>
      <p>Use a <b>page number field</b> (Insert, Page Number), not a typed digit. A typed "1" would say 1 on every page, while the field counts up by itself and keeps counting when pages are added.</p>
      <p>Typical uses: a document title or "Confidential" in the header or footer, and page numbers in the footer.</p>`,
    quiz: { q: 'Why use Insert > Page Number instead of typing 1 in the footer?', opts: ['It counts up on each page automatically', 'It prints in colour', 'Word does not allow digits in a footer'], a: 0 },
    guided: { task: 'Add the footer text <b>Confidential</b> and a <b>page number</b>.', steps: ['Open the Insert tab and click Footer.', 'Type Confidential in the footer.', 'Click Page Number.'], par: 2, setup: { html: '<h1>Project plan</h1><p>This plan covers the next three months.</p>' }, check: s => { const f = s.hf('footer'); return f.shown && /confidential/i.test(f.text) && f.hasPn; }, warn: NOPN },
    unguided: { task: 'Add the header text <b>Quarterly Report</b> and a <b>page number</b>.', hint: 'Insert > Header for the text, and Insert > Page Number for the number.', par: 2, setup: { html: '<h1>Sales summary</h1><p>Sales grew in every region this quarter.</p>' }, check: s => { const h = s.hf('header'), f = s.hf('footer'); return h.shown && /^quarterly report$/i.test(h.text) && f.hasPn; }, warn: NOPN },
    real: 'In Word, double-click the top or bottom margin of a page to edit the header or footer. Try Different First Page to leave the title page without a number.',
  },
  {
    id: 'toc', group: 'Long documents and review', title: 'Table of contents from headings', time: '8 min',
    summary: 'Headings drive the contents, and it must be updated.',
    why: `<p>A <b>table of contents</b> is built <b>from your headings</b> (Heading 1 and 2). That is why real heading styles matter: bold text that only looks like a heading never appears in it.</p>
      <p>Insert it from the References tab. It does <b>not</b> update itself as you edit. If you add, remove or rename a heading, use <b>Update Table</b>, otherwise the contents quietly go out of date.</p>
      <p>Habit: finish editing, then update the table before you share or print.</p>`,
    quiz: { q: 'You added a new Heading 2. What must you do so the table of contents shows it?', opts: ['Click Update Table', 'Nothing, it updates by itself', 'Retype the table by hand'], a: 0 },
    guided: { task: 'Insert a <b>table of contents</b> that lists the document\'s headings.', steps: ['Open the References tab.', 'Click Table of Contents.'], par: 1, setup: { html: '<h1>Overview</h1><p>What this report is for.</p><h2>Goals</h2><p>Three goals for the year.</p><h1>Results</h1><p>What we achieved.</p><h2>Next year</h2><p>Plans for the future.</p>' }, check: s => { const t = s.tocEntries(); return !!t && eq(t, s.headings()) && t.length === 4; } },
    unguided: { task: 'The table of contents is <b>out of date</b>: a new heading, <b>Risks</b>, was added. Bring the table up to date.', hint: 'References tab, then Update Table.', par: 1, setup: { html: '<div class="toc" data-toc contenteditable="false"><p class="toch">Contents</p><p data-lvl="1">Introduction</p><p data-lvl="1">Costs</p></div><h1>Introduction</h1><p>Why we are doing this.</p><h1>Costs</h1><p>What it will cost.</p><h1>Risks</h1><p>What could go wrong.</p>' }, check: s => { const t = s.tocEntries(); return !!t && t.length === 3 && eq(t, s.headings()); } },
    real: 'In Word, use References > Table of Contents, and after editing click the table and choose Update Table (or press F9) to refresh it.',
  },
  {
    id: 'comments', group: 'Long documents and review', title: 'Comment instead of editing', time: '8 min',
    summary: 'Suggest, ask and resolve, without changing other people\'s words.',
    why: `<p>When you are not sure a change is yours to make, add a <b>comment</b> instead of editing. A comment is attached to the words you selected, and the text itself stays exactly as it was.</p>
      <p>Select the words first, then Review, New Comment. Comments appear beside the page, where people can reply. When a comment has been dealt with, click <b>Resolve</b> so everyone can see it is done. It stays in the history instead of cluttering the page.</p>
      <p>Edit directly when the text is yours and the fix is clear. Comment when you are asking a question or suggesting something.</p>`,
    quiz: { q: 'You are not sure a figure in a colleague\'s text is correct. What is best?', opts: ['Add a comment asking them to confirm it', 'Change the number to what you think is right', 'Delete the sentence'], a: 0 },
    guided: { task: 'Select <b>budget is 4,000</b> and add the comment <b>Please confirm this figure</b>. Do not change the text.', steps: ['Select the words "budget is 4,000".', 'Open the Review tab and click New Comment.', 'Type the comment and click Post.'], par: 2, setup: { html: '<p>The launch is on Friday 12th. The budget is 4,000 for the whole project.</p><p>Please review before the meeting.</p>' }, check: s => { const c = s.comments.find(x => /4,000/.test(x.anchor) && /confirm/i.test(x.text)); return !!c && s.text().includes('The launch is on Friday 12th. The budget is 4,000 for the whole project.'); }, warn: SAMEDOC },
    unguided: { task: 'Ben commented that the paragraph is too long. <b>Shorten it to fewer than 20 words</b>, then <b>resolve</b> his comment.', hint: 'Select the paragraph and type a shorter version. Then click Resolve on the comment beside the page.', par: 1, setup: { html: '<p><span class="cm" data-c="c1">Our new process has seven steps and takes about three weeks to complete from start to finish, including the review stage and the final sign-off by the department head.</span></p>', comments: [{ id: 'c1', text: 'Please shorten this paragraph', author: 'Ben' }] }, check: s => { const c = s.comments.find(x => x.id === 'c1'); return !!c && c.resolved && s.words() < 20 && s.words() > 3; } },
    real: 'In Word, select text and press Ctrl+Alt+M to add a comment. Use the Reply and Resolve buttons on a comment, and try Review > Track Changes for suggested edits.',
  },
];
if (typeof module !== 'undefined') module.exports = WORD_LESSONS;
else (window.CATALOG = window.CATALOG || {}).word = { name: 'Word', lessons: WORD_LESSONS };
})();
