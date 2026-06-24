import mongoose, { Schema, Document } from "mongoose";

export interface ITour extends Document {
  id: string; // custom id like "t1"
  title: string;
  image: string;
  duration: string;
  pricePerPerson: number;
  rating: number;
  reviewsCount: number;
  description: string;
  availableTimes: string[];
  destinationId?: string;
}

const TourSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  image: { type: String, required: true },
  duration: { type: String, required: true },
  pricePerPerson: { type: Number, required: true },
  rating: { type: Number, default: 5.0 },
  reviewsCount: { type: Number, default: 0 },
  description: { type: String, required: true },
  availableTimes: { type: [String], default: [] },
  destinationId: { type: String, default: "" }
});

export default mongoose.model<ITour>("Tour", TourSchema);
