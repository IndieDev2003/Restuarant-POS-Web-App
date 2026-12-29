import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  fail,
  handleRouteError,
  ok,
  parseJsonBody,
} from "@/lib/api-response";
import CustomerModel from "@/models/Customer";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const search = req.nextUrl.searchParams.get("search")?.trim();
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const customers = await CustomerModel.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    return ok({ customers });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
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

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const phone =
      body.phone !== undefined && body.phone !== null
        ? String(body.phone).trim()
        : "";
    const address = body.address?.trim();

    if (!name || !email || !phone) {
      return fail("Name, email, and phone are required", 400);
    }

    await connectDB();

    const existing = await CustomerModel.findOne({ email }).lean();
    if (existing) {
      return fail("Customer with this email already exists", 409);
    }

    const customer = await CustomerModel.create({
      name,
      email,
      phone,
      address,
      country: body.country?.trim(),
      state: body.state?.trim(),
      city: body.city?.trim(),
      pincode: body.pincode?.trim(),
    });

    return ok({ customer }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
