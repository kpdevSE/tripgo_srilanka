import mongoose, { Schema, Document } from "mongoose";

export interface IChatReply {
  id: string; // custom id like a random string
  author: string;
  role: string;
  avatar: string;
  message: string;
  timestamp: string;
  user?: any; // populated User reference
}

export interface IChatMessage extends Document {
  author: string;
  role: "Traveler" | "Local Guide" | "Moderator" | "Local Expert";
  avatar: string;
  message: string;
  timestamp: string;
  channel: "general" | "qa";
  replies: IChatReply[];
  user?: any; // populated User reference
}

const ChatReplySchema = new Schema({
  id: { type: String, required: true },
  author: { type: String, required: true },
  role: { type: String, required: true },
  avatar: { type: String, default: "🧗" },
  message: { type: String, required: true },
  timestamp: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: "User" }
});

const ChatMessageSchema: Schema = new Schema({
  author: { type: String, required: true },
  role: {
    type: String,
    required: true,
    enum: ["Traveler", "Local Guide", "Moderator", "Local Expert", "Local Assistant"],
    default: "Traveler"
  },
  avatar: { type: String, default: "🧗" },
  message: { type: String, required: true },
  timestamp: { type: String, required: true },
  channel: { type: String, required: true, enum: ["general", "qa"], default: "general" },
  user: { type: Schema.Types.ObjectId, ref: "User" },
  replies: { type: [ChatReplySchema], default: [] }
});

export default mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);
