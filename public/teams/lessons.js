(function () {
// check(s): s.posts [{id,channel,author,text,mentions,replyTo}], s.mine() posts by You
const T_SETUP = posts => ({ channels: ['General', 'Projects', 'Social'], people: ['Ana', 'Ben', 'Cy'], posts });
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
];
if (typeof module !== 'undefined') module.exports = TEAMS_LESSONS; else (window.CATALOG = window.CATALOG || {}).teams = { name: 'Teams', lessons: TEAMS_LESSONS };
})();
