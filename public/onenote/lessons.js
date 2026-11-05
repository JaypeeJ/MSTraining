(function () {
// check(s): s.sections [{name,pages:[{title,html}]}], s.section(name), s.curPage(), s.tags() -> [{tag,text}] on the open page
const NB = (extra = []) => [{ name: 'General', pages: [{ title: 'Welcome', html: '<p>Notes go here.</p>' }] }, ...extra];
const pg = (title, text) => ({ title, html: `<p>${text}</p>` });
const tagIs = (s, tag, texts) => JSON.stringify(s.tags().filter(t => t.tag === tag).map(t => t.text).sort()) === JSON.stringify([...texts].sort());
const ONENOTE_LESSONS = [
  {
    id: 'structure', title: 'Sections and pages', time: '5 min',
    summary: 'Notebook, sections, pages: where things live.',
    why: `<p>OneNote has three levels. A <b>notebook</b> holds everything for one area. <b>Sections</b> are dividers across the top, and <b>pages</b> are the sheets inside each section, listed on the right.</p>
      <p>A new page is created in the <b>section that is open</b>, so choose the section first. Name every page: the title is what you scan and what search finds.</p>
      <p>Group by purpose, such as one section per project, rather than one giant section.</p>`,
    quiz: { q: 'Where does a new page appear?', opts: ['In the section that is currently open', 'At the start of the notebook', 'In a new notebook'], a: 0 },
    guided: { task: 'Create a section named <b>Projects</b>, then give its first page the title <b>Kickoff notes</b>.', steps: ['Click New Section, type Projects, click OK.', 'The new section opens with an empty page.', 'Click the Title area and type Kickoff notes.'], par: 1, setup: { sections: NB() }, check: s => { const x = s.section('Projects'); return !!x && x.pages.some(p => p.title.trim() === 'Kickoff notes'); } },
    unguided: { task: 'Create a section <b>Research</b> with a page titled <b>Interview plan</b>.', hint: 'New section first, then type the page title.', par: 1, setup: { sections: NB() }, check: s => { const x = s.section('Research'); return !!x && x.pages.some(p => p.title.trim() === 'Interview plan'); } },
    real: 'In OneNote, press Ctrl+N for a new page and Ctrl+T for a new section. Right-click a section tab to rename or color it.',
  },
  {
    id: 'tags', title: 'Tags: To Do and Important', time: '6 min',
    summary: 'Turn notes into actions you can find later.',
    why: `<p>A <b>tag</b> gives a line a meaning. <b>To Do</b> adds a checkbox, <b>Important</b> adds a star, and <b>Question</b> adds a question mark.</p>
      <p>Tagged lines can be searched and gathered in one list across the whole notebook (Find Tags). Plain text can't do that, so tag as you take notes and you will not need to reread everything to find the actions.</p>
      <p>Click in the line, then click the tag. Click the same tag again to remove it.</p>`,
    quiz: { q: 'Why tag a line as To Do instead of just typing it?', opts: ['Tagged lines can be found and checked off across the notebook', 'It makes the text bigger', 'It saves the page'], a: 0 },
    guided: { task: 'Tag <b>Send invoice</b>, <b>Call vendor</b> and <b>Book room</b> as <b>To Do</b>, and <b>Meeting at 3pm</b> as <b>Important</b>.', steps: ['Click inside "Send invoice" and click To Do.', 'Repeat for Call vendor and Book room.', 'Click inside "Meeting at 3pm" and click Important.'], par: 4, setup: { sections: [{ name: 'General', pages: [{ title: 'Tasks', html: '<p>Send invoice</p><p>Call vendor</p><p>Book room</p><p>Meeting at 3pm</p>' }] }] }, check: s => tagIs(s, 'todo', ['Send invoice', 'Call vendor', 'Book room']) && tagIs(s, 'important', ['Meeting at 3pm']) },
    unguided: { task: 'Tag <b>Confirm date</b> and <b>Send agenda</b> as <b>To Do</b>, and <b>What is the budget?</b> as <b>Question</b>. Leave the other line untagged.', hint: 'Click in a line, then click its tag. Each tag is one click.', par: 3, setup: { sections: [{ name: 'General', pages: [{ title: 'Prep', html: '<p>Confirm date</p><p>What is the budget?</p><p>Send agenda</p><p>Bring laptop</p>' }] }] }, check: s => tagIs(s, 'todo', ['Confirm date', 'Send agenda']) && tagIs(s, 'question', ['What is the budget?']) && s.tags().length === 3 },
    real: 'Desktop OneNote also has shortcuts: Ctrl+1 for To Do, Ctrl+2 for Important and Ctrl+3 for Question. Browsers reserve Ctrl+number, so this practice uses the buttons.',
  },
  {
    id: 'search', title: 'Search across the notebook', time: '5 min',
    summary: 'Find a page by what is inside it.',
    why: `<p>OneNote searches the <b>text inside every page</b>, in every section, not only titles. When you remember a word but not where you put it, searching beats browsing.</p>
      <p>Type a distinctive word, scan the results (each shows its section), and click the one you want. A rare word narrows the list faster than a common one.</p>
      <p>This is why headings and names matter: they are what you will search for later. The shortcut for search is <kbd>Ctrl</kbd>+<kbd>E</kbd>.</p>`,
    quiz: { q: 'You remember a word from your notes but not which section. What is fastest?', opts: ['Search for the word', 'Open every section and read', 'Rewrite the notes'], a: 0 },
    guided: { task: 'Find the page that mentions <b>warranty</b> and open it.', steps: ['Click the search box and type warranty.', 'Look at the results and their sections.', 'Click the matching page.'], par: 2, setup: { sections: [{ name: 'Home', pages: [pg('Moving checklist', 'Book the van for Saturday'), pg('Garden', 'Plant tomatoes in May')] }, { name: 'Money', pages: [pg('Laptop purchase', 'Keep the receipt, the warranty runs two years'), pg('Budget', 'Rent and food each month')] }, { name: 'Travel', pages: [pg('Lisbon trip', 'Hotel near the river'), pg('Packing', 'Chargers and a hat')] }] }, check: s => (s.curPage() || {}).title === 'Laptop purchase' },
    unguided: { task: 'Find the page that mentions <b>passport</b> and open it.', hint: 'Search for the word, then click the result.', par: 2, setup: { sections: [{ name: 'Home', pages: [pg('Moving checklist', 'Book the van for Saturday'), pg('Garden', 'Plant tomatoes in May')] }, { name: 'Money', pages: [pg('Laptop purchase', 'Keep the receipt, the warranty runs two years'), pg('Budget', 'Rent and food each month')] }, { name: 'Travel', pages: [pg('Lisbon trip', 'Hotel near the river'), pg('Visa notes', 'Renew the passport before June')] }] }, check: s => (s.curPage() || {}).title === 'Visa notes' },
    real: 'In OneNote, press Ctrl+E and type a word. Use the dropdown to search all notebooks instead of only this section.',
  },
];
if (typeof module !== 'undefined') module.exports = ONENOTE_LESSONS; else (window.CATALOG = window.CATALOG || {}).onenote = { name: 'OneNote', lessons: ONENOTE_LESSONS };
})();
