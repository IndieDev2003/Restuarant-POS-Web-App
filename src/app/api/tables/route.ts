import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import TableModel, { type TableStatus } from "@/models/Table";

export const runtime = "nodejs";

const VALID_STATUSES: TableStatus[] = ["vacant", "occupied", "hold", "disabled"];

function normalizeTableStatus(raw: unknown): TableStatus | undefined {
  if (typeof raw === "boolean") {
    return raw ? "occupied" : "vacant";
  }
  if (typeof raw === "string" && VALID_STATUSES.includes(raw as TableStatus)) {
    return raw as TableStatus;
  }
  return undefined;
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const statusParam = req.nextUrl.searchParams.get("status")?.trim();
    const minCapParam = req.nextUrl.searchParams.get("minCapacity");
    const maxCapParam = req.nextUrl.searchParams.get("maxCapacity");

    const filter: Record<string, unknown> = {};
    if (statusParam && VALID_STATUSES.includes(statusParam as TableStatus)) {
      filter.status = statusParam;
    }

    if (minCapParam !== null || maxCapParam !== null) {
      const capacityFilter: Record<string, number> = {};
      if (minCapParam !== null && !Number.isNaN(Number(minCapParam))) {
        capacityFilter.$gte = Number(minCapParam);
      }
      if (maxCapParam !== null && !Number.isNaN(Number(maxCapParam))) {
        capacityFilter.$lte = Number(maxCapParam);
      }
      if (Object.keys(capacityFilter).length > 0) {
        filter.capacity = capacityFilter;
      }
    }

    const tables = await TableModel.find(filter)
      .sort({ number: 1 })
      .populate("activeOrderId", "orderNumber total status")
      .lean();

    return ok({ tables });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await parseJsonBody<{
      number?: number;
      tableNumber?: number;
      label?: string;
      capacity?: number;
      status?: TableStatus | boolean;
      premium?: boolean;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const tableNumber = Number(body.number ?? body.tableNumber);
    const capacity = Number(body.capacity);

    if (
      Number.isNaN(tableNumber) ||
      tableNumber < 1 ||
      Number.isNaN(capacity) ||
      capacity < 1
    ) {
      return fail(
        "Valid table number and capacity (both >= 1) are required",
        400
      );
    }

    const status = normalizeTableStatus(body.status) ?? "vacant";

    await connectDB();

    const existing = await TableModel.findOne({ number: tableNumber }).lean();
    if (existing) {
      return fail("Table number already exists", 409);
    }

    const table = await TableModel.create({
      number: tableNumber,
      label: body.label?.trim() || `T${tableNumber}`,
      capacity,
      status,
      premium: Boolean(body.premium),
    });

    return ok({ table, message: "Table added successfully" }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
