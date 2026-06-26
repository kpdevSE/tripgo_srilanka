import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  profilePicture: string;
  preferences: string[];
  savedFavorites: {
    destinations: string[];
    accommodations: string[];
    activities: string[];
  };
  emailAlerts: boolean;
  phone?: string;
  countryCode?: string;
  birthday?: string;
  address?: string;
  nationality?: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: "user", enum: ["user", "admin"] },
  profilePicture: { type: String, default: "" },
  preferences: { type: [String], default: [] },
  savedFavorites: {
    destinations: { type: [String], default: [] },
    accommodations: { type: [String], default: [] },
    activities: { type: [String], default: [] }
  },
  emailAlerts: { type: Boolean, default: true },
  phone: { type: String, default: "" },
  countryCode: { type: String, default: "" },
  birthday: { type: String, default: "" },
  address: { type: String, default: "" },
  nationality: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>("User", UserSchema);
