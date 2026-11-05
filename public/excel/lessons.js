(function () {
// Add a lesson by adding an object here. Pages, progress and the dashboard pick it up automatically.
// check(s): s.r(ref)=typed text, s.v(ref)=calculated value, s.f(ref)=format, s.b(ref)=bold
const norm = x => String(x).replace(/\s/g, '').toUpperCase();

const G = (rows, c0 = 0, r0 = 1) => { const o = {}; rows.forEach((row, i) => row.forEach((v, j) => { if (v !== '' && v != null) o['ABCDEFGHIJ'[c0 + j] + (r0 + i)] = v; })); return o; };
const close = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NAV = (() => { const o = { A1: 'ID', B1: 'Score', C1: 'Region' }; for (let i = 2; i <= 100; i++) { o['A' + i] = i - 1; o['B' + i] = (i * 37) % 101; o['C' + i] = 'NSEW'[i % 4]; } o._rows = 104; o._nav = true; return o; })();
const SALES = [['Region', 'Rep', 'Sales'], ['North', 'Ana', 120], ['South', 'Ben', 200], ['North', 'Cy', 80], ['East', 'Di', 150], ['South', 'Eve', 90], ['North', 'Fay', 300], ['East', 'Gus', 60], ['South', 'Hal', 110]];
const PRODUCTS = [['Region', 'Product', 'Sales'], ['North', 'Pens', 120], ['South', 'Pens', 200], ['North', 'Books', 80], ['East', 'Pens', 150], ['South', 'Books', 90], ['North', 'Pens', 300], ['East', 'Books', 60], ['South', 'Pens', 110]];
const formulaRows = (s, cells) => cells.every(c => /^=/.test(s.r(c)));
const LESSONS = [
  {
    id: 'enter-data', group: 'Foundations', title: 'Enter and edit data', time: '5 min',
    summary: 'Cells, addresses, text versus numbers, and moving without the mouse.',
    why: `<p>Every cell has an <b>address</b>: its column letter then its row number. The cell in column B, row 3 is <b>B3</b>. Excel uses addresses everywhere, so every later skill builds on this.</p>
      <p>Excel decides what you typed. <b>Numbers</b> line up on the right and can be calculated. <b>Text</b> lines up on the left and cannot. If a number sits on the left, Excel is treating it as text, which is a common cause of broken totals.</p>
      <p>Typing replaces the cell. <b>Enter</b> confirms and moves down, <b>Tab</b> confirms and moves right, <b>Esc</b> cancels. Typing a list down a column or a row across needs no mouse at all.</p>`,
    quiz: { q: 'A cell shows 12 aligned to the left. What is the most likely reason?', opts: ['Excel is treating it as text', 'The column is too narrow', 'It is a formula'], a: 0 },
    guided: { task: 'Type <b>Apples</b> in A1, then <b>12</b> in B1.', steps: ['Select A1 (it is already selected) and type Apples.', 'Press <kbd>Tab</kbd> to confirm and move right to B1.', 'Type 12 and press <kbd>Enter</kbd>.'], target: 'A1', par: 2, setup: {}, check: s => s.r('A1') === 'Apples' && s.v('B1') === 12 },
    unguided: { task: 'Enter <b>Rent</b> in A2 and <b>950</b> in B2.', hint: 'Click A2, type, press Tab, type the number, press Enter.', par: 2, setup: { A1: 'Expense', B1: 'Cost' }, check: s => s.r('A2') === 'Rent' && s.v('B2') === 950 },
    real: 'In Excel, type a name in A1, press Tab, a number, then Enter. Notice the cursor jumps back to the start of the next row, which is a shortcut real Excel adds.',
  },
  {
    id: 'formulas', group: 'Foundations', title: 'Formulas and cell references', time: '8 min',
    summary: 'Why formulas use addresses instead of typed numbers.',
    why: `<p>A formula starts with <b>=</b>. Instead of typing <code>=40*3</code>, you point at cells: <code>=B1*B2</code>.</p>
      <p>The logic: a formula stores <b>where</b> the numbers are, not the numbers. Change B1 and the answer updates by itself. A typed-in number is a hidden mistake waiting for the next change.</p>
      <p>Operators are <code>+ - * /</code>. Excel follows normal maths order, and brackets override it.</p>`,
    quiz: { q: 'B3 holds =B1*2. You change B1 from 5 to 6. What happens to B3?', opts: ['It updates automatically', 'It stays the same until you retype it', 'It shows an error'], a: 0 },
    guided: { task: 'In <b>B3</b>, multiply the price by the quantity using cell references.', steps: ['Click B3.', 'Type = then click B1 (or type B1).', 'Type * then B2, and press Enter.'], target: 'B3', par: 1, setup: { A1: 'Price', B1: 40, A2: 'Qty', B2: 3, A3: 'Total' }, check: s => ['=B1*B2', '=B2*B1'].includes(norm(s.r('B3'))) && s.v('B3') === 120 },
    unguided: { task: 'In <b>B3</b>, subtract the costs (B2) from the sales (B1).', hint: 'Start with = and use the addresses, not the numbers.', par: 1, setup: { A1: 'Sales', B1: 150, A2: 'Costs', B2: 25, A3: 'Profit' }, check: s => norm(s.r('B3')) === '=B1-B2' },
    real: 'In Excel, click a cell, type =, then click other cells instead of typing addresses. Watch the colored outlines match each reference.',
  },
  {
    id: 'sum', group: 'Foundations', title: 'SUM and AutoSum', time: '6 min',
    summary: 'Ranges, functions, and the fastest way to total a column.',
    why: `<p>A <b>range</b> like <code>B1:B4</code> means "B1 through B4". A <b>function</b> is a named calculation, and <code>SUM</code> adds everything you give it.</p>
      <p><code>=SUM(B1:B4)</code> beats <code>=B1+B2+B3+B4</code> because it stays short and is easy to check. It also skips text, so a heading inside the range won't break it.</p>
      <p><b>AutoSum</b> guesses the range for you by looking at the numbers directly above (or to the left). The shortcut is <kbd>Alt</kbd>+<kbd>=</kbd>. Always glance at the guessed range before pressing Enter.</p>`,
    quiz: { q: 'What does =SUM(B1:B4) add?', opts: ['B1 and B4 only', 'B1, B2, B3 and B4', 'Only the numbers above B1'], a: 1 },
    guided: { task: 'Total column B in <b>B5</b> using <b>AutoSum</b>.', steps: ['Click B5, the empty cell under the numbers.', 'On the Home tab, click AutoSum (or press Alt+=).', 'Check the range says B1:B4, then press Enter.'], target: 'B5', par: 1, setup: { A1: 'Mon', B1: 120, A2: 'Tue', B2: 80, A3: 'Wed', B3: 95, A4: 'Thu', B4: 60, A5: 'Total' }, check: s => norm(s.r('B5')) === '=SUM(B1:B4)' },
    unguided: { task: 'Total column C in <b>C6</b>.', hint: 'Select C6 and use AutoSum or Alt+=.', par: 1, setup: { A1: 'Rent', C1: 900, A2: 'Food', C2: 300, A3: 'Fuel', C3: 120, A4: 'Phone', C4: 40, A5: 'Gym', C5: 35, A6: 'Total' }, check: s => norm(s.r('C6')) === '=SUM(C1:C5)' },
    real: 'In Excel, select the cell under a column of numbers and press Alt+=. This one shortcut saves more time than almost any other.',
  },
  {
    id: 'relative', group: 'Foundations', title: 'Relative references and fill down', time: '8 min',
    summary: 'Write one formula, then copy it correctly down a column.',
    why: `<p>When you write <code>=A2*B2</code> in C2, Excel does not remember "A2". It remembers "two cells to my left, and the one next to that". That is a <b>relative reference</b>.</p>
      <p>So when you copy the formula one row down, the references move one row too, and C3 becomes <code>=A3*B3</code>. That is why one formula can fill a thousand rows correctly.</p>
      <p><b>Fill down</b> copies the top cell of a selection into the rest: select C2:C4 and press <kbd>Ctrl</kbd>+<kbd>D</kbd>. Write the formula once, then fill.</p>`,
    quiz: { q: '=A2*B2 in C2 is copied to C3. What does C3 contain?', opts: ['=A2*B2', '=A3*B3', '=A3*B2'], a: 1 },
    guided: { task: 'In <b>C2</b> multiply price by quantity, then fill the formula down to <b>C4</b>.', steps: ['In C2 type =A2*B2 and press Enter.', 'Select C2:C4 by dragging down.', 'Press Ctrl+D (or use Fill Down on the ribbon).'], target: 'C2', par: 2, setup: { A1: 'Price', B1: 'Qty', C1: 'Total', A2: 5, B2: 10, A3: 8, B3: 3, A4: 12, B4: 2 }, check: s => norm(s.r('C2')) === '=A2*B2' && norm(s.r('C3')) === '=A3*B3' && norm(s.r('C4')) === '=A4*B4' },
    unguided: { task: 'In <b>C2:C5</b> calculate profit as revenue (A) minus cost (B) for every row.', hint: 'Write the formula once in C2, select C2:C5, press Ctrl+D.', par: 2, setup: { A1: 'Revenue', B1: 'Cost', C1: 'Profit', A2: 90, B2: 40, A3: 150, B3: 100, A4: 60, B4: 65, A5: 200, B5: 80 }, check: s => [2, 3, 4, 5].every(n => norm(s.r('C' + n)) === `=A${n}-B${n}`) },
    real: 'In Excel, write a formula, then double-click the small square at the cell corner (the fill handle) to fill down as far as the data goes.',
  },
  {
    id: 'absolute', group: 'Foundations', title: 'Absolute references', time: '10 min',
    summary: 'Lock a cell with $ so it does not move when you copy.',
    why: `<p>Relative references move when copied. Sometimes that is wrong: a single tax rate in one cell must stay put for every row.</p>
      <p>A <b>$</b> locks what follows. <code>$B$1</code> always means B1. <code>B$1</code> locks only the row, and <code>$B1</code> only the column.</p>
      <p>While typing a reference, press <kbd>F4</kbd> to cycle through the lock types. The test is simple: if the reference should still point at the same cell after you copy it, lock it.</p>`,
    quiz: { q: 'You fill =B4*B1 down. C5 shows =B5*B2 and the answer is wrong. What fixes it?', opts: ['Change it to =B4*$B$1 before filling', 'Fill across instead of down', 'Type the tax rate into each formula'], a: 0 },
    guided: { task: 'In <b>C4</b> calculate the tax on B4 using the rate in <b>B1</b>, then fill down to <b>C6</b>. The rate must stay locked.', steps: ['In C4 type =B4*B1.', 'While the cursor is touching B1, press F4 so it becomes $B$1.', 'Press Enter, select C4:C6, then press Ctrl+D.'], target: 'C4', par: 2, setup: { A1: 'Tax rate', B1: '10%', A3: 'Item', B3: 'Price', C3: 'Tax', A4: 'Pen', B4: 100, A5: 'Book', B5: 250, A6: 'Bag', B6: 40 }, check: s => [4, 5, 6].every(n => ['=B' + n + '*$B$1', '=$B$1*B' + n].includes(norm(s.r('C' + n)))) },
    unguided: { task: 'In <b>C4:C6</b> calculate the commission on each sale (column B) using the rate in <b>B1</b>.', hint: 'Lock the rate cell with F4 before you fill down.', par: 2, setup: { A1: 'Rate', B1: '5%', A3: 'Rep', B3: 'Sales', C3: 'Commission', A4: 'Ana', B4: 2000, A5: 'Ben', B5: 3500, A6: 'Cy', B6: 1200 }, check: s => [4, 5, 6].every(n => ['=B' + n + '*$B$1', '=$B$1*B' + n].includes(norm(s.r('C' + n)))) },
    real: 'In Excel, click inside a reference in the formula bar and press F4 repeatedly to watch it cycle through the four lock types.',
  },
  {
    id: 'format', group: 'Foundations', title: 'Format numbers and headings', time: '5 min',
    summary: 'Formatting changes how a value looks, never what it is.',
    why: `<p>Formatting changes the <b>display</b> only. If you format 3.5 as currency it shows $3.50, but the cell still holds 3.5, and formulas still use 3.5.</p>
      <p>Select first, then format: whatever is selected gets the change. Select a whole range at once instead of formatting cell by cell.</p>
      <p><b>Bold</b> headings help readers, and a matching number format in a column shows the same kind of value. Use shortcut <kbd>Ctrl</kbd>+<kbd>B</kbd> for bold.</p>`,
    quiz: { q: 'You format 3.5 as currency and it shows $3.50. What does the cell contain?', opts: ['3.5', '$3.50 as text', '350'], a: 0 },
    guided: { task: 'Make <b>A1:B1</b> bold and show <b>B2:B3</b> as currency.', steps: ['Select A1:B1 and press Ctrl+B (or the B button).', 'Select B2:B3 by dragging.', 'Click the $ button on the Home tab.'], target: 'A1', par: 2, setup: { A1: 'Item', B1: 'Price', A2: 'Tea', B2: 3.5, A3: 'Coffee', B3: 4.25 }, check: s => s.b('A1') && s.b('B1') && s.f('B2') === 'cur' && s.f('B3') === 'cur' },
    unguided: { task: 'Make <b>A1:B1</b> bold and show <b>B2:B3</b> as percentages.', hint: 'Select the range first, then use the % button.', par: 2, setup: { A1: 'Region', B1: 'Growth', A2: 'North', B2: 0.12, A3: 'South', B3: 0.07 }, check: s => s.b('A1') && s.b('B1') && s.f('B2') === 'pct' && s.f('B3') === 'pct' },
    real: 'In Excel, press Ctrl+1 to open Format Cells and see the many formats behind the single $ and % buttons.',
  },
  {
    id: 'nav', group: 'Speed', title: 'Move and select at speed', time: '6 min',
    summary: 'Ctrl+Arrow and Ctrl+Shift+Arrow: the gap between minutes and seconds.',
    why: `<p>Speed in Excel is mostly <b>moving and selecting</b>. Scrolling or dragging down a long list wastes time and misses the end. Experts never leave the keyboard for this.</p>
      <p><kbd>Ctrl</kbd>+<kbd>Arrow</kbd> jumps to the <b>edge of the data</b>: inside a block of filled cells it goes to the last filled cell, and from an empty cell it goes to the next filled one. Add <kbd>Shift</kbd> and you <b>select</b> everything you jump over.</p>
      <p>More of the same idea: <kbd>Ctrl</kbd>+<kbd>Home</kbd> goes to A1, <kbd>Ctrl</kbd>+<kbd>End</kbd> to the last used cell, and <kbd>Ctrl</kbd>+<kbd>A</kbd> selects the whole data block. Here every move counts as a step, so holding an arrow key costs you.</p>`,
    quiz: { q: 'Your list has 5,000 rows. What reaches the last row of data in a single step?', opts: ['Ctrl+Down Arrow', 'Holding the Down Arrow key', 'Dragging the scroll bar'], a: 0 },
    guided: { task: 'Jump to the <b>last row of the data</b> in column A.', steps: ['You start in A1.', 'Hold Ctrl and press the Down Arrow once.'], par: 1, setup: NAV, check: s => s.at() === 'A100' },
    unguided: { task: 'Select all the scores: <b>B2 down to the last row</b>.', hint: 'Click B2, then press Ctrl+Shift+Down Arrow.', par: 2, setup: NAV, check: s => s.selText() === 'B2:B100' },
    real: 'In Excel, try Ctrl+Down on an empty cell: it jumps to the next filled cell. Press Ctrl+A twice to select the whole sheet.',
  },
  {
    id: 'if-logic', group: 'Logic and lookup', title: 'Make decisions with IF', time: '8 min',
    summary: 'Let a formula choose between two results.',
    why: `<p><code>IF(test, if true, if false)</code> makes a formula <b>decide</b>. The test is a comparison that is either true or false: <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code> <code>=</code> <code>&lt;&gt;</code> (not equal).</p>
      <p><b>Text</b> results go in quotes (<code>"Pass"</code>), numbers do not. The classic bug is the <b>boundary</b>: "50 or more" is <code>&gt;=50</code>, while "over 50" is <code>&gt;50</code>. Always test the exact boundary value.</p>
      <p>Write the formula once, then fill down. Use <code>AND(...)</code> or <code>OR(...)</code> inside the test for several conditions.</p>`,
    quiz: { q: 'What does =IF(B2>=50,"Pass","Fail") show when B2 is 49?', opts: ['Fail', 'Pass', '49'], a: 0 },
    guided: { task: 'In <b>C2:C5</b> show <b>Pass</b> when the score is <b>50 or more</b>, otherwise <b>Fail</b>.', steps: ['In C2 type =IF(B2>=50,"Pass","Fail") and press Enter.', 'Select C2:C5.', 'Press Ctrl+D to fill down.'], par: 2, setup: G([['Student', 'Score', 'Result'], ['Ana', 72], ['Ben', 48], ['Cy', 50], ['Di', 91]]), check: s => formulaRows(s, ['C2', 'C3', 'C4', 'C5']) && /IF\(/i.test(s.r('C2')) && eq(['C2', 'C3', 'C4', 'C5'].map(c => s.v(c)), ['Pass', 'Fail', 'Pass', 'Pass']), warn: s => ['C2', 'C3', 'C4', 'C5'].some(c => s.r(c) !== '' && s.r(c)[0] !== '=') ? 'Type a formula (starting with =) so the result updates when a score changes.' : '' },
    unguided: { task: 'In <b>C2:C5</b> pay a <b>10% bonus</b> on sales <b>over 1000</b>, otherwise <b>0</b>.', hint: 'Over 1000 means > not >=. Fill down after the first formula.', par: 2, setup: G([['Rep', 'Sales', 'Bonus'], ['Ana', 1500], ['Ben', 800], ['Cy', 1000], ['Di', 2400]]), check: s => formulaRows(s, ['C2', 'C3', 'C4', 'C5']) && /IF\(/i.test(s.r('C2')) && [150, 0, 0, 240].every((x, k) => close(s.v('C' + (k + 2)), x)) },
    real: 'In Excel, click the fx button next to the formula bar to open Insert Function and read the help on IF.',
  },
  {
    id: 'sumif', group: 'Logic and lookup', title: 'SUMIF and COUNTIF', time: '8 min',
    summary: 'Total or count only the rows that match a condition.',
    why: `<p><code>SUM</code> adds everything. <code>SUMIF</code> adds only the rows that <b>match a condition</b>: <code>SUMIF(where to look, what to match, what to add)</code>.</p>
      <p>The "where to look" range and the "what to add" range must be the <b>same size</b>, so each row lines up. <code>COUNTIF(where to look, what to match)</code> counts matching rows and needs no third part.</p>
      <p>Text criteria go in quotes (<code>"North"</code>). Comparisons go inside the quotes too (<code>"&gt;100"</code>). To change the condition later, point it at a cell instead of typing it.</p>`,
    quiz: { q: 'In =SUMIF(A2:A9,"North",C2:C9), which cells are added up?', opts: ['The C cells in rows where column A says North', 'Every cell in A2:A9', 'The cells in C2:C9 that say North'], a: 0 },
    guided: { task: 'In <b>F2</b> total the Sales for <b>North</b>. In <b>F3</b> count the North deals.', steps: ['In F2 type =SUMIF(A2:A9,"North",C2:C9).', 'In F3 type =COUNTIF(A2:A9,"North").'], par: 2, setup: { ...G(SALES), ...G([['North total'], ['North deals']], 4, 2) }, check: s => s.v('F2') === 500 && s.v('F3') === 3 && /^=SUMIF\(/i.test(s.r('F2')) && /^=COUNTIF\(/i.test(s.r('F3')) },
    unguided: { task: 'In <b>F2</b> total the Sales that are <b>over 100</b>. In <b>F3</b> count how many there are.', hint: 'Put the comparison in quotes, like ">100", and use the Sales column as the range.', par: 2, setup: { ...G(SALES), ...G([['Over 100 total'], ['Over 100 count']], 4, 2) }, check: s => s.v('F2') === 880 && s.v('F3') === 5 && /^=SUMIF\(/i.test(s.r('F2')) && /^=COUNTIF\(/i.test(s.r('F3')) },
    real: 'In Excel, also try SUMIFS and COUNTIFS, which take several conditions at once.',
  },
  {
    id: 'lookup', group: 'Logic and lookup', title: 'Look up values (VLOOKUP and XLOOKUP)', time: '10 min',
    summary: 'Fetch related data from a list instead of typing it.',
    why: `<p>A <b>lookup</b> finds a key in a list and returns a related value, such as a price for a product code. It replaces typing prices by hand, so a changed price updates everywhere.</p>
      <p><code>VLOOKUP(key, table, column number, FALSE)</code>: the key must be in the table's <b>first</b> column, and <b>FALSE</b> means exact match. Leave it off and Excel assumes a <b>sorted</b> list and can silently return the wrong row.</p>
      <p><code>XLOOKUP(key, lookup column, return column, not found text)</code> is simpler: no column numbers to break, and it handles missing keys. When you fill down, <b>lock the table</b> with $ so it does not slide. A #N/A result means the key was not found, often from a typo or stray space.</p>`,
    quiz: { q: 'Why does a VLOOKUP end with FALSE?', opts: ['It asks for an exact match', 'It sorts the table first', 'It hides errors'], a: 0 },
    guided: { task: 'In <b>C2:C6</b> look up each order\'s <b>price</b> from the list at E1:F5, using an <b>exact match</b>.', steps: ['In C2 type =VLOOKUP(A2,$E$2:$F$5,2,FALSE).', 'Select C2:C6.', 'Press Ctrl+D.'], par: 2, setup: { ...G([['Code', 'Qty', 'Price'], ['P2', 3], ['P4', 1], ['P1', 10], ['P3', 4], ['P2', 2]]), ...G([['Code', 'Price'], ['P3', 8.5], ['P1', 5], ['P4', 20], ['P2', 12]], 4, 1) }, check: s => formulaRows(s, ['C2', 'C3', 'C4', 'C5', 'C6']) && /VLOOKUP\(|XLOOKUP\(/i.test(s.r('C2')) && s.r('C2').includes('$') && eq(['C2', 'C3', 'C4', 'C5', 'C6'].map(c => s.v(c)), [12, 20, 5, 8.5, 12]), warn: s => ['C2', 'C3', 'C4', 'C5', 'C6'].some(c => /VLOOKUP\(\s*[^,()]+,[^,()]+,\s*\d+\s*\)/i.test(s.r(c))) ? 'A VLOOKUP without FALSE at the end uses approximate matching and needs a sorted list. Add ,FALSE for an exact match.' : '' },
    unguided: { task: 'In <b>B2:B5</b> use <b>XLOOKUP</b> to find each employee\'s department from E1:F4. Show <b>Not found</b> for IDs that are missing.', hint: 'XLOOKUP(A2, ID column, Department column, "Not found"), with the table locked using $.', par: 2, setup: { ...G([['ID', 'Department'], ['E3'], ['E1'], ['X9'], ['E2']]), ...G([['ID', 'Department'], ['E1', 'Sales'], ['E2', 'Finance'], ['E3', 'Support']], 4, 1) }, check: s => formulaRows(s, ['B2', 'B3', 'B4', 'B5']) && /XLOOKUP\(/i.test(s.r('B2')) && s.r('B2').includes('$') && eq(['B2', 'B3', 'B4', 'B5'].map(c => s.v(c)), ['Support', 'Sales', 'Not found', 'Finance']) },
    real: 'In Excel, a #N/A from a lookup usually means the key has a stray space or a typo. Try TRIM on the key to check.',
  },
  {
    id: 'sort-filter', group: 'Organise and highlight', title: 'Sort and filter data', time: '8 min',
    summary: 'Reorder rows and show only what you need, without deleting anything.',
    why: `<p><b>Sort</b> reorders whole rows by one column, keeping each row together. Click <b>one cell</b> inside your data first, so Excel knows the whole table is involved. <b>Sort A to Z</b> means smallest to largest for numbers, and <b>Z to A</b> means largest to smallest.</p>
      <p><b>Filter</b> adds a dropdown to each heading. It <b>hides</b> rows that do not match, it never deletes them, and the status bar tells you how many records are showing. Turn it on or off with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>.</p>
      <p>They combine: filter to the rows you care about, then sort what is left.</p>`,
    quiz: { q: 'What happens to rows that do not match a filter?', opts: ['They are hidden, not deleted', 'They are deleted', 'They move to a new sheet'], a: 0 },
    guided: { task: 'Show <b>only the North rows</b>, with the <b>largest Sales first</b>.', steps: ['Click a cell in the Sales column.', 'Data tab, then Sort Z to A.', 'Click Filter, then the arrow on Region.', 'Keep only North ticked and click OK.'], par: 4, setup: G(SALES), check: s => s.filterOn && s.visibleValues(0).length > 0 && s.visibleValues(0).every(x => x === 'North') && eq(s.visibleValues(2), ['300', '120', '80']) },
    unguided: { task: 'Show <b>only Ana\'s rows</b>, with the <b>smallest Sales first</b>.', hint: 'Sort by the Sales column, then filter the Rep column.', par: 4, setup: G([['Rep', 'Product', 'Sales'], ['Ana', 'Pens', 40], ['Ben', 'Books', 150], ['Ana', 'Books', 90], ['Cy', 'Pens', 30], ['Ana', 'Bags', 200], ['Ben', 'Bags', 70]]), check: s => s.filterOn && s.visibleValues(0).length > 0 && s.visibleValues(0).every(x => x === 'Ana') && eq(s.visibleValues(2), ['40', '90', '200']) },
    real: 'In Excel, press Ctrl+Shift+L, open a filter arrow, and try the Number Filters and Text Filters submenus.',
  },
  {
    id: 'cond-format', group: 'Organise and highlight', title: 'Conditional formatting', time: '6 min',
    summary: 'Highlighting that follows the data.',
    why: `<p>Coloring cells by hand is a <b>snapshot</b>: change a number and the color is now wrong. <b>Conditional formatting</b> is a <b>rule</b>: "color cells that meet this condition". Excel re-checks the rule whenever the values change.</p>
      <p>Select the range <b>first</b>, because the rule applies to what is selected. Then choose the condition (greater than, less than, equal to) and the value.</p>
      <p>Use rules for anything that should stand out automatically: overdue dates, low stock, scores below a pass mark.</p>`,
    quiz: { q: 'You highlight cells over 70, then a score changes from 65 to 80. What happens?', opts: ['It highlights automatically', 'You must apply the rule again', 'Nothing, rules only apply once'], a: 0 },
    guided: { task: 'Highlight the scores <b>greater than 70</b> in B2:B8, then change <b>Ben\'s score to 80</b> and watch it highlight.', steps: ['Select B2:B8.', 'On the Home tab click Conditional Formatting.', 'Choose greater than, type 70, click OK.', 'Click B3, type 80 and press Enter.'], par: 3, setup: G([['Student', 'Score'], ['Ana', 82], ['Ben', 65], ['Cy', 90], ['Di', 58], ['Eve', 77], ['Fay', 71], ['Gus', 49]]), check: s => s.cf.some(r => r.range === 'B2:B8' && r.op === '>' && r.value === 70) && s.v('B3') === 80 },
    unguided: { task: 'Highlight the scores <b>less than 60</b> in B2:B8.', hint: 'Select the range first, then Conditional Formatting, and choose less than.', par: 2, setup: G([['Student', 'Score'], ['Ana', 82], ['Ben', 65], ['Cy', 90], ['Di', 58], ['Eve', 77], ['Fay', 71], ['Gus', 49]]), check: s => s.cf.some(r => r.range === 'B2:B8' && r.op === '<' && r.value === 60) },
    real: 'In Excel, Home > Conditional Formatting also has Color Scales and Data Bars, which show size at a glance.',
  },
  {
    id: 'chart', group: 'Summarise and present', title: 'Choose and build a chart', time: '8 min',
    summary: 'Match the chart type to the question you are answering.',
    why: `<p>Pick the chart by the <b>question</b>, not the look. <b>Column</b> compares separate groups. <b>Line</b> shows a trend over time. <b>Pie</b> shows parts of a whole, only with a few slices.</p>
      <p>Select the data <b>including the headings</b>, so Excel labels the chart for you, then use the Insert tab. The chart stays linked to the cells, so it updates when the numbers change.</p>
      <p>Give it a <b>title</b> that says what it shows. A chart called "Chart Title" tells the reader nothing.</p>`,
    quiz: { q: 'Which is best for showing how sales changed month by month?', opts: ['A line chart', 'A pie chart', 'A table of numbers only'], a: 0 },
    guided: { task: 'Create a <b>column chart</b> from the whole table (headings included) and title it <b>Sales by Month</b>.', steps: ['Click a cell in the table (or select A1:B7).', 'Insert tab, then Column Chart.', 'Click the chart title and type Sales by Month.'], par: 2, setup: G([['Month', 'Sales'], ['Jan', 120], ['Feb', 135], ['Mar', 160], ['Apr', 150], ['May', 190], ['Jun', 210]]), check: s => !!s.chart && s.chart.type === 'column' && s.chart.range === 'A1:B7' && /sales by month/i.test(s.chart.title) },
    unguided: { task: 'Show <b>how visitors changed over the weeks</b> with the right chart type, titled <b>Weekly visitors</b>.', hint: 'Change over time calls for a line.', par: 2, setup: G([['Week', 'Visitors'], ['W1', 300], ['W2', 340], ['W3', 310], ['W4', 420], ['W5', 460], ['W6', 520]]), check: s => !!s.chart && s.chart.type === 'line' && s.chart.range === 'A1:B7' && /weekly visitors/i.test(s.chart.title), warn: s => (s.chart && s.chart.type === 'column' ? 'Columns compare separate groups. To show change over time, think about which chart draws a trend.' : '') },
    real: 'In Excel, select a table and press Alt+F1 to insert a chart instantly. Use Chart Design to change type later.',
  },
  {
    id: 'pivot', group: 'Summarise and present', title: 'PivotTables', time: '10 min',
    summary: 'Summarise a list in seconds, without writing formulas.',
    why: `<p>A <b>PivotTable</b> summarises a long list into a short report. You do not write formulas. You choose which field <b>groups</b> the rows and which field to <b>calculate</b>.</p>
      <p><b>Rows</b> decides the groups (one line per region). <b>Values</b> decides what is calculated, and <b>Summarize by</b> chooses how: <b>Sum</b> adds up, <b>Count</b> counts entries, <b>Average</b> takes the mean. Change a field and the report rebuilds.</p>
      <p>The source must be a clean table: one heading row, no blank rows or columns. Click inside it, then Insert > PivotTable.</p>`,
    quiz: { q: 'In a PivotTable of total sales per region, what goes in Values?', opts: ['Sales, summarised by Sum', 'Region', 'Product'], a: 0 },
    guided: { task: 'Build a PivotTable that shows <b>total Sales for each Region</b>.', steps: ['Click a cell inside the data.', 'Insert tab, then PivotTable.', 'Set Rows to Region and Values to Sales.'], par: 3, setup: G(PRODUCTS), check: s => !!s.pivot && s.pivot.rows === 'Region' && s.pivot.values === 'Sales' && s.pivot.agg === 'sum' && s.pivotRows().slice(-1)[0][1] === 1110 },
    unguided: { task: 'Build a PivotTable that shows <b>how many sales each Product has</b>.', hint: 'Rows: Product. Values: Sales, but summarised by Count instead of Sum.', par: 4, setup: G(PRODUCTS), check: s => !!s.pivot && s.pivot.rows === 'Product' && s.pivot.values === 'Sales' && s.pivot.agg === 'count' && s.pivotRows().slice(-1)[0][1] === 8 },
    real: 'In Excel, build the same report by dragging fields into the Rows and Values boxes, then right-click the PivotTable and choose Refresh after the data changes.',
  },
];
if (typeof module !== 'undefined') module.exports = LESSONS;
else (window.CATALOG = window.CATALOG || {}).excel = { name: 'Excel', lessons: LESSONS };
})();
