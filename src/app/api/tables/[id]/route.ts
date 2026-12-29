import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  isValidObjectId,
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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid table ID", 400);
    }

    await connectDB();
    const table = await TableModel.findById(id)
      .populate("activeOrderId", "orderNumber total status")
      .lean();
    if (!table) {
      return fail("Table not found", 404);
    }

    return ok({ table });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid table ID", 400);
    }

    const body = await parseJsonBody<{
      number?: number;
      label?: string;
      capacity?: number;
      status?: TableStatus | boolean;
      premium?: boolean;
      activeOrderId?: string | null;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const update: Record<string, unknown> = {};
    if (body.number !== undefined) {
      const num = Number(body.number);
      if (Number.isNaN(num) || num < 1) {
        return fail("Table number must be >= 1", 400);
      }
      update.number = num;
    }
    if (body.label !== undefined) update.label = body.label.trim();
    if (body.capacity !== undefined) {
      const cap = Number(body.capacity);
      if (Number.isNaN(cap) || cap < 1) {
        return fail("Capacity must be >= 1", 400);
      }
      update.capacity = cap;
    }
    if (body.status !== undefined) {
      const normalized = normalizeTableStatus(body.status);
      if (!normalized) {
        return fail(
          `Invalid status. Expected one of: ${VALID_STATUSES.join(", ")}`,
          400
        );
      }
      update.status = normalized;
      if (normalized === "vacant") {
        update.activeOrderId = null;
      }
    }
    if (body.premium !== undefined) {
      update.premium = Boolean(body.premium);
    }
    if (body.activeOrderId !== undefined) {
      if (body.activeOrderId === null) {
        update.activeOrderId = null;
      } else if (isValidObjectId(body.activeOrderId)) {
        update.activeOrderId = body.activeOrderId;
      } else {
        return fail("Invalid activeOrderId", 400);
      }
    }

    if (Object.keys(update).length === 0) {
      return fail("No fields provided to update", 400);
    }

    await connectDB();
    const table = await TableModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!table) {
      return fail("Table not found", 404);
    }

    return ok({ table, message: "Table updated successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid table ID", 400);
    }

    await connectDB();
    const table = await TableModel.findByIdAndDelete(id).lean();
    if (!table) {
      return fail("Table not found", 404);
    }

    return ok({ message: "Table deleted successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}
