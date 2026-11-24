(function () {
// check(s): s.sections [{name,pages:[{title,html,links?,shared?}]}], s.section(name), s.curPage(), s.tags(), s.cur [sectionIndex,pageIndex], s.linkPage / s.sharePage / s.renamePage / s.deletePage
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
  {
    id: 'links', group: 'Organize and connect', title: 'Link related pages', time: '6 min',
    summary: 'Connect a page to the one it depends on, instead of copying it.',
    why: `<p>When two pages belong together, <b>link</b> them rather than copying the information. A link points to the original, so when you update that page, nothing goes stale in the copy.</p>
      <p>Use a link for a related page: the agenda for a meeting notes page, or the budget a plan refers to. Copy only the words you need to read in place, and link to the rest.</p>
      <p>Link to a page by its section and title, so the reference still makes sense when someone else reads it.</p>`,
    quiz: { q: 'You need the budget figures from another page in your plan. What is the best approach?', opts: ['Link the plan to the budget page', 'Copy the figures into the plan and forget them', 'Retype the figures each time you need them'], a: 0 },
    guided: { task: 'On the <b>Plan</b> page in the <b>Projects</b> section, link to the <b>Budget</b> page in the <b>Finance</b> section.', steps: ['Open the Plan page.', 'Click Link Page and choose Finance › Budget.', 'Click Insert link.'], par: 2, setup: { sections: [{ name: 'Projects', pages: [{ title: 'Plan', html: '<p>Launch in March.</p>' }] }, { name: 'Finance', pages: [{ title: 'Budget', html: '<p>Total 40,000.</p>' }] }], cur: [0, 0] }, check: s => { const p = s.sections[0].pages[0]; return (p.links || []).includes('1,0') && !s.sections[0].pages.some(x => x.title === 'Budget'); }, warn: s => s.sections.some((sec, i) => sec.pages.some((p, j) => (p.html || '').includes('40,000') && i === 0)) ? 'Copying the figures means they go out of date when the budget changes. Link to the page instead.' : '' },
    unguided: { task: 'The <b>Meeting notes</b> page in <b>Team</b> should link to the <b>Agenda</b> page in the <b>Planning</b> section.', hint: 'Open Meeting notes, then Link Page and choose Planning › Agenda.', par: 2, setup: { sections: [{ name: 'Team', pages: [{ title: 'Meeting notes', html: '<p>Decisions from today.</p>' }] }, { name: 'Planning', pages: [{ title: 'Agenda', html: '<p>Budget, hiring, dates.</p>' }] }], cur: [0, 0] }, check: s => (s.sections[0].pages[0].links || []).includes('1,0') && s.sections[1].pages.length === 1 },
    real: 'In OneNote, select text and press Ctrl+K to insert a link, or right-click a page to copy its link and paste it elsewhere.',
  },
  {
    id: 'sharing', group: 'Organize and connect', title: 'Share a page with the right people', time: '6 min',
    summary: 'Share one page, with the people who need it, not the whole notebook.',
    why: `<p>Sharing a <b>page</b> gives people access to that page only. Sharing a whole <b>notebook</b> gives them everything in it, including pages you meant to keep private.</p>
      <p>Share with named people, so you know who can see the page. Share the smallest thing that does the job: one page for a single decision, a section for a team project, a notebook only when everything in it is for them.</p>
      <p>Check the sharing list again later. People change roles, and a page shared years ago can still be open to someone who no longer needs it.</p>`,
    quiz: { q: 'You need to share notes from one meeting with a colleague. What should you share?', opts: ['That one page, with the colleague', 'The whole notebook, to be safe', 'A public link anyone can open'], a: 0 },
    guided: { task: 'Share the <b>Decisions</b> page with <b>ana@contoso.com</b>. Do not share anything else.', steps: ['Open the Decisions page.', 'Click Share.', 'Type ana@contoso.com and click Share.'], par: 2, setup: { sections: [{ name: 'Team', pages: [{ title: 'Decisions', html: '<p>We will launch in March.</p>' }, { title: 'Private notes', html: '<p>Personal.</p>' }] }], cur: [0, 0] }, check: s => { const sec = s.sections[0].pages; return (sec[0].shared || []).includes('ana@contoso.com') && !(sec[1].shared || []).length; } },
    unguided: { task: 'Share the <b>Launch plan</b> page with <b>ben@contoso.com</b>. Leave the other pages unshared.', hint: 'Open Launch plan, then Share, then the email address.', par: 2, setup: { sections: [{ name: 'Projects', pages: [{ title: 'Ideas', html: '<p>Brainstorm.</p>' }, { title: 'Launch plan', html: '<p>Steps for launch.</p>' }] }], cur: [0, 0] }, check: s => { const p = s.sections[0].pages; return (p[1].shared || []).includes('ben@contoso.com') && !(p[0].shared || []).length; }, warn: s => s.sections[0].pages.some(p => (p.shared || []).length && p.title !== 'Launch plan' && p.title !== 'Decisions') ? 'You shared a page that was not asked for. Share only the page the task names.' : '' },
    real: 'In OneNote for Microsoft 365, use Share on the Home tab. Desktop OneNote can also copy a link to a single page from the page menu.',
  },
  {
    id: 'pages', group: 'Organize and connect', title: 'Rename and clean up pages', time: '5 min',
    summary: 'Clear names make notes findable; delete only what you are sure of.',
    why: `<p>A page called "Untitled page" is invisible in a search and useless in a list. Give pages <b>clear titles</b> as soon as you create them, using the subject and the date when it helps.</p>
      <p>Rename with the page menu (right-click the page in the list). Delete only pages you are certain you do not need. Deleted pages can be recovered from the Recycle bin for a limited time, but do not rely on it.</p>
      <p>A section must keep at least one page, so OneNote will not let you delete the last one.</p>`,
    quiz: { q: 'Your list shows six "Untitled page" entries. What is the best first step?', opts: ['Rename each one with its subject and date', 'Delete them all', 'Leave them, search will find them'], a: 0 },
    guided: { task: 'Rename the page <b>Untitled page</b> in the <b>Notes</b> section to <b>Client call 12 Nov</b>.', steps: ['Right-click the page in the list.', 'Change its title and click Rename.'], par: 2, setup: { sections: [{ name: 'Notes', pages: [{ title: 'Untitled page', html: '<p>Client wants a quote by Friday.</p>' }, { title: 'Ideas', html: '<p>Brainstorm.</p>' }] }], cur: [0, 0] }, check: s => s.sections[0].pages[0].title === 'Client call 12 Nov' && s.sections[0].pages.length === 2 },
    unguided: { task: 'Delete the <b>Old draft</b> page in the <b>Archive</b> section. Keep the <b>Final</b> page.', hint: 'Right-click Old draft, then Delete page.', par: 2, setup: { sections: [{ name: 'Archive', pages: [{ title: 'Old draft', html: '<p>Superseded.</p>' }, { title: 'Final', html: '<p>Approved version.</p>' }] }], cur: [0, 0] }, check: s => s.sections[0].pages.length === 1 && s.sections[0].pages[0].title === 'Final', warn: s => s.sections[0].pages.length === 0 ? 'Oops, that removed everything. A section needs at least one page.' : '' },
    real: 'In OneNote, right-click a page tab to rename, move or delete it. Deleted pages go to the Notebook Recycle Bin, and you can restore them from there.',
  },
];
if (typeof module !== 'undefined') module.exports = ONENOTE_LESSONS; else (window.CATALOG = window.CATALOG || {}).onenote = { name: 'OneNote', lessons: ONENOTE_LESSONS };
})();
