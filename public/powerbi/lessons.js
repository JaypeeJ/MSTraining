(function () {
// check(s): s.visuals [{id,type,field,value,agg,measure}], s.slices {visualId:[values]}, s.measures {name:{formula,fn,col}}, s.barData(id), s.cardValue(id)
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const PENS = [['East', 190], ['North', 420], ['South', 310], ['West', 70]];
const POWERBI_LESSONS = [
  {
    id: 'bar', title: 'Build a bar chart from fields', time: '6 min',
    summary: 'Axis says how to group, Values says what to calculate.',
    why: `<p>A report visual is built from your data's <b>fields</b>, not from typed numbers. For a bar chart you choose two things: the <b>Axis</b> (how to group the bars, such as Region) and the <b>Values</b> (what to measure, such as Amount).</p>
      <p>Then choose the <b>aggregation</b>: <b>Sum</b> adds the values in each group, <b>Count</b> counts rows, and <b>Average</b> takes the mean. The same data gives very different answers depending on this choice, so check it matches the question.</p>
      <p>Because the chart is linked to the data, refreshing the data updates the chart.</p>`,
    quiz: { q: 'You want total sales for each region. What goes on the Axis?', opts: ['Region', 'Amount', 'Units'], a: 0 },
    guided: { task: 'Add a <b>bar chart</b> showing the <b>total Amount</b> for each <b>Region</b>.', steps: ['Click Bar chart in the Visualizations pane.', 'Set the Axis to Region.', 'Set Values to Amount (the aggregation is Sum).'], par: 3, setup: { visuals: [] }, check: s => s.visuals.some(v => v.type === 'bar' && v.field === 'Region' && v.value === 'Amount' && v.agg === 'sum') },
    unguided: { task: 'Add a <b>bar chart</b> showing the <b>average Units</b> for each <b>Product</b>.', hint: 'Axis is Product, Values is Units, and change the aggregation to Average.', par: 4, setup: { visuals: [] }, check: s => s.visuals.some(v => v.type === 'bar' && v.field === 'Product' && v.value === 'Units' && v.agg === 'average') },
    real: 'In Power BI Desktop, click a bar chart, then drag fields into the Y-axis and X-axis wells. Click the dropdown on a value field to change Sum to Average or Count.',
  },
  {
    id: 'slicer', title: 'Filter a report with a slicer', time: '6 min',
    summary: 'One click that filters every other visual.',
    why: `<p>A <b>slicer</b> is a visual that filters the <b>other visuals</b> on the page. Click a value in it and every chart and card recalculates for just that value.</p>
      <p>This is <b>cross-filtering</b>: the numbers in the cards change, but the data is unchanged. Clear the slicer and everything returns to the full picture.</p>
      <p>Choose the slicer's field deliberately. A slicer on Product lets the reader ask "what about Pens only?" without you building a separate report.</p>`,
    quiz: { q: 'You pick "Pens" in a Product slicer. What happens to the bar chart on the page?', opts: ['It recalculates for Pens only', 'It is deleted', 'Nothing, a slicer is only decoration'], a: 0 },
    guided: { task: 'Add a <b>Product slicer</b> and select <b>Pens</b>, so the bar chart shows only Pens sales.', steps: ['Click Slicer in the Visualizations pane.', 'Set its Field to Product.', 'Click Pens in the slicer.'], par: 3, setup: { visuals: [{ type: 'bar', field: 'Region', value: 'Amount', agg: 'sum' }] }, check: s => { const sl = s.visuals.find(v => v.type === 'slicer' && v.field === 'Product'); return !!sl && eq(s.slices[sl.id] || [], ['Pens']) && eq(s.barData(1), PENS); } },
    unguided: { task: 'Add a <b>Region slicer</b> and select <b>North</b>, so the card shows North\'s total Units.', hint: 'The card is already there. Add the slicer, set its field, click North.', par: 3, setup: { visuals: [{ type: 'card', value: 'Units', agg: 'sum' }] }, check: s => { const sl = s.visuals.find(v => v.type === 'slicer' && v.field === 'Region'); return !!sl && eq(s.slices[sl.id] || [], ['North']) && s.cardValue(1) === 41; } },
    real: 'In Power BI Desktop, add a Slicer visual, drag a field into it, and Ctrl+click to pick several values. Use Edit interactions to control which visuals it filters.',
  },
  {
    id: 'measure', title: 'Create a measure', time: '8 min',
    summary: 'A reusable calculation that always respects the filters.',
    why: `<p>A <b>measure</b> is a named calculation written in <b>DAX</b>, such as <code>Total Units = SUM(Sales[Units])</code>. You define it once and use it in any visual.</p>
      <p>Measures are calculated <b>when the report is viewed</b>, so they respond to slicers and filters automatically. A number typed into a cell would not.</p>
      <p>Common starters: <code>SUM(Sales[Col])</code> adds a column, <code>AVERAGE(Sales[Col])</code> averages it, and <code>COUNTROWS(Sales)</code> counts rows. Give measures clear names, since people will see them in the field list.</p>`,
    quiz: { q: 'Why use a measure instead of typing a total into a card?', opts: ['A measure recalculates when filters change', 'Typed numbers cannot be shown', 'Measures are faster to type'], a: 0 },
    guided: { task: 'Create a measure <b>Total Units</b> = <b>SUM(Sales[Units])</b> and show it in a <b>card</b>.', steps: ['Click New measure and enter the name and formula, then Save.', 'Click Card in the Visualizations pane.', 'Choose Total Units under "Or a measure".'], par: 4, setup: { visuals: [] }, check: s => { const m = s.measures['Total Units']; const c = s.visuals.find(v => v.type === 'card' && v.measure === 'Total Units'); return !!m && m.fn === 'sum' && m.col === 'Units' && !!c && s.cardValue(c.id) === 107; } },
    unguided: { task: 'Create a measure <b>Average Order</b> = <b>AVERAGE(Sales[Amount])</b> and show it in a <b>card</b>.', hint: 'New measure, then a card, then pick the measure in the card settings.', par: 4, setup: { visuals: [] }, check: s => { const m = s.measures['Average Order']; const c = s.visuals.find(v => v.type === 'card' && v.measure === 'Average Order'); return !!m && m.fn === 'average' && m.col === 'Amount' && !!c && s.cardValue(c.id) === 116.6666667; } },
    real: 'In Power BI Desktop, use Home > New measure and type the formula in the formula bar. Try it with slicers to see the value change.',
  },
];
if (typeof module !== 'undefined') module.exports = POWERBI_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerbi = { name: 'Power BI', lessons: POWERBI_LESSONS };
})();
