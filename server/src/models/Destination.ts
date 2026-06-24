import mongoose, { Schema, Document } from "mongoose";

export interface IDestination extends Document {
  id: string; // custom string id like "sigiriya"
  name: string;
  nameSi: string;
  nameTa: string;
  region: string;
  regionSi: string;
  regionTa: string;
  budget: "budget" | "midRange" | "luxury";
  category: "historical" | "nature" | "beach" | "adventure";
  image: string;
  description: string;
  descriptionSi: string;
  descriptionTa: string;
  highlights: string[];
  highlightsSi: string[];
  highlightsTa: string[];
  priceMin: number;
  priceMax: number;
  latitude: number;
  longitude: number;
}

const DestinationSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  nameSi: { type: String, required: true },
  nameTa: { type: String, required: true },
  region: { type: String, required: true },
  regionSi: { type: String, required: true },
  regionTa: { type: String, required: true },
  budget: { type: String, required: true, enum: ["budget", "midRange", "luxury"] },
  category: { type: String, required: true, enum: ["historical", "nature", "beach", "adventure"] },
  image: { type: String, required: true },
  description: { type: String, required: true },
  descriptionSi: { type: String, required: true },
  descriptionTa: { type: String, required: true },
  highlights: { type: [String], default: [] },
  highlightsSi: { type: [String], default: [] },
  highlightsTa: { type: [String], default: [] },
  priceMin: { type: Number, default: 0 },
  priceMax: { type: Number, default: 0 },
  latitude: { type: Number, default: 7.8731 },
  longitude: { type: Number, default: 80.7718 }
});

export default mongoose.model<IDestination>("Destination", DestinationSchema);
