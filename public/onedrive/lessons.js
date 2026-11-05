(function () {
// check(s): s.find(name) item or undefined, s.get(id), s.items; item {id,name,type,parent,deleted,shared:[{who,role}],versions:[{v,note,from?}]}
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
];
if (typeof module !== 'undefined') module.exports = ONEDRIVE_LESSONS; else (window.CATALOG = window.CATALOG || {}).onedrive = { name: 'OneDrive', lessons: ONEDRIVE_LESSONS };
})();
