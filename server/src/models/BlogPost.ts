import mongoose, { Schema, Document } from "mongoose";

export interface IBlogComment {
  author: string;
  role: string;
  profilePicture?: string;
  comment: string;
  date: string;
}

export interface IBlogPost extends Document {
  title: string;
  author: string;
  role: string;
  date: string;
  snippet: string;
  content: string;
  category: string;
  likes: number;
  user?: mongoose.Types.ObjectId;
  comments: IBlogComment[];
}

const BlogCommentSchema: Schema = new Schema({
  author: { type: String, required: true },
  role: { type: String, default: "Traveler" },
  profilePicture: { type: String, default: "" },
  comment: { type: String, required: true },
  date: { type: String, required: true }
});

const BlogPostSchema: Schema = new Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  role: { type: String, default: "Traveler" },
  date: { type: String, required: true },
  snippet: { type: String, default: "" },
  content: { type: String, required: true },
  category: { type: String, default: "General" },
  likes: { type: Number, default: 0 },
  user: { type: Schema.Types.ObjectId, ref: "User" },
  comments: { type: [BlogCommentSchema], default: [] }
});

export default mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);
