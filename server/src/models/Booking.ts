import mongoose, { Schema, Document } from "mongoose";

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  tourId: string;
  tourTitle: string;
  date: string;
  time: string;
  guests: number;
  totalCost: number;
  bookingCode: string;
  status: string;
  bookedAt: Date;
}

const BookingSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  tourId: { type: String, required: true },
  tourTitle: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  bookingCode: { type: String, required: true, unique: true },
  status: { type: String, default: "confirmed" },
  bookedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IBooking>("Booking", BookingSchema);
