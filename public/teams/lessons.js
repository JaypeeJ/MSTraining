(function () {
// check(s): s.posts [{id,channel,author,text,mentions,replyTo,reactions?,file?,meeting?}], s.mine(), s.files, s.meetings [{title,attendees,channel}]
const T_SETUP = (posts, files) => ({ channels: ['General', 'Projects', 'Social'], people: ['Ana', 'Ben', 'Cy'], posts, files: files || [] });
const tp = (id, channel, author, text) => ({ id, channel, author, text, mentions: [], replyTo: null });
const TEAMS_LESSONS = [
  {
    id: 'channels', title: 'Post in the right channel', time: '5 min',
    summary: 'Channels are topics, chats are people.',
    why: `<p>A <b>channel</b> is a topic everyone on the team can follow and search later. A <b>chat</b> is a private conversation with specific people.</p>
      <p>Post in the channel where the <b>topic</b> belongs. People who join later can read the history, and people who do not care about the topic can ignore that channel.</p>
      <p>The wrong channel is noisy for others and hard to find again. Check the channel name at the top before you send.</p>`,
    quiz: { q: 'Your message is about the design review project. Where should it go?', opts: ['The Projects channel, so the whole team can follow and search it', 'A private chat with one person', 'The General channel, because everyone reads it'], a: 0 },
    guided: { task: 'Post <b>Design review moved to Thursday</b> in the <b>Projects</b> channel.', steps: ['Click Projects in the channel list.', 'Type the message in the box.', 'Press Enter or click Send.'], par: 1, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Welcome to the team!'), tp('p2', 'Projects', 'Cy', 'Kickoff notes are ready.')]), check: s => s.mine().some(p => p.channel === 'Projects' && /design review moved to thursday/i.test(p.text)) && !s.mine().some(p => p.channel !== 'Projects') },
    unguided: { task: 'Share <b>Pizza on Friday!</b> in the <b>Social</b> channel.', hint: 'Open the right channel first, then post.', par: 1, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Welcome to the team!')]), check: s => s.mine().some(p => p.channel === 'Social' && /pizza on friday/i.test(p.text)) && !s.mine().some(p => p.channel !== 'Social') },
    real: 'In Teams, hover over a channel name to see its description, and use the search box to find old posts by channel.',
  },
  {
    id: 'mention', title: '@mention people', time: '5 min',
    summary: 'Get someone\'s attention without spamming everyone.',
    why: `<p>An <b>@mention</b> notifies that person, even in a busy channel. Use it when you need a specific person to see or do something.</p>
      <p>Typing a name is <b>not enough</b>. Type <b>@</b>, then pick the person from the list. Only a picked mention is a real one that sends the notification.</p>
      <p>Mention the fewest people you need. Mentioning a whole team or channel notifies everyone in it, so save that for things that really are for all.</p>`,
    quiz: { q: 'You type "@Ana" by hand and send without choosing from the list. What happens?', opts: ['Ana may not be notified, because it is not a real mention', 'Ana is always notified', 'Teams refuses to send it'], a: 0 },
    guided: { task: 'In General, post <b>Can you review the deck?</b> and <b>@mention Ana</b>.', steps: ['Click in the message box and type @.', 'Choose Ana from the list.', 'Type the rest of the message and press Enter.'], par: 2, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Deck draft is in Files.')]), check: s => s.mine().some(p => p.mentions.includes('Ana') && /review the deck/i.test(p.text)), warn: s => s.mine().some(p => /@\w+/.test(p.text) && !p.mentions.length) ? 'Typing a name is not enough. Type @ and pick the person from the list so Teams notifies them.' : '' },
    unguided: { task: 'In General, post <b>Please approve the budget</b> and <b>@mention Ben</b>.', hint: 'Type @ and pick Ben from the list that appears.', par: 2, setup: T_SETUP([tp('p1', 'General', 'Cy', 'Budget file is uploaded.')]), check: s => s.mine().some(p => p.mentions.includes('Ben') && /approve the budget/i.test(p.text)), warn: s => s.mine().some(p => /@\w+/.test(p.text) && !p.mentions.length) ? 'Typing a name is not enough. Pick the person from the @ list.' : '' },
    real: 'In Teams, type @ and start a name. Press Enter or Tab to pick it, and notice the name turns into a highlighted mention.',
  },
  {
    id: 'threads', title: 'Reply in the thread', time: '5 min',
    summary: 'Keep conversations together and the channel readable.',
    why: `<p>A <b>reply</b> attaches your answer to the post it belongs to. A <b>new post</b> starts a new topic.</p>
      <p>Replying in the thread keeps the question and the answers together, so the channel stays readable and nobody has to hunt for context. A new top-level post for an answer scatters the conversation.</p>
      <p>The rule: same topic means reply, new topic means new post.</p>`,
    quiz: { q: 'Ben asked a question in the channel. How do you answer it?', opts: ['Reply under his post so the answer stays with the question', 'Start a new post with the answer', 'Send him a private chat only'], a: 0 },
    guided: { task: 'Answer Ben in his thread: <b>I do, sending now.</b>', steps: ['Click Reply under Ben\'s question.', 'Type your answer.', 'Press Enter.'], par: 2, setup: T_SETUP([tp('p5', 'General', 'Ben', 'Who has the Q4 numbers?'), tp('p6', 'General', 'Cy', 'Lunch at noon?')]), check: s => s.posts.some(p => p.author === 'You' && p.replyTo === 'p5' && /sending now/i.test(p.text)) && !s.mine().some(p => !p.replyTo) },
    unguided: { task: 'Answer Cy\'s question in his thread: <b>Almost.</b>', hint: 'Use the Reply button under Cy\'s post.', par: 2, setup: T_SETUP([tp('p5', 'General', 'Ben', 'Who has the Q4 numbers?'), tp('p6', 'General', 'Cy', 'Is the demo ready?')]), check: s => s.posts.some(p => p.author === 'You' && p.replyTo === 'p6' && /almost/i.test(p.text)) && !s.mine().some(p => !p.replyTo) },
    real: 'In Teams, hover over a post and click Reply. Notice how replies collapse under the original post.',
  },
  {
    id: 'reactions', group: 'Conversation', title: 'React instead of replying', time: '5 min',
    summary: 'A quick acknowledgement that keeps the channel quiet.',
    why: `<p>Not every message needs a reply. A <b>reaction</b> (a thumbs up, a tick, a question mark) tells the sender you have seen it or agree, without adding a new message for everyone to scroll past.</p>
      <p>Use reactions for acknowledgements and small signals. Use a <b>reply</b> when you have something to add, a question to answer, or a decision to make. Reactions are not a vote: if you need a decision, ask in a thread.</p>
      <p>Reacting again removes your reaction, so a mis-click costs nothing.</p>`,
    quiz: { q: 'Someone posts "Lunch is at 12". You just want them to know you saw it. What is best?', opts: ['React with a thumbs up', 'Reply with "Thanks!"', 'Post a new message saying you saw it'], a: 0 },
    guided: { task: 'React to Ben\'s post <b>Release is on Monday</b> with a <b>thumbs up</b>.', steps: ['Hover over Ben\'s post and click React.', 'Choose the thumbs up.'], par: 1, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Release is on Monday')]), check: s => { const p = s.posts.find(x => x.id === 'p1'); return !!p && !!p.reactions && (p.reactions['👍'] || []).includes('You') && !s.mine().some(x => !x.reactions); } },
    unguided: { task: 'Add a <b>question mark</b> reaction to Cy\'s post <b>Who owns the budget?</b> and then a <b>tick</b> reaction to Ana\'s post <b>Deck is ready</b>.', hint: 'Each post has its own React button. Use the question mark on Cy\'s post and the tick on Ana\'s.', par: 2, setup: T_SETUP([tp('p1', 'General', 'Cy', 'Who owns the budget?'), tp('p2', 'General', 'Ana', 'Deck is ready')]), check: s => { const a = s.posts.find(x => x.id === 'p1'), b = s.posts.find(x => x.id === 'p2'); return !!a && !!b && (a.reactions || {})['❓'] && (a.reactions['❓']).includes('You') && (b.reactions || {})['✅'] && (b.reactions['✅']).includes('You') && s.mine().length === 0; }, warn: s => s.posts.some(p => p.reactions && Object.values(p.reactions).some(w => w.includes('You')) && s.mine().length) ? 'A reaction is not a reply. Use reply when you have something to add.' : '' },
    real: 'In Teams, hover over a message and click the reaction button. Reacting again removes your reaction.',
  },
  {
    id: 'share-file', group: 'Files and meetings', title: 'Share a file in a channel', time: '6 min',
    summary: 'Share the one copy the team edits, from the Files tab.',
    why: `<p>Files shared in a channel stay in the channel. Everyone who can see the channel sees the same file, and the <b>Files</b> tab lists every file shared there, so nobody has to dig through old messages.</p>
      <p>Share a <b>link to one copy</b> rather than sending copies around. Several copies in several chats is how people end up editing the wrong version.</p>
      <p>Put a short message with the file to say what it is and what you need from people. A file with no explanation makes people guess.</p>`,
    quiz: { q: 'The team needs to edit the same budget. What is the best way to share it?', opts: ['Share the one file in the channel so everyone edits the same copy', 'Email a copy to each person', 'Save a new copy in every chat'], a: 0 },
    guided: { task: 'Share the file <b>budget.xlsx</b> in the <b>Projects</b> channel, then check it appears in that channel\'s Files tab.', steps: ['Click the Projects channel.', 'Click the Attach file button and choose budget.xlsx.', 'Open the Files tab to check it is there.'], par: 2, setup: T_SETUP([tp('p1', 'Projects', 'Cy', 'Kickoff notes are ready.')], ['budget.xlsx', 'agenda.docx']), check: s => s.channel === 'Projects' && s.files.includes('budget.xlsx') && s.posts.some(p => p.file === 'budget.xlsx' && p.channel === 'Projects') && s.tab === 'Files' },
    unguided: { task: 'Share <b>agenda.docx</b> in the <b>General</b> channel with the message <b>Please read before Monday</b>.', hint: 'Attach the file, then post a message in the same channel. Both appear in the feed and in Files.', par: 2, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Welcome to the team!')], ['budget.xlsx', 'agenda.docx']), check: s => s.posts.some(p => p.file === 'agenda.docx' && p.channel === 'General') && s.posts.some(p => /please read before monday/i.test(p.text) && p.channel === 'General') },
    real: 'In Teams, use the paperclip in the message box to attach a file. Teams stores it in the channel\'s SharePoint folder, so use Files to find it later.',
  },
  {
    id: 'meeting', group: 'Files and meetings', title: 'Start a meeting from a channel', time: '6 min',
    summary: 'Invite the channel, then say what the meeting is for.',
    why: `<p>You can start a meeting from a channel, which invites the people who need it and keeps the conversation next to the meeting. The meeting is recorded in the channel, so anyone who missed it can find it.</p>
      <p>Give it a clear title that says the purpose, such as "Budget decision", not "Meeting". Invite only the people who must attend; everyone else can read the notes afterwards.</p>
      <p>Use a channel meeting for team topics, and a private chat call for something personal or confidential.</p>`,
    quiz: { q: 'You want the whole project team to discuss the plan, with the chat kept with it. Where do you start the meeting?', opts: ['From the Projects channel', 'From a private chat with one person', 'In a new channel named Meeting'], a: 0 },
    guided: { task: 'Start a meeting titled <b>Sprint review</b> in the <b>Projects</b> channel, inviting <b>Ana and Ben</b>.', steps: ['Click the Projects channel.', 'Click Meet and type the title Sprint review.', 'Tick Ana and Ben, then click Start meeting.'], par: 1, setup: T_SETUP([tp('p1', 'Projects', 'Cy', 'Kickoff notes are ready.')], []), check: s => s.meetings.some(m => m.title.trim().toLowerCase() === 'sprint review' && m.channel === 'Projects' && m.attendees.includes('Ana') && m.attendees.includes('Ben')) },
    unguided: { task: 'Start a meeting titled <b>Budget decision</b> in the <b>General</b> channel, inviting only <b>Cy</b>.', hint: 'Choose the channel first, then the title and only Cy.', par: 1, setup: T_SETUP([tp('p1', 'General', 'Ben', 'Welcome to the team!')], []), check: s => s.meetings.some(m => m.title.trim().toLowerCase() === 'budget decision' && m.channel === 'General' && m.attendees.length === 1 && m.attendees[0] === 'Cy') },
    real: 'In Teams, open a channel and click Meet, or use the Calendar tab to schedule a channel meeting that stays linked to the conversation.',
  },
];
if (typeof module !== 'undefined') module.exports = TEAMS_LESSONS; else (window.CATALOG = window.CATALOG || {}).teams = { name: 'Teams', lessons: TEAMS_LESSONS };
})();
