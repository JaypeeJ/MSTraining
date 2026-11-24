(function () {
// check(s): s.slides = [{layout,title,body,body2?,titleColor?,transition?,anim?:{effect,byParagraph},notes?,section?}], s.master.titleColor, s.titles(), s.mastering, s.lastShow ({from} slide index) , s.sections()
const mk = (t, l = 'content', b = '') => ({ layout: l, title: t, body: b });
const manyTrans = s => new Set(s.slides.map(x => x.transition || '')).size > 2 ? 'Many different transitions distract the audience. Pick one and use it consistently.' : '';
const manyAnim = s => s.slides.filter(x => x.anim).length > 1 ? 'Animate only where it helps the message. Too many animated slides distract.' : '';
const PPT_LESSONS = [
  {
    id: 'new-slide', group: 'Core skills', title: 'New slides and placeholders', time: '6 min',
    summary: 'Layouts, placeholders, and why you never draw your own text boxes first.',
    why: `<p>A <b>layout</b> is a slide blueprint. It places <b>placeholders</b> (boxes with "Click to add...") where a title and content belong.</p>
      <p>Type into placeholders rather than drawing extra text boxes. Placeholder text appears in Outline view, follows the layout's formatting, is read in the right order by screen readers, and survives a layout change.</p>
      <p>Add a slide with <b>New Slide</b> or <kbd>Ctrl</kbd>+<kbd>M</kbd>. It goes after the selected slide.</p>`,
    quiz: { q: 'Why type into placeholders instead of adding text boxes?', opts: ['Text follows the layout, shows in Outline view and is read in order by screen readers', 'Placeholders print faster', 'Text boxes are not allowed'], a: 0 },
    guided: { task: 'Add a <b>Title and Content</b> slide after slide 1, with the title <b>Agenda</b> and the text <b>Goals</b>.', steps: ['Click New Slide on the Home tab (or press Ctrl+M).', 'Click "Click to add title" and type Agenda.', 'Click the text area and type Goals.'], par: 3, setup: { slides: [mk('Team Update', 'title', 'October')] }, check: s => s.slides.length === 2 && s.slides[1].layout === 'content' && s.slides[1].title.trim() === 'Agenda' && s.slides[1].body.trim() === 'Goals' },
    unguided: { task: 'Add a slide with the title <b>Budget</b> and the text <b>Hiring</b>.', hint: 'New Slide, then type into the two placeholders.', par: 3, setup: { slides: [mk('Q4 Plan', 'title', 'Draft')] }, check: s => s.slides.length === 2 && s.slides[1].title.trim() === 'Budget' && s.slides[1].body.trim() === 'Hiring' },
    real: 'In PowerPoint, press Ctrl+M and type into the placeholders, then open View > Outline View. Only placeholder text appears there.',
  },
  {
    id: 'reorder', group: 'Core skills', title: 'Reorder slides', time: '5 min',
    summary: 'Work in the thumbnail pane to shape the story.',
    why: `<p>Slide order is your story. Do not rebuild slides to change the order. Move them.</p>
      <p>The <b>thumbnail pane</b> on the left is the fastest place: <b>drag</b> a slide to its new position, or select it and press <kbd>Ctrl</kbd>+<kbd>Up</kbd> or <kbd>Ctrl</kbd>+<kbd>Down</kbd>. <b>Slide Sorter</b> view shows more slides at once for big moves.</p>`,
    quiz: { q: 'Where is the quickest place to reorder slides?', opts: ['The thumbnail pane or Slide Sorter, by dragging', 'Retype the content in the right order', 'Delete them and rebuild'], a: 0 },
    guided: { task: 'Move the <b>Agenda</b> slide so it is slide 2.', steps: ['Click the Agenda thumbnail (slide 3).', 'Drag it above Results, or press Ctrl+Up.'], par: 1, setup: { slides: [mk('Annual Review', 'title'), mk('Results'), mk('Agenda')] }, check: s => s.titles().join('|') === 'Annual Review|Agenda|Results' },
    unguided: { task: 'Put the slides in this order: <b>Launch Plan, Goals, Timeline, Risks</b>.', hint: 'Two moves are enough. Use drag or Ctrl+Up/Down in the thumbnail pane.', par: 2, setup: { slides: [mk('Launch Plan', 'title'), mk('Risks'), mk('Timeline'), mk('Goals')] }, check: s => s.titles().join('|') === 'Launch Plan|Goals|Timeline|Risks' },
    real: 'In PowerPoint, click a thumbnail and press Ctrl+Up or Ctrl+Down. Switch to View > Slide Sorter to see the whole deck.',
  },
  {
    id: 'duplicate-delete', group: 'Core skills', title: 'Duplicate and delete slides', time: '5 min',
    summary: 'Reuse styled slides instead of rebuilding them.',
    why: `<p>When you need a slide like one you already made, <b>duplicate</b> it. The layout, formatting and structure come with it, and you only change the words.</p>
      <p>In the thumbnail pane: <kbd>Ctrl</kbd>+<kbd>D</kbd> duplicates the selected slide and <kbd>Delete</kbd> removes it. Check what is selected first, because the action applies to the selected slide.</p>`,
    quiz: { q: 'You need a new slide just like one you already styled. What is fastest?', opts: ['Duplicate it, then edit the words', 'Add a blank slide and rebuild the formatting', 'Copy the text to Notepad'], a: 0 },
    guided: { task: 'Duplicate the <b>Product</b> slide, then delete the <b>Draft</b> slide.', steps: ['Click the Product thumbnail, then press Ctrl+D.', 'Click the Draft thumbnail.', 'Press Delete.'], par: 2, setup: { slides: [mk('Overview', 'title'), mk('Product', 'content', 'Features'), mk('Draft', 'content', 'Remove me')] }, check: s => s.titles().join('|') === 'Overview|Product|Product' && s.slides[2].body === 'Features' },
    unguided: { task: 'Duplicate the <b>Contact</b> slide and delete <b>Old pricing</b>.', hint: 'Select a thumbnail first, then Ctrl+D or Delete.', par: 2, setup: { slides: [mk('Intro', 'title'), mk('Pricing'), mk('Old pricing'), mk('Contact', 'content', 'Email us')] }, check: s => s.titles().join('|') === 'Intro|Pricing|Contact|Contact' },
    real: 'In PowerPoint, select a thumbnail and press Ctrl+D. For several slides, hold Ctrl and click each one first.',
  },
  {
    id: 'master', group: 'Core skills', title: 'Slide Master: change it once', time: '10 min',
    summary: 'The one place that controls every slide, and why one-off changes cause chaos.',
    why: `<p>The <b>Slide Master</b> is the template behind every slide. Slides <b>inherit</b> their title style, fonts and colors from it.</p>
      <p>If you recolor titles slide by slide, each slide gets its own <b>override</b>. The deck now looks right today, but a later change to the master will skip those slides, and they drift out of step.</p>
      <p>The logic: change a thing where it is <b>defined</b>, not where you see it. Open <b>View > Slide Master</b>, change the style once, then <b>Close Master View</b>.</p>`,
    quiz: { q: 'You want every title in the deck to be green. Where do you change it?', opts: ['Once, in the Slide Master', 'On each slide, one by one', 'Only on the Title Slide'], a: 0 },
    guided: { task: 'Make <b>every title green</b> by editing the Slide Master.', steps: ['Click the View tab, then Slide Master.', 'Under Master title color, click green.', 'Click Close Master View.'], par: 3, setup: { slides: [mk('Goals'), mk('Plan'), mk('Budget')] }, check: s => s.master.titleColor === 'green' && !s.mastering && s.slides.every(x => !x.titleColor), warn: s => (s.slides.some(x => x.titleColor) ? 'You colored a slide directly. That is a one-off override. Undo it by using the Slide Master instead, so every slide follows.' : '') },
    unguided: { task: 'Make <b>every title blue</b>.', hint: 'Change the style where it is defined: View > Slide Master.', par: 3, setup: { slides: [mk('Vision'), mk('Market'), mk('Team'), mk('Ask')] }, check: s => s.master.titleColor === 'blue' && !s.mastering && s.slides.every(x => !x.titleColor), warn: s => (s.slides.some(x => x.titleColor) ? 'That is a one-off override on a single slide. Use the Slide Master so all slides follow.' : '') },
    real: 'In PowerPoint, open View > Slide Master, change the title font on the top master slide, close it, and watch every slide update.',
  },
  {
    id: 'layouts', group: 'Design and layout', title: 'Choose the right layout', time: '6 min',
    summary: 'Two Content for comparisons, Section Header for dividers.',
    why: `<p>A <b>layout</b> decides how a slide is arranged. Choosing the right one saves you from dragging boxes around, and it keeps the deck consistent.</p>
      <p><b>Title and Content</b> suits one idea. <b>Two Content</b> puts two boxes side by side, which is ideal for comparing options. <b>Section Header</b> is for dividers between parts of the talk. <b>Title Slide</b> opens the deck.</p>
      <p>Changing a slide's layout keeps its text, so you can start typing and fix the layout later. Always prefer a layout to drawing your own text boxes.</p>`,
    quiz: { q: 'You want to compare two options side by side. Which layout?', opts: ['Two Content', 'Title Slide', 'Section Header'], a: 0 },
    guided: { task: 'Slide 2 compares two plans. Change its layout to <b>Two Content</b>, then type <b>Cheaper</b> on the left and <b>Faster</b> on the right.', steps: ['Click slide 2 in the thumbnail pane.', 'On the Home tab, set Layout to Two Content.', 'Type Cheaper in the left box and Faster in the right box.'], par: 3, setup: { slides: [mk('Compare Plans', 'title', 'Q4 review'), mk('Plan A vs Plan B')] }, check: s => s.slides[1].layout === 'two' && (s.slides[1].body || '').trim() === 'Cheaper' && (s.slides[1].body2 || '').trim() === 'Faster' },
    unguided: { task: 'Slide 2 divides the talk. Make it a <b>Section Header</b> with the title <b>Results</b> and the subtitle <b>Q3 numbers</b>.', hint: 'Change the layout first, then fill in the subtitle.', par: 2, setup: { slides: [mk('Annual Plan', 'title', '2027'), mk('Results')] }, check: s => s.slides[1].layout === 'section' && s.slides[1].title.trim() === 'Results' && (s.slides[1].body || '').trim() === 'Q3 numbers' },
    real: 'In PowerPoint, use Home > Layout to switch a slide between layouts, and Home > Reset to snap the boxes back to the layout.',
  },
  {
    id: 'transitions', group: 'Motion', title: 'Transitions: one style, applied to all', time: '6 min',
    summary: 'The movement between slides: keep it simple and consistent.',
    why: `<p>A <b>transition</b> is the effect when one slide gives way to the next. It belongs to the slide it leads <b>into</b>.</p>
      <p>The professional habit is <b>one subtle transition used throughout</b>. A different effect on every slide looks busy and pulls attention away from your message.</p>
      <p>Choose the transition once, then click <b>Apply To All</b> instead of repeating it on every slide. If one slide, such as the title slide, should have none, set that one back to None afterwards.</p>`,
    quiz: { q: 'What is the quickest way to give every slide the same transition?', opts: ['Choose it once, then click Apply To All', 'Repeat it on each slide one by one', 'It cannot be done'], a: 0 },
    guided: { task: 'Give <b>every slide</b> the <b>Fade</b> transition.', steps: ['Open the Transitions tab.', 'Click Fade.', 'Click Apply To All.'], par: 2, setup: { slides: [mk('Welcome', 'title'), mk('Agenda'), mk('Findings'), mk('Next steps')] }, check: s => s.slides.every(x => x.transition === 'Fade'), warn: manyTrans },
    unguided: { task: 'Give slides <b>2, 3 and 4</b> the <b>Push</b> transition. Leave the <b>title slide</b> with none.', hint: 'Apply Push, then set the title slide back to None, or apply it slide by slide.', par: 3, setup: { slides: [mk('Welcome', 'title'), mk('Agenda'), mk('Findings'), mk('Next steps')] }, check: s => !s.slides[0].transition && s.slides.slice(1).every(x => x.transition === 'Push'), warn: manyTrans },
    real: 'In PowerPoint, open the Transitions tab, choose an effect, and click Apply To All. Use Effect Options and Duration to keep it subtle.',
  },
  {
    id: 'animations', group: 'Motion', title: 'Animate text with purpose', time: '8 min',
    summary: 'Reveal points one at a time, and only where it helps.',
    why: `<p>An <b>animation</b> moves things <b>within</b> a slide. Use it to control the pace of your story: reveal bullet points <b>one by one</b> so the audience listens to you rather than reading ahead.</p>
      <p>Choose an <b>effect</b> (Appear, Fade, Fly In) for the text, then use <b>Effect Options, By Paragraph</b> to bring each line in on its own click. Without that option all the text arrives together.</p>
      <p>Restraint matters: animate only the slides where the order of ideas matters, and keep the effect subtle. Animating everything is distracting.</p>`,
    quiz: { q: 'You want each bullet point to appear on its own click. What do you set?', opts: ['An effect, with By Paragraph turned on', 'A transition on the slide', 'A different layout'], a: 0 },
    guided: { task: 'On slide 2, make the bullet points appear <b>one at a time</b> using the <b>Fade</b> effect. Do not animate other slides.', steps: ['Click slide 2.', 'Open the Animations tab and click Fade.', 'Click One by one.'], par: 2, setup: { slides: [mk('Welcome', 'title', 'Team update'), mk('Benefits', 'content', 'Saves time\nReduces errors\nEasier to share'), mk('Thank you', 'content', 'Questions?')] }, check: s => { const a = s.slides[1].anim; return !!a && a.effect === 'Fade' && a.byParagraph && !s.slides[0].anim && !s.slides[2].anim; }, warn: manyAnim },
    unguided: { task: 'On slide 3, make the text <b>Fly In</b> all at once. Do not animate the other slides.', hint: 'Select slide 3, choose Fly In, and leave One by one off.', par: 1, setup: { slides: [mk('Intro', 'title'), mk('Plan', 'content', 'Step one\nStep two'), mk('Budget', 'content', 'Hardware\nSoftware\nTraining')] }, check: s => { const a = s.slides[2].anim; return !!a && a.effect === 'Fly In' && !a.byParagraph && !s.slides[0].anim && !s.slides[1].anim; }, warn: manyAnim },
    real: 'In PowerPoint, select the text box, open Animations, pick an effect, then Effect Options > By Paragraph. Preview it with Slide Show and the animation pane.',
  },
  {
    id: 'notes-show', group: 'Present and organize', title: 'Speaker notes and the slide show', time: '6 min',
    summary: 'Notes only you see, and starting the show from the right slide.',
    why: `<p><b>Speaker notes</b> sit below the slide. Only you see them while presenting, so put reminders and details there instead of crowding the slide with text.</p>
      <p>Start the show with <b>From Beginning</b> (<kbd>F5</kbd>) to present the whole deck, or <b>From Current Slide</b> (<kbd>Shift</kbd>+<kbd>F5</kbd>) to rehearse from the slide you are working on. Press <kbd>Esc</kbd> to leave the show.</p>
      <p>Rehearsing from the current slide saves you from clicking through the slides you already know.</p>`,
    quiz: { q: 'You want to rehearse starting at slide 5. What do you use?', opts: ['From Current Slide', 'From Beginning', 'Print the slides'], a: 0 },
    guided: { task: 'Add the speaker notes <b>Mention the 8% growth</b> to <b>slide 2</b>, then start the show <b>from the current slide</b>.', steps: ['Click slide 2.', 'Type the text in the Notes box.', 'Open the Slide Show tab and click From Current Slide.'], par: 2, setup: { slides: [mk('Welcome', 'title'), mk('Results', 'content', 'Revenue up 8%'), mk('Thanks', 'content')] }, check: s => (s.slides[1].notes || '').toLowerCase().includes('growth') && !!s.lastShow && s.lastShow.from === 1 },
    unguided: { task: 'Add the notes <b>Thank the team</b> to <b>slide 3</b>, then start the show <b>from the beginning</b>.', hint: 'Notes box for slide 3, then Slide Show > From Beginning.', par: 2, setup: { slides: [mk('Welcome', 'title'), mk('Results', 'content', 'Revenue up 8%'), mk('Thanks', 'content')] }, check: s => (s.slides[2].notes || '').toLowerCase().includes('thank the team') && !!s.lastShow && s.lastShow.from === 0 },
    real: 'In PowerPoint, press F5 to present from the start and Shift+F5 from the current slide. Try Presenter View to see your notes while the audience sees the slides.',
  },
  {
    id: 'sections', group: 'Present and organize', title: 'Organize a long deck with sections', time: '6 min',
    summary: 'Chapters for your slides.',
    why: `<p><b>Sections</b> group slides into named parts, like chapters. In a long deck they make it easy to find your place, collapse the parts you are not working on, and move a whole group of slides at once.</p>
      <p>A section starts at the slide you select and runs until the next section. Select the first slide of each part, give the section a clear name, and add it.</p>
      <p>Sections do not change what the audience sees. They are a tool for you and your team.</p>`,
    quiz: { q: 'What are sections for?', opts: ['Grouping slides into named parts so a long deck is easy to manage', 'Changing how slides look when presented', 'Adding speaker notes'], a: 0 },
    guided: { task: 'Add a section named <b>Intro</b> starting at slide 1 and a section named <b>Results</b> starting at slide 4.', steps: ['With slide 1 selected, type Intro in the section box and click Add Section.', 'Click slide 4.', 'Type Results and click Add Section.'], par: 4, setup: { slides: [mk('Welcome', 'title'), mk('Agenda'), mk('Q1 results'), mk('Q2 results'), mk('Q3 results'), mk('Summary')] }, check: s => s.slides[0].section === 'Intro' && s.slides[3].section === 'Results' && s.slides.filter(x => x.section).length === 2 },
    unguided: { task: 'Add a section named <b>Plan</b> at slide 1 and a section named <b>Delivery</b> at slide 3.', hint: 'Select the first slide of each part, then name the section and add it.', par: 4, setup: { slides: [mk('Welcome', 'title'), mk('Goals'), mk('Timeline'), mk('Budget'), mk('Risks')] }, check: s => s.slides[0].section === 'Plan' && s.slides[2].section === 'Delivery' && s.slides.filter(x => x.section).length === 2 },
    real: 'In PowerPoint, right-click between slides in the thumbnail pane and choose Add Section, or use Home > Section. Right-click a section name to collapse or rename it.',
  },
];
if (typeof module !== 'undefined') module.exports = PPT_LESSONS;
else (window.CATALOG = window.CATALOG || {}).powerpoint = { name: 'PowerPoint', lessons: PPT_LESSONS };
})();
