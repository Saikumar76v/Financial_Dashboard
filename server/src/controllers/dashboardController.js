import { getDashboardSummary } from "../services/dashboardService.js";

export async function summary(req, res, next) {
  try {
    const { from, to } = req.query;
    const data = await getDashboardSummary({ from, to });
    res.json(data);
  } catch (e) {
    next(e);
  }
}
