import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  isValidObjectId,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import ItemModel from "@/models/Item";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid item ID", 400);
    }

    await connectDB();
    const item = await ItemModel.findById(id).lean();
    if (!item) {
      return fail("Item not found", 404);
    }

    return ok({ item });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid item ID", 400);
    }

    const body = await parseJsonBody<{
      name?: string;
      price?: number;
      category?: string;
      description?: string;
      variant?: string;
      image?: string;
      barcode?: string;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const update: Record<string, unknown> = {};
    if (body.name !== undefined) update.name = body.name.trim();
    if (body.category !== undefined) update.category = body.category.trim();
    if (body.description !== undefined)
      update.description = body.description.trim();
    if (body.variant !== undefined) update.variant = body.variant.trim();
    if (body.image !== undefined) update.image = body.image.trim();
    if (body.barcode !== undefined) update.barcode = body.barcode.trim();
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return fail("Price must be a valid non-negative number", 400);
      }
      update.price = price;
    }

    if (Object.keys(update).length === 0) {
      return fail("No fields provided to update", 400);
    }

    await connectDB();
    const item = await ItemModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!item) {
      return fail("Item not found", 404);
    }

    return ok({ item, message: "Item updated successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid item ID", 400);
    }

    await connectDB();
    const item = await ItemModel.findByIdAndDelete(id).lean();
    if (!item) {
      return fail("Item not found", 404);
    }

    return ok({ message: "Item deleted successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}
