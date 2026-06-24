import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  destinationId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  user?: mongoose.Types.ObjectId;
}

const ReviewSchema: Schema = new Schema({
  destinationId: { type: String, required: true },
  author: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  date: { type: String, required: true },
  verified: { type: Boolean, default: false },
  user: { type: Schema.Types.ObjectId, ref: "User" }
});

export default mongoose.model<IReview>("Review", ReviewSchema);
