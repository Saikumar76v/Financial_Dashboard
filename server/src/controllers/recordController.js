import { FinancialRecord } from "../models/FinancialRecord.js";

function buildFilter(query) {
  const filter = { deletedAt: null };
  if (query.type) filter.type = query.type;
  if (query.category) filter.category = new RegExp(query.category, "i");
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(query.from);
    if (query.to) filter.date.$lte = new Date(query.to);
  }
  if (query.search) {
    filter.$or = [
      { notes: new RegExp(query.search, "i") },
      { category: new RegExp(query.search, "i") },
    ];
  }
  return filter;
}

export async function listRecords(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;
    const filter = buildFilter(req.query);

    const [items, total] = await Promise.all([
      FinancialRecord.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email")
        .lean(),
      FinancialRecord.countDocuments(filter),
    ]);

    res.json({
      records: items.map((r) => ({
        id: r._id.toString(),
        amount: r.amount,
        type: r.type,
        category: r.category,
        date: r.date,
        notes: r.notes,
        createdBy: r.createdBy
          ? { id: r.createdBy._id.toString(), name: r.createdBy.name, email: r.createdBy.email }
          : null,
        createdAt: r.createdAt,
      })),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (e) {
    next(e);
  }
}

export async function getRecord(req, res, next) {
  try {
    const doc = await FinancialRecord.findOne({
      _id: req.params.id,
      deletedAt: null,
    }).populate("createdBy", "name email");
    if (!doc) {
      return res.status(404).json({ error: "Record not found" });
    }
    res.json({ record: doc });
  } catch (e) {
    next(e);
  }
}

export async function createRecord(req, res, next) {
  try {
    const { amount, type, category, date, notes } = req.body;
    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date: new Date(date),
      notes: notes || "",
      createdBy: req.user._id,
    });
    await record.populate("createdBy", "name email");
    res.status(201).json({ record });
  } catch (e) {
    next(e);
  }
}

export async function updateRecord(req, res, next) {
  try {
    const record = await FinancialRecord.findOne({
      _id: req.params.id,
      deletedAt: null,
    });
    if (!record) {
      return res.status(404).json({ error: "Record not found" });
    }
    const { amount, type, category, date, notes } = req.body;
    if (amount !== undefined) record.amount = amount;
    if (type !== undefined) record.type = type;
    if (category !== undefined) record.category = category;
    if (date !== undefined) record.date = new Date(date);
    if (notes !== undefined) record.notes = notes;
    await record.save();
    await record.populate("createdBy", "name email");
    res.json({ record });
  } catch (e) {
    next(e);
  }
}

export async function deleteRecord(req, res, next) {
  try {
    const record = await FinancialRecord.findOne({
      _id: req.params.id,
      deletedAt: null,
    });
    if (!record) {
      return res.status(404).json({ error: "Record not found" });
    }
    record.deletedAt = new Date();
    await record.save();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}
