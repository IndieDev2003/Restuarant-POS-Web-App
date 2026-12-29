import mongoose, { type Model, Schema, type Types } from "mongoose";

export type TableStatus = "vacant" | "occupied" | "hold" | "disabled";

export interface ITable {
  number: number;
  label: string;
  capacity: number;
  status: TableStatus;
  premium: boolean;
  activeOrderId?: Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const TableSchema = new Schema<ITable>(
  {
    number: { type: Number, required: true, unique: true, min: 1 },
    label: { type: String, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["vacant", "occupied", "hold", "disabled"],
      required: true,
      default: "vacant",
    },
    premium: { type: Boolean, required: true, default: false },
    activeOrderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
  },
  { timestamps: true }
);

TableSchema.pre("save", function () {
  if (!this.label) {
    this.label = `T${this.number}`;
  }
});

const TableModel: Model<ITable> =
  (mongoose.models.Table as Model<ITable>) ||
  mongoose.model<ITable>("Table", TableSchema);

export default TableModel;
