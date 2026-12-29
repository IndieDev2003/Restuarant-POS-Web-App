import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  isValidObjectId,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import CustomerModel from "@/models/Customer";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid customer ID", 400);
    }

    await connectDB();
    const customer = await CustomerModel.findById(id).lean();
    if (!customer) {
      return fail("Customer not found", 404);
    }

    return ok({ customer });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid customer ID", 400);
    }

    const body = await parseJsonBody<{
      name?: string;
      email?: string;
      phone?: string | number;
      address?: string;
      country?: string;
      state?: string;
      city?: string;
      pincode?: string;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const update: Record<string, string> = {};
    if (body.name !== undefined) update.name = body.name.trim();
    if (body.email !== undefined) update.email = body.email.trim().toLowerCase();
    if (body.phone !== undefined) update.phone = String(body.phone).trim();
    if (body.address !== undefined) update.address = body.address.trim();
    if (body.country !== undefined) update.country = body.country.trim();
    if (body.state !== undefined) update.state = body.state.trim();
    if (body.city !== undefined) update.city = body.city.trim();
    if (body.pincode !== undefined) update.pincode = body.pincode.trim();

    if (Object.keys(update).length === 0) {
      return fail("No fields provided to update", 400);
    }

    await connectDB();
    const customer = await CustomerModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!customer) {
      return fail("Customer not found", 404);
    }

    return ok({ customer, message: "Customer updated successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return fail("Invalid customer ID", 400);
    }

    await connectDB();
    const customer = await CustomerModel.findByIdAndDelete(id).lean();
    if (!customer) {
      return fail("Customer not found", 404);
    }

    return ok({ message: "Customer deleted successfully" });
  } catch (error) {
    return handleRouteError(error);
  }
}
