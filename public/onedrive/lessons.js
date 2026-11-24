(function () {
// check(s): s.find(name), s.get(id), s.items; item {id,name,type,parent,deleted,shared:[{who,role}],versions,link?:{access,expires},sync?:'device'|'online'}; s.hits (search ids)
const f_ = (id, name, o = {}) => ({ id, name, type: 'file', parent: 'r', ...o });
const sh = (item, who, role) => !!item && item.shared.length === 1 && item.shared[0].who === who && item.shared[0].role === role;
const ONEDRIVE_LESSONS = [
  {
    id: 'organize', title: 'Folders and moving files', time: '6 min',
    summary: 'Structure your files once, and move rather than copy.',
    why: `<p>Folders give every file one clear home. Make a folder for a purpose (Invoices, Reports), then <b>move</b> files into it.</p>
      <p><b>Move</b> keeps a single copy, so there is one place to update and one place to look. <b>Copy</b> creates a second version that slowly drifts out of date. Moving also keeps sharing and version history with the file.</p>
      <p>In OneDrive you can <b>drag</b> a file onto a folder, or select it and use <b>Move to</b>. Double-click a folder to open it.</p>`,
    quiz: { q: 'Why move a file instead of copying it into a folder?', opts: ['You keep one copy, so nothing gets out of date', 'Copying is not possible', 'Moving makes the file smaller'], a: 0 },
    guided: { task: 'Create a folder named <b>Invoices</b> and move <b>invoice-1.pdf</b> and <b>invoice-2.pdf</b> into it. Leave photo.jpg where it is.', steps: ['Click New folder, type Invoices, click Create.', 'Drag invoice-1.pdf onto the Invoices folder.', 'Drag invoice-2.pdf onto it too.'], par: 4, setup: { items: [f_('f1', 'invoice-1.pdf'), f_('f2', 'invoice-2.pdf'), f_('f3', 'photo.jpg')] }, check: s => { const d = s.find('Invoices'); return !!d && d.type === 'folder' && s.find('invoice-1.pdf').parent === d.id && s.find('invoice-2.pdf').parent === d.id && s.find('photo.jpg').parent === 'r'; } },
    unguided: { task: 'Create a folder <b>Reports</b> and move the three <b>report</b> files into it. Leave notes.txt alone.', hint: 'Drag each file onto the folder, or use Move to.', par: 5, setup: { items: [f_('f1', 'report-jan.xlsx'), f_('f2', 'report-feb.xlsx'), f_('f3', 'report-mar.xlsx'), f_('f4', 'notes.txt')] }, check: s => { const d = s.find('Reports'); return !!d && ['report-jan.xlsx', 'report-feb.xlsx', 'report-mar.xlsx'].every(n => s.find(n).parent === d.id) && s.find('notes.txt').parent === 'r'; } },
    real: 'In OneDrive, select several files with Ctrl+click, then drag them all at once onto a folder.',
  },
  {
    id: 'share', title: 'Share with the right permission', time: '6 min',
    summary: 'Give people only the access they need.',
    why: `<p>Sharing sends access, not a copy, so everyone sees the same current file. Decide <b>who</b> and <b>what they can do</b>.</p>
      <p>The rule is <b>least access</b>: choose <b>Can view</b> unless they must edit. Share with <b>named people</b> rather than "anyone with the link", because a link can be forwarded to anybody.</p>
      <p>You can change or remove access later, so start narrow.</p>`,
    quiz: { q: 'Ana only needs to read your budget. What permission do you give her?', opts: ['Can view', 'Can edit', 'Anyone with the link can edit'], a: 0 },
    guided: { task: 'Share <b>budget.xlsx</b> with <b>Ana</b>, <b>view only</b>.', steps: ['Click budget.xlsx to select it.', 'Click Share.', 'Choose Ana and Can view, then click Share.'], par: 2, setup: { items: [f_('f1', 'budget.xlsx'), f_('f2', 'notes.txt')] }, check: s => sh(s.find('budget.xlsx'), 'Ana', 'view') && s.find('notes.txt').shared.length === 0, warn: s => s.items.some(i => i.shared.some(x => x.who === 'Anyone with the link' || x.who === 'Everyone')) ? 'That gives access to far more people than Ana. Share with the named person instead.' : '' },
    unguided: { task: 'Let <b>Ben</b> <b>edit</b> <b>plan.docx</b>. Nobody else gets access.', hint: 'Select the file, Share, choose Ben and Can edit.', par: 2, setup: { items: [f_('f1', 'plan.docx'), f_('f2', 'budget.xlsx')] }, check: s => sh(s.find('plan.docx'), 'Ben', 'edit') && s.find('budget.xlsx').shared.length === 0, warn: s => s.items.some(i => i.shared.some(x => x.who === 'Anyone with the link' || x.who === 'Everyone')) ? 'That is much wider than one person. Choose the named person.' : '' },
    real: 'In OneDrive, click Share and open the link settings to see who can use the link and whether it expires.',
  },
  {
    id: 'recover', title: 'Recover files and versions', time: '6 min',
    summary: 'Undo deletes and bad edits without panic.',
    why: `<p>Deleted files go to the <b>Recycle bin</b> first, so a delete is usually recoverable. Open it, select the file, and click <b>Restore</b> to put it back where it was.</p>
      <p>Edits are protected too. <b>Version history</b> keeps earlier versions of a file. If a recent edit broke it, restore the last good version. Restoring adds the old content as the newest version, so nothing is lost.</p>
      <p>Look in the Recycle bin and version history before rebuilding anything.</p>`,
    quiz: { q: 'You deleted a file by mistake. What is the first thing to try?', opts: ['The Recycle bin, and Restore', 'Recreate it from memory', 'Ask everyone for a copy'], a: 0 },
    guided: { task: 'Restore the deleted file <b>thesis.docx</b>.', steps: ['Click Recycle bin.', 'Click thesis.docx to select it.', 'Click Restore.'], par: 2, setup: { items: [f_('f1', 'budget.xlsx'), f_('f2', 'thesis.docx', { deleted: true })] }, check: s => !s.find('thesis.docx') ? false : !s.get('f2').deleted },
    unguided: { task: 'Version 3 of <b>budget.xlsx</b> has errors. <b>Restore version 2</b>.', hint: 'Select the file, open Version history, restore version 2.', par: 2, setup: { items: [f_('f1', 'budget.xlsx', { versions: ['First draft', 'Added Q4', 'Broke the totals'] })] }, check: s => { const v = s.find('budget.xlsx').versions; return v.length === 4 && v[3].from === 2; } },
    real: 'In OneDrive, right-click a file and choose Version history. Open the Recycle bin from the left menu.',
  },
  {
    id: 'links', group: 'Sharing', title: 'Share with a link, and set its limits', time: '6 min',
    summary: 'A link is a door: choose what it opens and when it closes.',
    why: `<p>A <b>link</b> lets anyone who has it reach a file, even without a named share. That is useful for a quick handover, but it means the link is only as safe as the people who receive it.</p>
      <p>Choose the level first: <b>view</b> lets people read, <b>edit</b> lets them change the file. Then give the link an <b>expiry date</b> so access ends on its own. A link that never expires is easy to forget and easy to forward.</p>
      <p>For people you know, prefer sharing with their name. Use a link when you truly need it, and check the link later.</p>`,
    quiz: { q: 'You want a colleague to read a report this week only. What is the safest link?', opts: ['A view-only link that expires at the end of the week', 'An edit link with no expiry date', 'A public link posted on the team wiki'], a: 0 },
    guided: { task: 'Create a <b>view-only</b> link to <b>report.pdf</b> that expires on <b>2026-12-31</b>.', steps: ['Click report.pdf to select it.', 'Click Get link.', 'Choose Anyone with the link can view, set the expiry date, then Create link.'], par: 3, setup: { items: [{ id: 'f1', name: 'report.pdf', type: 'file', parent: 'r' }, { id: 'f2', name: 'notes.txt', type: 'file', parent: 'r' }] }, check: s => { const f = s.find('report.pdf'); return !!f && !!f.link && f.link.access === 'view' && f.link.expires === '2026-12-31' && !s.find('notes.txt').link; } },
    unguided: { task: 'Create an <b>edit</b> link to <b>draft.docx</b> that expires on <b>2027-01-15</b>, for a contributor who needs to make changes.', hint: 'Choose Anyone with the link can edit, then set the date.', par: 3, setup: { items: [{ id: 'f1', name: 'draft.docx', type: 'file', parent: 'r' }, { id: 'f2', name: 'final.docx', type: 'file', parent: 'r' }] }, check: s => { const f = s.find('draft.docx'); return !!f && !!f.link && f.link.access === 'edit' && f.link.expires === '2027-01-15' && !s.find('final.docx').link; }, warn: s => { const f = s.find('draft.docx'); return f && f.link && !f.link.expires ? 'That link never expires. Set an expiry date so access ends when the work does.' : ''; } },
    real: 'In OneDrive, right-click a file and choose Share, then the link settings to change who can use the link and when it expires.',
  },
  {
    id: 'sync', group: 'Sharing', title: 'Keep files on your device', time: '5 min',
    summary: 'Online-only files take no space; device files work offline.',
    why: `<p>OneDrive can keep files in the cloud only, so they take no space on your computer. Opening one downloads it. You can also choose to <b>keep a file on this device</b>, so it works without a connection.</p>
      <p>Keep on the device the files you need when you are offline: a presentation for a trip, a document you edit every day. Leave the rest online to save space.</p>
      <p>Files you keep on the device still sync: changes you make offline are uploaded when you reconnect.</p>`,
    quiz: { q: 'You are flying tomorrow and need one document with no internet. What should you do?', opts: ['Keep that file on this device before you leave', 'Keep every file on the device', 'Email yourself a copy'], a: 0 },
    guided: { task: 'Keep <b>trip-plan.docx</b> on this device so it works offline. Leave <b>archive.zip</b> online only.', steps: ['Click trip-plan.docx to select it.', 'Click Keep on device.'], par: 2, setup: { items: [{ id: 'f1', name: 'trip-plan.docx', type: 'file', parent: 'r' }, { id: 'f2', name: 'archive.zip', type: 'file', parent: 'r' }] }, check: s => s.find('trip-plan.docx').sync === 'device' && s.find('archive.zip').sync !== 'device' },
    unguided: { task: 'Keep <b>slides.pptx</b> and <b>notes.docx</b> on this device, and leave <b>old-data.csv</b> online only.', hint: 'Select each file and click Keep on device. The tick beside a name shows it is kept on this device.', par: 4, setup: { items: [{ id: 'f1', name: 'slides.pptx', type: 'file', parent: 'r' }, { id: 'f2', name: 'notes.docx', type: 'file', parent: 'r' }, { id: 'f3', name: 'old-data.csv', type: 'file', parent: 'r' }] }, check: s => s.find('slides.pptx').sync === 'device' && s.find('notes.docx').sync === 'device' && s.find('old-data.csv').sync !== 'device' },
    real: 'In OneDrive, right-click a file and choose Always keep on this device, or Free up space to return it to online-only.',
  },
  {
    id: 'search', group: 'Finding files', title: 'Find a file quickly', time: '5 min',
    summary: 'Search by name instead of opening folder after folder.',
    why: `<p>When you cannot remember where a file is, <b>search</b> by name. OneDrive looks through every folder, so you do not need to know the path.</p>
      <p>Type part of the name: a short distinctive word works best, such as "budget" rather than "the file I made in March". Search results show the match, and you open it from there.</p>
      <p>Name files well so search works: a clear name with a date ("budget-2026-q3") is found faster than "final v2".</p>`,
    quiz: { q: 'You remember a file had "budget" in its name but not which folder it is in. What do you do?', opts: ['Search for "budget"', 'Open every folder one by one', 'Ask a colleague where it is'], a: 0 },
    guided: { task: 'Find the file <b>budget-q3.xlsx</b> by searching for <b>budget</b>, and open it.', steps: ['Type budget in the search box.', 'Click budget-q3.xlsx in the results.'], par: 1, setup: { items: [{ id: 'f1', name: 'budget-q3.xlsx', type: 'file', parent: 'f9' }, { id: 'f2', name: 'agenda.docx', type: 'file', parent: 'r' }, { id: 'f9', name: 'Archive', type: 'folder', parent: 'r' }] }, check: s => s.lastMatchCount === 1 && s.opened === 'budget-q3.xlsx' },
    unguided: { task: 'Find <b>the Q4 presentation</b> by searching for <b>presentation</b>, and open it.', hint: 'Search for the distinctive word, then open the result.', par: 1, setup: { items: [{ id: 'f1', name: 'Q4-presentation.pptx', type: 'file', parent: 'f9' }, { id: 'f2', name: 'Q4-budget.xlsx', type: 'file', parent: 'r' }, { id: 'f9', name: 'Decks', type: 'folder', parent: 'r' }] }, check: s => s.lastMatchCount === 1 && s.opened === 'Q4-presentation.pptx', warn: s => s.lastMatchCount > 1 ? 'Your search matches more than one file. Use a more specific word.' : '' },
    real: 'In OneDrive, click the search box at the top and type part of the name. Results include files in every folder.',
  },
];
if (typeof module !== 'undefined') module.exports = ONEDRIVE_LESSONS; else (window.CATALOG = window.CATALOG || {}).onedrive = { name: 'OneDrive', lessons: ONEDRIVE_LESSONS };
})();
