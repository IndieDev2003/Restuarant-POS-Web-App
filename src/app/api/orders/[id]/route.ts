import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  isValidObjectId,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import OrderModel, {
  type OrderStatus,
  type PaymentMethod,
} from "@/models/Order";
import TableModel from "@/models/Table";
import "@/models/Customer";

export const runtime = "nodejs";

const VALID_ORDER_STATUSES: OrderStatus[] = ["completed", "hold", "offline"];

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid order ID", 400);
    }

    await connectDB();
    const order = await OrderModel.findById(id)
      .populate("customer", "name email phone")
      .populate("table", "number label capacity status")
      .lean();

    if (!order) {
      return fail("Order not found", 404);
    }

    return ok({ order });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid order ID", 400);
    }

    const body = await parseJsonBody<{
      paid?: boolean;
      status?: OrderStatus;
      paymentMethod?: PaymentMethod;
      note?: string;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const update: Record<string, unknown> = {};
    if (typeof body.paid === "boolean") update.paid = body.paid;
    if (body.status && VALID_ORDER_STATUSES.includes(body.status)) {
      update.status = body.status;
    }
    if (body.paymentMethod === "cash" || body.paymentMethod === "other") {
      update.paymentMethod = body.paymentMethod;
    }
    if (body.note !== undefined) update.note = body.note.trim();

    if (Object.keys(update).length === 0) {
      return fail("No fields provided to update", 400);
    }

    await connectDB();
    const order = await OrderModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return fail("Order not found", 404);
    }

    // Release the table if the order is now completed and paid
    if (order.table && order.status === "completed") {
      await TableModel.findByIdAndUpdate(order.table, {
        status: "vacant",
        activeOrderId: null,
      });
    }

    return ok({ order, message: "Order updated successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid order ID", 400);
    }

    await connectDB();
    const order = await OrderModel.findByIdAndDelete(id).lean();
    if (!order) {
      return fail("Order not found", 404);
    }

    if (order.table) {
      await TableModel.findByIdAndUpdate(order.table, {
        status: "vacant",
        activeOrderId: null,
      });
    }

    return ok({ message: "Order deleted successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}
