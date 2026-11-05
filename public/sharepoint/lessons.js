(function () {
// check(s): same model as OneDrive, plus item.meta.status
const sf_ = (id, name, o = {}) => ({ id, name, type: 'file', parent: 'r', ...o });
const fo_ = (id, name) => ({ id, name, type: 'folder', parent: 'r' });
const wide = s => s.items.some(i => i.shared.some(x => x.who === 'Everyone' || x.who === 'Anyone with the link'));
const SHAREPOINT_LESSONS = [
  {
    id: 'metadata', title: 'Upload and use metadata', time: '6 min',
    summary: 'Columns beat folders for finding and filtering documents.',
    why: `<p>A <b>document library</b> stores files for a team. Besides the name, each file can carry <b>metadata</b>: extra columns such as <b>Status</b>, project or owner.</p>
      <p>Metadata beats deep folders because one file can be filtered, sorted and grouped by any column. "Show everything In review" works without opening ten folders, and search can use the values.</p>
      <p>Upload the file, then fill in its columns right away while you remember what it is.</p>`,
    quiz: { q: 'Why add a Status column instead of putting files in Draft and Approved folders?', opts: ['You can filter and group by Status without moving files around', 'Folders cannot hold files', 'Status makes files load faster'], a: 0 },
    guided: { task: 'Upload <b>campaign-brief.docx</b> and set its <b>Status</b> to <b>Approved</b>.', steps: ['Click Upload and choose campaign-brief.docx.', 'In the Status column of the new file, choose Approved.'], par: 3, setup: { items: [fo_('d1', 'Brand')], local: ['campaign-brief.docx', 'budget-q4.xlsx'] }, check: s => { const f = s.find('campaign-brief.docx'); return !!f && f.parent === 'r' && f.meta.status === 'Approved'; } },
    unguided: { task: 'Upload <b>budget-q4.xlsx</b> and set its <b>Status</b> to <b>In review</b>.', hint: 'Upload, pick the file, then use the Status column.', par: 3, setup: { items: [fo_('d1', 'Brand')], local: ['campaign-brief.docx', 'budget-q4.xlsx'] }, check: s => { const f = s.find('budget-q4.xlsx'); return !!f && f.meta.status === 'In review'; } },
    real: 'In SharePoint, open a library, click Add column, and then try Filter by on the column heading.',
  },
  {
    id: 'versions', title: 'Version history instead of copies', time: '6 min',
    summary: 'Why "final_v2_FINAL" is never needed.',
    why: `<p>SharePoint saves a <b>version</b> each time a file is edited, with who and when. One file with a history replaces a pile of copies named "final_v2_FINAL".</p>
      <p>Several people can <b>co-author</b> the same file, and if an edit goes wrong you <b>restore</b> an earlier version. Restoring keeps the history: the old content becomes the newest version.</p>
      <p>Read the version notes to choose the last good one before restoring.</p>`,
    quiz: { q: 'Someone saved bad changes to a shared file. What is the cleanest fix?', opts: ['Restore the last good version from version history', 'Email everyone a new copy', 'Delete the file and start again'], a: 0 },
    guided: { task: 'Version 3 of <b>policy.docx</b> was a mistake. <b>Restore version 2</b>.', steps: ['Click policy.docx to select it.', 'Click Version history.', 'Click Restore next to version 2.'], par: 2, setup: { items: [sf_('f1', 'policy.docx', { versions: ['First draft', 'Edited by Ben', 'Edited by Cy, wrong figures'] })] }, check: s => { const v = s.find('policy.docx').versions; return v.length === 4 && v[3].from === 2; } },
    unguided: { task: 'Go back to the very first draft: <b>restore version 1</b> of <b>handbook.docx</b>.', hint: 'Version history lists every version with a Restore button.', par: 2, setup: { items: [sf_('f1', 'handbook.docx', { versions: ['First draft', 'Added section 2', 'Reformatted'] })] }, check: s => { const v = s.find('handbook.docx').versions; return v.length === 4 && v[3].from === 1; } },
    real: 'In SharePoint, select a file, open the details pane, and choose Version history to see who changed what and when.',
  },
  {
    id: 'permissions', title: 'Permissions: groups and least access', time: '8 min',
    summary: 'Grant access to a group, on the smallest thing that needs it.',
    why: `<p>Access in SharePoint <b>inherits</b> downward: whoever can open the library can open what is inside it unless that is changed. Give access at the <b>lowest level that works</b>.</p>
      <p>Prefer <b>groups</b> (like Marketing) over individuals. When people join or leave the group, access follows automatically, and nobody is forgotten.</p>
      <p>Choose the lowest permission that does the job: <b>Can view</b> to read, <b>Can edit</b> to change. Avoid "Everyone" or "Anyone with the link" for anything private.</p>`,
    quiz: { q: 'The Marketing team needs to read the Brand folder only. What is the best setup?', opts: ['Give the Marketing group Can view on the Brand folder', 'Give Everyone Can edit on the whole library', 'Share the link publicly'], a: 0 },
    guided: { task: 'Give the <b>Marketing group</b> <b>Can view</b> on the <b>Brand</b> folder only. Do not touch Finance.', steps: ['Click the Brand folder to select it.', 'Click Share.', 'Choose Marketing group and Can view, then Share.'], par: 2, setup: { items: [fo_('d1', 'Brand'), fo_('d2', 'Finance'), sf_('f1', 'readme.txt')] }, check: s => { const b = s.find('Brand'); return b.shared.length === 1 && b.shared[0].who === 'Marketing group' && b.shared[0].role === 'view' && s.items.filter(i => i.name !== 'Brand').every(i => i.shared.length === 0); }, warn: s => (wide(s) ? 'That is far wider than needed. Use the group, on the one folder.' : '') },
    unguided: { task: 'Give <b>Ana</b> <b>Can edit</b> on the <b>Finance</b> folder only.', hint: 'Select the folder first, then Share.', par: 2, setup: { items: [fo_('d1', 'Brand'), fo_('d2', 'Finance'), sf_('f1', 'readme.txt')] }, check: s => { const f = s.find('Finance'); return f.shared.length === 1 && f.shared[0].who === 'Ana' && f.shared[0].role === 'edit' && s.items.filter(i => i.name !== 'Finance').every(i => i.shared.length === 0); }, warn: s => (wide(s) ? 'That is far wider than one person. Choose Ana.' : '') },
    real: 'In SharePoint, open Site permissions to see the Owners, Members and Visitors groups, and check where a folder has unique permissions.',
  },
];
if (typeof module !== 'undefined') module.exports = SHAREPOINT_LESSONS; else (window.CATALOG = window.CATALOG || {}).sharepoint = { name: 'SharePoint', lessons: SHAREPOINT_LESSONS };
})();
