import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import ItemModel from "@/models/Item";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const category = req.nextUrl.searchParams.get("category")?.trim();
    const search = req.nextUrl.searchParams.get("search")?.trim();

    const filter: Record<string, unknown> = {};
    if (category) {
      filter.category = { $regex: `^${category}$`, $options: "i" };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { barcode: { $regex: search, $options: "i" } },
      ];
    }

    const items = await ItemModel.find(filter).sort({ createdAt: -1 }).lean();
    return ok({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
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

    const name = body.name?.trim();
    const category = body.category?.trim();
    const price = Number(body.price);

    if (!name || !category || Number.isNaN(price) || price < 0) {
      return fail("Name, category, and a valid non-negative price are required", 400);
    }

    await connectDB();

    const existing = await ItemModel.findOne({ name }).lean();
    if (existing) {
      return fail("Item with the same name already exists", 409);
    }

    const item = await ItemModel.create({
      name,
      price,
      category,
      description: body.description?.trim(),
      variant: body.variant?.trim(),
      image: body.image?.trim(),
      barcode: body.barcode?.trim(),
    });

    return ok({ item, message: "Item added successfully" }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
