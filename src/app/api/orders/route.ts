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
  type IOrderLineItem,
  type OrderStatus,
  type OrderType,
  type PaymentMethod,
} from "@/models/Order";
import TableModel from "@/models/Table";
// Ensure Customer schema is registered before populate()
import "@/models/Customer";

export const runtime = "nodejs";

const VALID_ORDER_STATUSES: OrderStatus[] = ["completed", "hold", "offline"];

function generateOrderNumber(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `#${num}`;
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const statusParam = req.nextUrl.searchParams.get("status")?.trim();
    const search = req.nextUrl.searchParams.get("search")?.trim();

    const filter: Record<string, unknown> = {};
    if (
      statusParam &&
      VALID_ORDER_STATUSES.includes(statusParam as OrderStatus)
    ) {
      filter.status = statusParam;
    }
    if (search) {
      filter.orderNumber = { $regex: search, $options: "i" };
    }

    const orders = await OrderModel.find(filter)
      .sort({ createdAt: -1 })
      .populate("customer", "name email phone")
      .populate("table", "number label capacity status")
      .lean();

    return ok({ orders });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await parseJsonBody<{
      orderNumber?: string;
      customerId?: string | null;
      tableId?: string | null;
      items?: IOrderLineItem[];
      subtotal?: number;
      tax?: number;
      discount?: number;
      couponCode?: string;
      note?: string;
      total?: number;
      paid?: boolean;
      paymentMethod?: PaymentMethod;
      orderType?: OrderType;
      status?: OrderStatus;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return fail("Order must contain at least one item", 400);
    }

    if (body.total === undefined || body.total === null) {
      return fail("Order total is required", 400);
    }
    const total = Number(body.total);
    if (Number.isNaN(total) || total < 0) {
      return fail("Order total must be a non-negative number", 400);
    }

    if (typeof body.paid !== "boolean") {
      return fail("Order 'paid' status must be a boolean", 400);
    }

    if (body.customerId && !isValidObjectId(body.customerId)) {
      return fail("Invalid customerId", 400);
    }

    if (body.tableId && !isValidObjectId(body.tableId)) {
      return fail("Invalid tableId", 400);
    }

    const status: OrderStatus =
      body.status && VALID_ORDER_STATUSES.includes(body.status)
        ? body.status
        : body.paid
          ? "completed"
          : "hold";

    await connectDB();

    let tableDoc = null;
    if (body.tableId) {
      tableDoc = await TableModel.findById(body.tableId);
      if (!tableDoc) {
        return fail("Table not found", 404);
      }
      if (tableDoc.status === "occupied" || tableDoc.status === "disabled") {
        return fail(
          tableDoc.status === "disabled"
            ? "Table is currently disabled"
            : "Table is already occupied",
          409
        );
      }
    }

    const subtotal =
      body.subtotal !== undefined
        ? Number(body.subtotal)
        : items.reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity || 1),
            0
          );

    const order = await OrderModel.create({
      orderNumber: body.orderNumber?.trim() || generateOrderNumber(),
      orderItems: items,
      subtotal,
      tax: Number(body.tax ?? 0),
      discount: Number(body.discount ?? 0),
      couponCode: body.couponCode?.trim(),
      note: body.note?.trim(),
      total,
      paid: body.paid,
      paymentMethod: body.paymentMethod === "other" ? "other" : "cash",
      orderType: body.orderType === "takeaway" ? "takeaway" : "dine-in",
      status,
      table: body.tableId || null,
      customer: body.customerId || null,
    });

    if (tableDoc) {
      if (status === "completed") {
        tableDoc.status = "vacant";
        tableDoc.activeOrderId = null;
      } else if (status === "hold") {
        tableDoc.status = "hold";
        tableDoc.activeOrderId = order._id;
      } else {
        tableDoc.status = "occupied";
        tableDoc.activeOrderId = order._id;
      }
      await tableDoc.save();
    }

    return ok({ order, message: "Order placed successfully" }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
