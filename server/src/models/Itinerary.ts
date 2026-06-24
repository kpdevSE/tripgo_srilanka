import mongoose, { Schema, Document } from "mongoose";

export interface IItinerary extends Document {
  user: mongoose.Types.ObjectId;
  day: number;
  type: "destination" | "accommodation" | "activity" | "transport";
  name: string;
  details: string;
  time: string;
  createdAt: Date;
}

const ItinerarySchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  day: { type: Number, required: true },
  type: {
    type: String,
    required: true,
    enum: ["destination", "accommodation", "activity", "transport"]
  },
  name: { type: String, required: true },
  details: { type: String, default: "" },
  time: { type: String, default: "09:00 AM" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IItinerary>("Itinerary", ItinerarySchema);
