import mongoose, { type Model, Schema, type Types } from "mongoose";

export type OrderStatus = "completed" | "hold" | "offline";
export type PaymentMethod = "cash" | "other";
export type OrderType = "dine-in" | "takeaway";

export interface IOrderLineItem {
  itemId?: string;
  name: string;
  variant?: string;
  price: number;
  quantity: number;
  discount?: number;
}

export interface IOrder {
  orderNumber: string;
  orderItems: IOrderLineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  couponCode?: string;
  note?: string;
  total: number;
  paid: boolean;
  paymentMethod: PaymentMethod;
  orderType: OrderType;
  status: OrderStatus;
  table?: Types.ObjectId | null;
  customer?: Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const OrderLineItemSchema = new Schema<IOrderLineItem>(
  {
    itemId: { type: String },
    name: { type: String, required: true, trim: true },
    variant: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    discount: { type: Number, min: 0, max: 100, default: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    orderItems: {
      type: [OrderLineItemSchema],
      required: true,
      validate: {
        validator: (items: IOrderLineItem[]) => items.length > 0,
        message: "Order must include at least one item",
      },
    },
    subtotal: { type: Number, required: true, min: 0, default: 0 },
    tax: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    couponCode: { type: String, trim: true },
    note: { type: String, trim: true },
    total: { type: Number, required: true, min: 0 },
    paid: { type: Boolean, required: true, default: false },
    paymentMethod: {
      type: String,
      enum: ["cash", "other"],
      required: true,
      default: "cash",
    },
    orderType: {
      type: String,
      enum: ["dine-in", "takeaway"],
      required: true,
      default: "dine-in",
    },
    status: {
      type: String,
      enum: ["completed", "hold", "offline"],
      required: true,
      default: "completed",
    },
    table: {
      type: Schema.Types.ObjectId,
      ref: "Table",
      default: null,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
  },
  { minimize: false, timestamps: true }
);

const OrderModel: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder>) ||
  mongoose.model<IOrder>("Order", OrderSchema);

export default OrderModel;
