(function () {
// check(s): s.has('h1','Title') true if an <h1> has that exact text; s.q(sel) elements; s.text(); s.count_of('x')
const WORD_LESSONS = [
  {
    id: 'select-format', title: 'Select text, then format', time: '5 min',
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
    id: 'styles', title: 'Styles and headings', time: '8 min',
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
    id: 'lists', title: 'Bulleted and numbered lists', time: '5 min',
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
    id: 'find-replace', title: 'Find and Replace', time: '6 min',
    summary: 'Fix every occurrence in one pass, and avoid the traps.',
    why: `<p>Fixing the same word by hand misses some and wastes time. <b>Find and Replace</b> (<kbd>Ctrl</kbd>+<kbd>H</kbd>) changes every match in one pass and reports how many it changed.</p>
      <p>The trap: Replace All changes <b>every</b> match, including inside other words. Replacing "cat" also changes "category". Check the count it reports, and tick <b>Match case</b> or <b>Find whole words only</b> in real Word when that matters.</p>`,
    quiz: { q: 'You Replace All "cat" with "dog". What goes wrong?', opts: ['"category" becomes "dogegory"', 'Nothing, Replace All only changes whole words', 'Only the first "cat" changes'], a: 0 },
    guided: { task: 'Replace every <b>Q3</b> with <b>Q4</b> using Find and Replace.', steps: ['Press Ctrl+H (or click Replace).', 'Type Q3 in "Find what" and Q4 in "Replace with".', 'Click Replace All and check the count says 3.'], par: 2, setup: { html: '<p>Q3 sales rose 8%. In Q3 we hired five people.</p><p>The Q3 report is due Friday.</p>' }, check: s => !s.text().includes('Q3') && s.count_of('Q4') === 3 },
    unguided: { task: 'Replace every <b>Acme</b> with <b>Zenith</b>.', hint: 'Ctrl+H, fill both boxes, Replace All.', par: 2, setup: { html: '<p>Dear Acme team,</p><p>Acme has been our partner for years. We value Acme highly.</p><p>Regards, the Acme account manager</p>' }, check: s => !s.text().includes('Acme') && s.count_of('Zenith') === 4 },
    real: 'In real Word, press Ctrl+H, click More, and try Match case and Find whole words only on a word like "on".',
  },
];
if (typeof module !== 'undefined') module.exports = WORD_LESSONS;
else (window.CATALOG = window.CATALOG || {}).word = { name: 'Word', lessons: WORD_LESSONS };
})();
