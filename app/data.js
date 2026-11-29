// Kakeibo — seed data. The Tanaka household's books: November 2026 (current month,
// fully itemised) and October 2026 (kept for month-over-month comparison), plus the
// six-month totals the dashboard chart draws. All figures are yen.

export const CATEGORIES = [
  { id: 'housing',   name: 'Housing',    icon: '⌂', color: '#b5542d' },
  { id: 'utilities', name: 'Utilities',  icon: '💡', color: '#d9a441' },
  { id: 'groceries', name: 'Groceries',  icon: '🛒', color: '#5d8a4a' },
  { id: 'dining',    name: 'Dining out', icon: '🍜', color: '#c94f6d' },
  { id: 'transport', name: 'Transport',  icon: '🚃', color: '#4a6d8c' },
  { id: 'health',    name: 'Health',     icon: '💊', color: '#7a5ea8' },
  { id: 'education', name: 'Education',  icon: '📚', color: '#3f7d74' },
  { id: 'leisure',   name: 'Leisure',    icon: '🎬', color: '#a85751' },
  { id: 'shopping',  name: 'Shopping',   icon: '🛍', color: '#8c6d3f' },
  { id: 'other',     name: 'Other',      icon: '✦', color: '#6b6b6b' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary',       icon: '💴', color: '#3f7d4e' },
  { id: 'side',   name: 'Side income',  icon: '✎', color: '#4a7d8c' },
  { id: 'other-in', name: 'Other income', icon: '✦', color: '#6b6b6b' },
];

// Monthly category budgets for the household (yen).
export const SEED_BUDGETS = {
  housing: 98000, utilities: 24000, groceries: 62000, dining: 30000,
  transport: 18000, health: 15000, education: 22000, leisure: 25000,
  shopping: 30000, other: 10000,
};

// t: 'in' income, 'out' expense. m: 'YYYY-MM'. d: day of month.
export const SEED_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 'n01', m: '2026-11', d: 1,  t: 'out', cat: 'housing',   note: 'Rent — 2LDK in Funabashi', amount: 98000 },
  { id: 'n02', m: '2026-11', d: 2,  t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 8240 },
  { id: 'n03', m: '2026-11', d: 3,  t: 'out', cat: 'leisure',   note: 'Cinema tickets ×2', amount: 3800 },
  { id: 'n04', m: '2026-11', d: 4,  t: 'out', cat: 'transport', note: 'Suica top-up — Keisei line', amount: 5000 },
  { id: 'n05', m: '2026-11', d: 5,  t: 'out', cat: 'utilities', note: 'Electricity — TEPCO (Oct use)', amount: 9310 },
  { id: 'n06', m: '2026-11', d: 6,  t: 'out', cat: 'dining',    note: 'Ramen with colleagues', amount: 2400 },
  { id: 'n07', m: '2026-11', d: 7,  t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 9860 },
  { id: 'n08', m: '2026-11', d: 8,  t: 'out', cat: 'health',    note: 'Pharmacy — cold medicine, vitamins', amount: 3210 },
  { id: 'n09', m: '2026-11', d: 9,  t: 'out', cat: 'education', note: 'English conversation school — Yui', amount: 12000 },
  { id: 'n10', m: '2026-11', d: 10, t: 'out', cat: 'utilities', note: 'Water & sewerage (2 months)', amount: 5840 },
  { id: 'n11', m: '2026-11', d: 11, t: 'out', cat: 'shopping',  note: 'Winter coats for the kids', amount: 17800 },
  { id: 'n12', m: '2026-11', d: 12, t: 'out', cat: 'dining',    note: 'Family sushi — Sunday lunch', amount: 8650 },
  { id: 'n13', m: '2026-11', d: 13, t: 'out', cat: 'transport', note: 'Petrol — 32 litres', amount: 5560 },
  { id: 'n14', m: '2026-11', d: 14, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 9120 },
  { id: 'n15', m: '2026-11', d: 15, t: 'out', cat: 'utilities', note: 'Gas — Tokyo Gas (Oct use)', amount: 4980 },
  { id: 'n16', m: '2026-11', d: 16, t: 'out', cat: 'leisure',   note: 'Day trip — Nikko (train snacks, gifts)', amount: 9400 },
  { id: 'n17', m: '2026-11', d: 17, t: 'out', cat: 'health',    note: 'Dental check-up — copay', amount: 2980 },
  { id: 'n18', m: '2026-11', d: 18, t: 'out', cat: 'education', note: 'Reference books — maths drill', amount: 2640 },
  { id: 'n19', m: '2026-11', d: 19, t: 'out', cat: 'shopping',  note: 'Household goods — Muji', amount: 6480 },
  { id: 'n20', m: '2026-11', d: 20, t: 'out', cat: 'utilities', note: 'Mobile phones ×2 — au', amount: 7260 },
  { id: 'n21', m: '2026-11', d: 21, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 10480 },
  { id: 'n22', m: '2026-11', d: 22, t: 'out', cat: 'dining',    note: 'Izakaya — anniversary dinner', amount: 12800 },
  { id: 'n23', m: '2026-11', d: 23, t: 'out', cat: 'transport', note: 'Suica top-up — JR', amount: 5000 },
  { id: 'n24', m: '2026-11', d: 24, t: 'out', cat: 'leisure',   note: 'Streaming & music subscriptions', amount: 2980 },
  { id: 'n25', m: '2026-11', d: 25, t: 'in',  cat: 'salary',    note: 'Salary — Kenji (Nov)', amount: 412000 },
  { id: 'n26', m: '2026-11', d: 25, t: 'in',  cat: 'salary',    note: 'Salary — Aya, part-time (Nov)', amount: 98600 },
  { id: 'n27', m: '2026-11', d: 26, t: 'in',  cat: 'side',      note: 'Freelance proofreading', amount: 18000 },
  { id: 'n28', m: '2026-11', d: 27, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 8970 },
  { id: 'n29', m: '2026-11', d: 28, t: 'out', cat: 'other',     note: 'New Year card printing', amount: 4200 },
  // ---- October 2026 ----
  { id: 'o01', m: '2026-10', d: 1,  t: 'out', cat: 'housing',   note: 'Rent — 2LDK in Funabashi', amount: 98000 },
  { id: 'o02', m: '2026-10', d: 3,  t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 9410 },
  { id: 'o03', m: '2026-10', d: 5,  t: 'out', cat: 'utilities', note: 'Electricity — TEPCO (Sep use)', amount: 10240 },
  { id: 'o04', m: '2026-10', d: 8,  t: 'out', cat: 'dining',    note: 'Birthday dinner — Aya', amount: 15600 },
  { id: 'o05', m: '2026-10', d: 10, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 10230 },
  { id: 'o06', m: '2026-10', d: 12, t: 'out', cat: 'transport', note: 'Petrol + highway tolls', amount: 8900 },
  { id: 'o07', m: '2026-10', d: 15, t: 'out', cat: 'education', note: 'English conversation school — Yui', amount: 12000 },
  { id: 'o08', m: '2026-10', d: 17, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 9860 },
  { id: 'o09', m: '2026-10', d: 19, t: 'out', cat: 'shopping',  note: 'School shoes — Yui', amount: 7900 },
  { id: 'o10', m: '2026-10', d: 21, t: 'out', cat: 'utilities', note: 'Gas + mobile phones', amount: 12440 },
  { id: 'o11', m: '2026-10', d: 24, t: 'out', cat: 'groceries', note: 'Weekly shop — OK Store', amount: 11080 },
  { id: 'o12', m: '2026-10', d: 25, t: 'in',  cat: 'salary',    note: 'Salary — Kenji (Oct)', amount: 412000 },
  { id: 'o13', m: '2026-10', d: 25, t: 'in',  cat: 'salary',    note: 'Salary — Aya, part-time (Oct)', amount: 95200 },
  { id: 'o14', m: '2026-10', d: 27, t: 'out', cat: 'leisure',   note: 'Aquarium tickets ×4', amount: 8400 },
  { id: 'o15', m: '2026-10', d: 29, t: 'out', cat: 'health',    note: 'Flu vaccinations ×2', amount: 7000 },
  { id: 'o16', m: '2026-10', d: 30, t: 'out', cat: 'dining',    note: 'Halloween treats & dinner', amount: 6300 },
];

