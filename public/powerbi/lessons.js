(function () {
// check(s): s.visuals, s.slices, s.measures, s.pageFilter {field,value}, s.barData(id), s.cardValue(id), s.tableData(id), s.status(value,target)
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
  {
    id: 'page-filter', group: 'Filtering and reading reports', title: 'Filter a whole page', time: '7 min',
    summary: 'One filter that applies to every visual on the page at once.',
    why: `<p>A <b>page filter</b> limits every visual on a page at once. Use it when the whole page should show one slice of the data, such as a single region, rather than adding a slicer to each chart.</p>
      <p>A page filter is set by the report author, not the reader, so readers cannot change it on the page. Use a slicer when readers should choose the slice themselves.</p>
      <p>Check the filter is what you think it is before you share the report. A page showing one region, presented as "all regions", misleads everyone who reads it.</p>`,
    quiz: { q: 'You want every chart on the North page to show only North data, with no choice for the reader. What do you use?', opts: ['A page filter on Region = North', 'A slicer on Region', 'Hide the other regions by editing the chart'], a: 0 },
    guided: { task: 'Filter the whole page to <b>North</b> only, so the bar chart shows North\'s total Amount.', steps: ['Choose Region as the page filter field.', 'Choose North as the value.'], par: 2, setup: { visuals: [{ type: 'bar', field: 'Region', value: 'Amount', agg: 'sum' }] }, check: s => !!s.pageFilter && s.pageFilter.field === 'Region' && s.pageFilter.value === 'North' && JSON.stringify(s.barData(1)) === JSON.stringify([['North', 550]]) },
    unguided: { task: 'Set a page filter so the page shows only <b>Pens</b> sales (Product = Pens). The bar chart should then show the Pens total for each Region.', hint: 'The page filter field is Product, with the value Pens.', par: 2, setup: { visuals: [{ type: 'bar', field: 'Region', value: 'Amount', agg: 'sum' }] }, check: s => !!s.pageFilter && s.pageFilter.field === 'Product' && s.pageFilter.value === 'Pens' && s.barData(1).length > 0 },
    real: 'In Power BI Desktop, drag a field into the Filters on this page pane and choose the value. The filter applies to every visual on that page.',
  },
  {
    id: 'table-totals', group: 'Filtering and reading reports', title: 'Read exact numbers in a table', time: '6 min',
    summary: 'A table shows every value and its total, for the numbers a chart only hints at.',
    why: `<p>A chart shows shape, but a <b>table</b> shows exact values. When a reader needs the precise number for each group, or a total to check against another report, use a table.</p>
      <p>A good table has a <b>total row</b>, so the reader can check the parts add up to the whole. Keep the columns to what the reader needs; a table with twelve columns is hard to read.</p>
      <p>Round only when you present, not in the data. Rounding before you total can make the total differ from the parts, which readers notice.</p>`,
    quiz: { q: 'A reader needs the exact sales for each region and a check that they add up. What should you use?', opts: ['A table with a total row', 'A pie chart', 'A card showing one number'], a: 0 },
    guided: { task: 'Add a table of total <b>Amount</b> by <b>Region</b>. The table should end with a total row.', steps: ['Add a table visual.', 'Set its Group by to Region and its Values to Amount.'], par: 3, setup: { visuals: [] }, check: s => { const t = s.visuals.find(v => v.type === 'table'); return !!t && t.field === 'Region' && t.value === 'Amount' && s.tableData(t.id).slice(-1)[0][0] === 'Total'; } },
    unguided: { task: 'Add a table of total <b>Units</b> by <b>Product</b>, and confirm the Total row equals the sum of the product rows.', hint: 'Group by Product and sum Units. The total row must equal the other rows added together.', par: 3, setup: { visuals: [] }, check: s => { const t = s.visuals.find(v => v.type === 'table' && v.field === 'Product' && v.value === 'Units'); if (!t) return false; const rows = s.tableData(t.id); const total = rows[rows.length - 1][1]; const parts = rows.slice(0, -1).reduce((a, r) => a + r[1], 0); return total === parts && rows.length === 3; } },
    real: 'In Power BI Desktop, choose the Table visual, drag fields into Columns, and turn on Totals in the Format pane so a total row appears.',
  },
  {
    id: 'status-colour', group: 'Filtering and reading reports', title: 'Show whether you are on target', time: '6 min',
    summary: 'Colour a value by whether it has reached its target.',
    why: `<p>A number on its own does not say whether it is good. Set a <b>target</b>, then show whether the value is <b>on track</b> (at or above the target) or <b>below</b>. A reader can see the answer at a glance.</p>
      <p>Pick a target people agree on before you colour anything. A target chosen after the results are in is only a justification for them.</p>
      <p>A blank value is not a zero. If the figure is missing, show it as unknown, not red, so a gap in the data is not mistaken for a failure.</p>`,
    quiz: { q: 'Sales are 92 against a target of 100. What should the status show?', opts: ['Below target', 'On track', 'Unknown'], a: 0 },
    guided: { task: 'The North total is <b>550</b> against a target of <b>500</b>. Record its status on the report under the key north.', steps: ['Add a card for the total, choose its value and aggregation, then select it.', 'Type the key north and the target 500, then Record status.'], par: 4, setup: { visuals: [], north: 550, target: 500 }, check: s => !!s.statuses && s.statuses.north === 'on track' },
    unguided: { task: 'Check two regions against a target of <b>200</b>: South is <b>400</b> and West is <b>70</b>. Record each status, and make sure a missing value shows as unknown, not below.', hint: 'South is at or above 200. West is below. A blank value is unknown. Record each one with its own key.', par: 3, setup: { visuals: [], south: 400, west: 70, target: 200 }, check: s => !!s.statuses && s.statuses.south === 'on track' && s.statuses.west === 'below' && s.statuses.blank === 'unknown' },
    real: 'In Power BI Desktop, use conditional formatting on a table or a card, with rules such as "greater than or equal to" your target, to colour values automatically.',
  },
];
if (typeof module !== 'undefined') module.exports = POWERBI_LESSONS; else (window.CATALOG = window.CATALOG || {}).powerbi = { name: 'Power BI', lessons: POWERBI_LESSONS };
})();
