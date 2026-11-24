(function () {
// check(s): same model as OneDrive, plus item.meta.status, item.checkedOut (name or null), item.meta.approvedBy, s.viewFilter, s.visibleItems() ids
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
  {
    id: 'checkout', group: 'Co-authoring and approval', title: 'Check out a document before you edit', time: '6 min',
    summary: 'Lock it while you work so nobody overwrites your changes.',
    why: `<p>When several people might edit the same document, <b>check it out</b> before you start. Checking out holds the document for you: others can read it, but they cannot check it out too, so nobody overwrites your changes.</p>
      <p>Check it <b>back in</b> when you finish. That saves a new version and releases the lock for everyone else. A document left checked out for days blocks the team, so check it in as soon as you are done.</p>
      <p>Only the person who checked a document out can check it back in. That protects work in progress.</p>`,
    quiz: { q: 'You want to edit a shared policy without anyone overwriting your changes. What do you do first?', opts: ['Check the document out', 'Copy it to your desktop', 'Email the team to say you are editing'], a: 0 },
    guided: { task: 'Check out <b>policy.docx</b> so you can edit it, then check it back in when you are done.', steps: ['Click policy.docx to select it.', 'Click Check out.', 'Later, click Check in to save and release it.'], par: 2, setup: { items: [{ id: 'd1', name: 'policy.docx', type: 'file', parent: 'r', versions: ['First draft'], meta: { status: '' } }, { id: 'd2', name: 'brief.docx', type: 'file', parent: 'r', versions: ['First draft'], meta: { status: '' } }] }, check: s => { const d = s.find('policy.docx'); return d.versions.length === 2 && d.checkedOut === null && !s.find('brief.docx').checkedOut; } },
    unguided: { task: 'Check out <b>plan.docx</b>, then see that <b>Ben</b> cannot check it out too. Leave it checked out for you.', hint: 'Check out the file first. Ben\'s attempt will show a message, and the file stays checked out to you.', par: 1, setup: { items: [{ id: 'd1', name: 'plan.docx', type: 'file', parent: 'r', versions: ['First draft'], meta: { status: '' } }] }, check: s => s.find('plan.docx').checkedOut === 'Ana' && s.find('plan.docx').versions.length === 1, warn: s => s.find('plan.docx').checkedOut === 'Ben' ? 'Ben should not be able to check it out while you have it. Check it out as Ana first.' : '' },
    real: 'In SharePoint, select a document and choose Check out from the Files menu. Check in with a comment so the version history explains the change.',
  },
  {
    id: 'approval', group: 'Co-authoring and approval', title: 'Submit a document for approval', time: '7 min',
    summary: 'Draft, review, approve: only the right person can approve.',
    why: `<p>Some documents must be <b>approved</b> before they are used: a policy, a price list, a public statement. The Status column shows where a document is in that process: <b>Draft</b>, <b>In review</b>, then <b>Approved</b>.</p>
      <p>Submit for review when the document is ready and checked in. Only an <b>approver</b> can move it to Approved. Recording who approved it, and when, is what makes the approval mean something later.</p>
      <p>Do not mark your own work Approved. The point of approval is a second person checking it.</p>`,
    quiz: { q: 'You wrote a new pricing document. Who should approve it?', opts: ['An approver who did not write it', 'You, since you wrote it', 'Nobody, it is ready once it is written'], a: 0 },
    guided: { task: 'Submit <b>pricing.docx</b> for review, then have the approver <b>Ana</b> approve it.', steps: ['Click pricing.docx and click Submit for review.', 'Click Approve, choose Ana, and click Approve.'], par: 3, setup: { items: [{ id: 'd1', name: 'pricing.docx', type: 'file', parent: 'r', versions: ['Draft'], meta: { status: 'Draft' } }] }, check: s => { const d = s.find('pricing.docx'); return d.meta.status === 'Approved' && d.meta.approvedBy === 'Ana'; }, warn: s => { const d = s.find('pricing.docx'); return d && d.meta.status === 'Draft' && s.steps > 0 && s.steps > 2 ? 'Approve needs the document to be in review first. Submit it for review.' : ''; } },
    unguided: { task: '<b>brief.docx</b> is in review. Approve it as <b>Ana</b>. Do not approve anything else.', hint: 'Select brief.docx, click Approve, and pick the approver.', par: 2, setup: { items: [{ id: 'd1', name: 'brief.docx', type: 'file', parent: 'r', versions: ['Draft'], meta: { status: 'In review' } }, { id: 'd2', name: 'notes.docx', type: 'file', parent: 'r', versions: ['Draft'], meta: { status: 'In review' } }] }, check: s => s.find('brief.docx').meta.status === 'Approved' && s.find('brief.docx').meta.approvedBy === 'Ana' && s.find('notes.docx').meta.status === 'In review' },
    real: 'In SharePoint, add a Status column with a choice list, or use Content approval in the library settings so approvers are asked automatically.',
  },
  {
    id: 'views', group: 'Finding documents', title: 'Filter a library with a view', time: '6 min',
    summary: 'See only what matters right now, without moving any files.',
    why: `<p>A <b>view</b> is a saved way of looking at a library. Filter it by a metadata column, such as Status, and you see only the documents that match, without moving files into separate folders.</p>
      <p>Views keep the library tidy: one copy of each file, and a view for each question you ask often ("what is waiting for review?", "what is approved?").</p>
      <p>A filtered view changes only what you see. Clear the filter to return to the full library.</p>`,
    quiz: { q: 'You want to see only the documents waiting for review. What is the best approach?', opts: ['A view filtered on Status = In review', 'Move those documents into a Review folder', 'Open every document one by one'], a: 0 },
    guided: { task: 'Filter the library to show only documents with Status <b>Approved</b>.', steps: ['Open the view options for the library.', 'Filter the Status column to Approved.'], par: 1, setup: { items: [{ id: 'd1', name: 'brief.docx', type: 'file', parent: 'r', meta: { status: 'Approved' } }, { id: 'd2', name: 'notes.docx', type: 'file', parent: 'r', meta: { status: 'Draft' } }, { id: 'd3', name: 'pricing.docx', type: 'file', parent: 'r', meta: { status: 'Approved' } }] }, check: s => s.viewFilter && s.viewFilter.column === 'status' && s.viewFilter.value === 'Approved' && s.visibleItems().length === 2 },
    unguided: { task: 'Filter the library to show only documents <b>In review</b>. Then check that exactly one document shows.', hint: 'Filter on Status, choose In review, and count the results.', par: 1, setup: { items: [{ id: 'd1', name: 'brief.docx', type: 'file', parent: 'r', meta: { status: 'In review' } }, { id: 'd2', name: 'notes.docx', type: 'file', parent: 'r', meta: { status: 'Draft' } }, { id: 'd3', name: 'plan.docx', type: 'file', parent: 'r', meta: { status: 'Approved' } }] }, check: s => s.viewFilter && s.viewFilter.value === 'In review' && s.visibleItems().length === 1 },
    real: 'In SharePoint, open a library and use Filter on any column heading, or create a new view from the View menu and add a filter.',
  },
];
if (typeof module !== 'undefined') module.exports = SHAREPOINT_LESSONS; else (window.CATALOG = window.CATALOG || {}).sharepoint = { name: 'SharePoint', lessons: SHAREPOINT_LESSONS };
})();