// Six-month totals for the dashboard trend chart (yen).
export const HISTORY = [
  { m: '2026-06', label: 'Jun', income: 508200, spent: 341860 },
  { m: '2026-07', label: 'Jul', income: 512400, spent: 368240 },
  { m: '2026-08', label: 'Aug', income: 509800, spent: 402910 },
  { m: '2026-09', label: 'Sep', income: 510600, spent: 335470 },
  { m: '2026-10', label: 'Oct', income: 507200, spent: 227360 },
  { m: '2026-11', label: 'Nov', income: 528600, spent: 276960 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Family trip to Hokkaido — summer 2027', target: 300000, saved: 186000, monthly: 20000, icon: '✈' },
  { id: 'g2', name: 'Emergency fund (3 months of living costs)', target: 900000, saved: 642000, monthly: 30000, icon: '🛟' },
  { id: 'g3', name: 'New washing machine', target: 120000, saved: 45000, monthly: 10000, icon: '🧺' },
];

export const SEED_BILLS = [
  { id: 'b1', name: 'Rent', amount: 98000, day: 1, cat: 'housing', paid: true },
  { id: 'b2', name: 'Electricity — TEPCO', amount: 9310, day: 5, cat: 'utilities', paid: true },
  { id: 'b3', name: 'Water & sewerage', amount: 5840, day: 10, cat: 'utilities', paid: true },
  { id: 'b4', name: 'Gas — Tokyo Gas', amount: 4980, day: 15, cat: 'utilities', paid: true },
  { id: 'b5', name: 'Mobile phones — au', amount: 7260, day: 20, cat: 'utilities', paid: true },
  { id: 'b6', name: 'Home internet — fiber', amount: 5280, day: 27, cat: 'utilities', paid: false },
  { id: 'b7', name: 'Life insurance', amount: 12400, day: 27, cat: 'health', paid: false },
  { id: 'b8', name: 'Streaming & music', amount: 2980, day: 24, cat: 'leisure', paid: true },
];
