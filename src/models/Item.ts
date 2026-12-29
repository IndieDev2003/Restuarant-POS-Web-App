import mongoose, { type Model, Schema } from "mongoose";

export interface IItem {
  name: string;
  description?: string;
  variant?: string;
  price: number;
  category: string;
  image?: string;
  barcode?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ItemSchema = new Schema<IItem>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    variant: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    image: { type: String, trim: true },
    barcode: { type: String, trim: true },
  },
  { timestamps: true }
);

const ItemModel: Model<IItem> =
  (mongoose.models.Item as Model<IItem>) ||
  mongoose.model<IItem>("Item", ItemSchema);

export default ItemModel;
