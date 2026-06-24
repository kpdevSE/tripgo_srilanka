import mongoose, { Schema, Document } from "mongoose";

export interface ITravelAlert extends Document {
  destinationId: string; // "all" or a specific destination ID like "ella"
  type: "weather" | "road" | "safety";
  title: string;
  message: string;
  severity: "info" | "warning" | "danger";
  date: string;
}

const TravelAlertSchema: Schema = new Schema({
  destinationId: { type: String, required: true, default: "all" },
  type: { type: String, required: true, enum: ["weather", "road", "safety"] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  severity: { type: String, required: true, enum: ["info", "warning", "danger"] },
  date: { type: String, required: true }
});

export default mongoose.model<ITravelAlert>("TravelAlert", TravelAlertSchema);
