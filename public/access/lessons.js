(function () {
// check(s): s.tables {name:{fields:[{name,type,pk}],rows}}, s.rels [{parent,child,enforce}], s.queries, s.last {q,rows}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fld = (name, type, pk) => ({ name, type, pk: !!pk });
const hasT = (s, n, spec) => { const t = s.tables[n]; return !!t && t.fields.length === spec.length && spec.every(([f, ty, pk]) => t.fields.some(x => x.name === f && x.type === ty && !!x.pk === !!pk)); };
const noPk = s => Object.values(s.tables).some(t => !t.fields.some(f => f.pk)) ? 'Every table needs a primary key: a field whose value is unique for each record.' : '';
const unenforced = s => s.rels.some(r => !r.enforce) ? 'Tick Enforce Referential Integrity, so an order cannot point to a customer that does not exist.' : '';
const CUST = { Customers: { fields: [fld('CustomerID', 'AutoNumber', 1), fld('Name', 'Short Text'), fld('City', 'Short Text')], rows: [{ CustomerID: 1, Name: 'Cy', City: 'London' }, { CustomerID: 2, Name: 'Ben', City: 'Paris' }, { CustomerID: 3, Name: 'Eve', City: 'London' }, { CustomerID: 4, Name: 'Di', City: 'Rome' }, { CustomerID: 5, Name: 'Ana', City: 'London' }, { CustomerID: 6, Name: 'Fay', City: 'Paris' }] } };
const ORD = { Orders: { fields: [fld('OrderID', 'AutoNumber', 1), fld('Customer', 'Short Text'), fld('Total', 'Number')], rows: [{ OrderID: 1, Customer: 'Ana', Total: 80 }, { OrderID: 2, Customer: 'Ben', Total: 250 }, { OrderID: 3, Customer: 'Cy', Total: 120 }, { OrderID: 4, Customer: 'Di', Total: 60 }, { OrderID: 5, Customer: 'Eve', Total: 300 }, { OrderID: 6, Customer: 'Fay', Total: 95 }] } };
const ACCESS_LESSONS = [
  {
    id: 'tables', title: 'Design a table with a primary key', time: '8 min',
    summary: 'One table per subject, the right data types, and a unique key.',
    why: `<p>A database stores each kind of thing in its <b>own table</b>: customers in one, orders in another. Each row is a <b>record</b> and each column is a <b>field</b>.</p>
      <p>Every table needs a <b>primary key</b>: a field whose value is <b>unique for each record</b>, such as CustomerID. Names are not unique, so two "Ana" records would be ambiguous. <b>AutoNumber</b> creates unique numbers for you.</p>
      <p>Choose the <b>data type</b> deliberately. Numbers sort and add up, dates sort in time order, and Yes/No holds true or false. Text in a number field, or numbers stored as text, breaks sorting and maths later.</p>`,
    quiz: { q: 'Why is Name a poor primary key for a Customers table?', opts: ['Two customers can share a name, so it is not unique', 'Text fields cannot be keys', 'Names change length'], a: 0 },
    guided: { task: 'Create a table <b>Customers</b> with: <b>CustomerID</b> (AutoNumber, primary key), <b>Name</b> (Short Text), <b>Email</b> (Short Text), <b>Joined</b> (Date/Time).', steps: ['Click Table Design on the Create tab.', 'Type the table name and the four fields, choosing each type.', 'Tick Primary key on CustomerID, then click Save.'], par: 2, setup: { tables: {} }, check: s => hasT(s, 'Customers', [['CustomerID', 'AutoNumber', true], ['Name', 'Short Text', false], ['Email', 'Short Text', false], ['Joined', 'Date/Time', false]]), warn: noPk },
    unguided: { task: 'Create a table <b>Products</b> with <b>ProductID</b> (AutoNumber, key), <b>ProductName</b> (Short Text), <b>Price</b> (Number) and <b>InStock</b> (Yes/No).', hint: 'Pick Number for Price and Yes/No for InStock. Mark ProductID as the key.', par: 2, setup: { tables: {} }, check: s => hasT(s, 'Products', [['ProductID', 'AutoNumber', true], ['ProductName', 'Short Text', false], ['Price', 'Number', false], ['InStock', 'Yes/No', false]]), warn: noPk },
    real: 'In Access, open Create > Table Design, set a field as the key with the key icon, and try typing text into a Number field to see it refuse.',
  },
  {
    id: 'relationships', title: 'Relate tables', time: '8 min',
    summary: 'Connect tables with a key, not by repeating data.',
    why: `<p>If every order stores the customer's name and address, the same details are repeated and can disagree. Instead, the order stores only the customer's <b>ID</b>, and a <b>relationship</b> links it to the Customers table.</p>
      <p>The "one" side is the <b>primary key</b> (Customers.CustomerID). The "many" side holds a <b>foreign key</b> (Orders.CustomerID). One customer can have many orders.</p>
      <p>Tick <b>Enforce Referential Integrity</b> so Access refuses an order for a customer who does not exist. The relationship is how a query can later bring customer and order data together.</p>`,
    quiz: { q: 'What does a foreign key such as Orders.CustomerID do?', opts: ['Points each order to one customer record', 'Makes each order number unique', 'Stores the customer\'s full address'], a: 0 },
    guided: { task: 'Relate <b>Customers.CustomerID</b> (one) to <b>Orders.CustomerID</b> (many) and <b>enforce referential integrity</b>.', steps: ['Click Relationships on Database Tools.', 'Choose Customers.CustomerID as the "one" side and Orders.CustomerID as the "many" side.', 'Tick Enforce Referential Integrity and click Create.'], par: 2, setup: { tables: { Customers: { fields: [fld('CustomerID', 'AutoNumber', 1), fld('Name', 'Short Text')], rows: [] }, Orders: { fields: [fld('OrderID', 'AutoNumber', 1), fld('CustomerID', 'Number'), fld('Total', 'Number')], rows: [] } } }, check: s => s.rels.some(r => r.parent === 'Customers.CustomerID' && r.child === 'Orders.CustomerID' && r.enforce), warn: unenforced },
    unguided: { task: 'Relate <b>Authors.AuthorID</b> to <b>Books.AuthorID</b>, with referential integrity enforced.', hint: 'The key table is the "one" side.', par: 2, setup: { tables: { Authors: { fields: [fld('AuthorID', 'AutoNumber', 1), fld('Name', 'Short Text')], rows: [] }, Books: { fields: [fld('BookID', 'AutoNumber', 1), fld('Title', 'Short Text'), fld('AuthorID', 'Number')], rows: [] } } }, check: s => s.rels.some(r => r.parent === 'Authors.AuthorID' && r.child === 'Books.AuthorID' && r.enforce), warn: unenforced },
    real: 'In Access, open Database Tools > Relationships, drag one key field onto the other, and tick Enforce Referential Integrity.',
  },
  {
    id: 'query', title: 'Ask questions with a query', time: '8 min',
    summary: 'Pick fields, set criteria, sort, and run.',
    why: `<p>A <b>query</b> asks a question of your tables and returns a list of results. It does not change the data. You decide three things: which <b>fields</b> to show, which <b>records</b> to keep (the <b>criteria</b>), and the <b>sort order</b>.</p>
      <p>Criteria sit under the field they test. Text matches like <code>London</code>, and numbers can use comparisons like <code>&gt;100</code>. Criteria on several fields must <b>all</b> be true.</p>
      <p>Save the query to run it again later. The results always reflect the current data.</p>`,
    quiz: { q: 'What does a query that returns London customers do to the Customers table?', opts: ['Nothing, it only reads and shows data', 'Deletes the non-London customers', 'Moves London customers to a new table'], a: 0 },
    guided: { task: 'Show the <b>Name</b> and <b>City</b> of customers in <b>London</b>, sorted by <b>Name</b> A to Z. Run it.', steps: ['Click Query Design and choose Customers.', 'Tick Name and City, and type London under City criteria.', 'Sort by Name ascending and click Run.'], par: 2, setup: { tables: CUST }, check: s => !!s.last && s.last.q.table === 'Customers' && eq([...s.last.q.fields].sort(), ['City', 'Name']) && /^london$/i.test((s.last.q.crit || {}).City || '') && !!s.last.q.sort && s.last.q.sort.field === 'Name' && s.last.q.sort.dir === 'asc' && eq(s.last.rows.map(r => r[s.last.q.fields.indexOf('Name')]), ['Ana', 'Cy', 'Eve']) },
    unguided: { task: 'Show the <b>OrderID</b> and <b>Total</b> of orders <b>over 100</b>, <b>biggest Total first</b>. Run it.', hint: 'The criteria for Total is >100, and sort Total descending.', par: 2, setup: { tables: ORD }, check: s => !!s.last && s.last.q.table === 'Orders' && eq([...s.last.q.fields].sort(), ['OrderID', 'Total']) && (s.last.q.crit || {}).Total === '>100' && !!s.last.q.sort && s.last.q.sort.field === 'Total' && s.last.q.sort.dir === 'desc' && eq(s.last.rows.map(r => r[s.last.q.fields.indexOf('Total')]), [300, 250, 120]) },
    real: 'In Access, open Create > Query Design, add a table, double-click fields into the grid, and fill the Criteria row. Switch to SQL View to see the same query as SQL.',
  },
];
if (typeof module !== 'undefined') module.exports = ACCESS_LESSONS; else (window.CATALOG = window.CATALOG || {}).access = { name: 'Access', lessons: ACCESS_LESSONS };
})();
