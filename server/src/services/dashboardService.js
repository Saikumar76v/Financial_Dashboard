import { FinancialRecord } from "../models/FinancialRecord.js";

const notDeleted = { deletedAt: null };

function startOfWeek(d) {
  const x = new Date(d);
  const day = x.getDay();
  const diff = x.getDate() - day + (day === 0 ? -6 : 1);
  x.setDate(diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/**
 * Aggregates for dashboard. Optional date range filter.
 */
export async function getDashboardSummary({ from, to } = {}) {
  const match = { ...notDeleted };
  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(from);
    if (to) match.date.$lte = new Date(to);
  }

  const [totals, byCategory, recent, monthlyTrend, weeklyTrend] =
    await Promise.all([
      FinancialRecord.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" },
          },
        },
      ]),
      FinancialRecord.aggregate([
        { $match: match },
        {
          $group: {
            _id: { category: "$category", type: "$type" },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { total: -1 } },
      ]),
      FinancialRecord.find(match)
        .sort({ date: -1, createdAt: -1 })
        .limit(10)
        .populate("createdBy", "name email")
        .lean(),
      FinancialRecord.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              y: { $year: "$date" },
              m: { $month: "$date" },
              type: "$type",
            },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.y": 1, "_id.m": 1 } },
      ]),
      FinancialRecord.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              week: { $week: "$date" },
              year: { $year: "$date" },
              type: "$type",
            },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.week": 1 } },
        { $limit: 24 },
      ]),
    ]);

  let totalIncome = 0;
  let totalExpense = 0;
  for (const row of totals) {
    if (row._id === "income") totalIncome = row.total;
    if (row._id === "expense") totalExpense = row.total;
  }

  const categoryTotals = byCategory.map((c) => ({
    category: c._id.category,
    type: c._id.type,
    total: c.total,
  }));

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const weekStart = startOfWeek(now);

  return {
    totals: {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
    },
    categoryTotals,
    recentActivity: recent.map((r) => ({
      id: r._id.toString(),
      amount: r.amount,
      type: r.type,
      category: r.category,
      date: r.date,
      notes: r.notes,
      createdBy: r.createdBy
        ? { name: r.createdBy.name, email: r.createdBy.email }
        : null,
    })),
    trends: {
      monthly: monthlyTrend.map((t) => ({
        year: t._id.y,
        month: t._id.m,
        type: t._id.type,
        total: t.total,
      })),
      weekly: weeklyTrend.map((t) => ({
        year: t._id.year,
        week: t._id.week,
        type: t._id.type,
        total: t.total,
      })),
    },
    meta: {
      periodLabel: from || to ? "filtered" : "all time",
      currentMonthKey: monthKey,
      currentWeekStarts: weekStart.toISOString(),
    },
  };
}
