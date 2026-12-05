import { Schema, Document, models, model, Types } from "mongoose";

export interface IComment extends Document {
  authorId: Types.ObjectId;
  authorName: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
    content: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true },
);

export default models.Comment || model<IComment>("Comment", CommentSchema);
