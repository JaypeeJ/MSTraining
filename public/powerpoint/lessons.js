(function () {
// check(s): s.slides = [{layout,title,body,titleColor?}], s.master.titleColor, s.titles(), s.mastering
const mk = (t, l = 'content', b = '') => ({ layout: l, title: t, body: b });
const PPT_LESSONS = [
  {
    id: 'new-slide', title: 'New slides and placeholders', time: '6 min',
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
    id: 'reorder', title: 'Reorder slides', time: '5 min',
    summary: 'Work in the thumbnail pane to shape the story.',
    why: `<p>Slide order is your story. Do not rebuild slides to change the order. Move them.</p>
      <p>The <b>thumbnail pane</b> on the left is the fastest place: <b>drag</b> a slide to its new position, or select it and press <kbd>Ctrl</kbd>+<kbd>Up</kbd> or <kbd>Ctrl</kbd>+<kbd>Down</kbd>. <b>Slide Sorter</b> view shows more slides at once for big moves.</p>`,
    quiz: { q: 'Where is the quickest place to reorder slides?', opts: ['The thumbnail pane or Slide Sorter, by dragging', 'Retype the content in the right order', 'Delete them and rebuild'], a: 0 },
    guided: { task: 'Move the <b>Agenda</b> slide so it is slide 2.', steps: ['Click the Agenda thumbnail (slide 3).', 'Drag it above Results, or press Ctrl+Up.'], par: 1, setup: { slides: [mk('Annual Review', 'title'), mk('Results'), mk('Agenda')] }, check: s => s.titles().join('|') === 'Annual Review|Agenda|Results' },
    unguided: { task: 'Put the slides in this order: <b>Launch Plan, Goals, Timeline, Risks</b>.', hint: 'Two moves are enough. Use drag or Ctrl+Up/Down in the thumbnail pane.', par: 2, setup: { slides: [mk('Launch Plan', 'title'), mk('Risks'), mk('Timeline'), mk('Goals')] }, check: s => s.titles().join('|') === 'Launch Plan|Goals|Timeline|Risks' },
    real: 'In PowerPoint, click a thumbnail and press Ctrl+Up or Ctrl+Down. Switch to View > Slide Sorter to see the whole deck.',
  },
  {
    id: 'duplicate-delete', title: 'Duplicate and delete slides', time: '5 min',
    summary: 'Reuse styled slides instead of rebuilding them.',
    why: `<p>When you need a slide like one you already made, <b>duplicate</b> it. The layout, formatting and structure come with it, and you only change the words.</p>
      <p>In the thumbnail pane: <kbd>Ctrl</kbd>+<kbd>D</kbd> duplicates the selected slide and <kbd>Delete</kbd> removes it. Check what is selected first, because the action applies to the selected slide.</p>`,
    quiz: { q: 'You need a new slide just like one you already styled. What is fastest?', opts: ['Duplicate it, then edit the words', 'Add a blank slide and rebuild the formatting', 'Copy the text to Notepad'], a: 0 },
    guided: { task: 'Duplicate the <b>Product</b> slide, then delete the <b>Draft</b> slide.', steps: ['Click the Product thumbnail, then press Ctrl+D.', 'Click the Draft thumbnail.', 'Press Delete.'], par: 2, setup: { slides: [mk('Overview', 'title'), mk('Product', 'content', 'Features'), mk('Draft', 'content', 'Remove me')] }, check: s => s.titles().join('|') === 'Overview|Product|Product' && s.slides[2].body === 'Features' },
    unguided: { task: 'Duplicate the <b>Contact</b> slide and delete <b>Old pricing</b>.', hint: 'Select a thumbnail first, then Ctrl+D or Delete.', par: 2, setup: { slides: [mk('Intro', 'title'), mk('Pricing'), mk('Old pricing'), mk('Contact', 'content', 'Email us')] }, check: s => s.titles().join('|') === 'Intro|Pricing|Contact|Contact' },
    real: 'In PowerPoint, select a thumbnail and press Ctrl+D. For several slides, hold Ctrl and click each one first.',
  },
  {
    id: 'master', title: 'Slide Master: change it once', time: '10 min',
    summary: 'The one place that controls every slide, and why one-off changes cause chaos.',
    why: `<p>The <b>Slide Master</b> is the template behind every slide. Slides <b>inherit</b> their title style, fonts and colors from it.</p>
      <p>If you recolor titles slide by slide, each slide gets its own <b>override</b>. The deck now looks right today, but a later change to the master will skip those slides, and they drift out of step.</p>
      <p>The logic: change a thing where it is <b>defined</b>, not where you see it. Open <b>View > Slide Master</b>, change the style once, then <b>Close Master View</b>.</p>`,
    quiz: { q: 'You want every title in the deck to be green. Where do you change it?', opts: ['Once, in the Slide Master', 'On each slide, one by one', 'Only on the Title Slide'], a: 0 },
    guided: { task: 'Make <b>every title green</b> by editing the Slide Master.', steps: ['Click the View tab, then Slide Master.', 'Under Master title color, click green.', 'Click Close Master View.'], par: 3, setup: { slides: [mk('Goals'), mk('Plan'), mk('Budget')] }, check: s => s.master.titleColor === 'green' && !s.mastering && s.slides.every(x => !x.titleColor), warn: s => (s.slides.some(x => x.titleColor) ? 'You colored a slide directly. That is a one-off override. Undo it by using the Slide Master instead, so every slide follows.' : '') },
    unguided: { task: 'Make <b>every title blue</b>.', hint: 'Change the style where it is defined: View > Slide Master.', par: 3, setup: { slides: [mk('Vision'), mk('Market'), mk('Team'), mk('Ask')] }, check: s => s.master.titleColor === 'blue' && !s.mastering && s.slides.every(x => !x.titleColor), warn: s => (s.slides.some(x => x.titleColor) ? 'That is a one-off override on a single slide. Use the Slide Master so all slides follow.' : '') },
    real: 'In PowerPoint, open View > Slide Master, change the title font on the top master slide, close it, and watch every slide update.',
  },
];
if (typeof module !== 'undefined') module.exports = PPT_LESSONS;
else (window.CATALOG = window.CATALOG || {}).powerpoint = { name: 'PowerPoint', lessons: PPT_LESSONS };
})();
