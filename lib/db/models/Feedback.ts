import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IFeedback extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string;
  label: string;
  message: string;
  createdAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    userId: { type: String, required: true },
    label: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export const Feedback = models.Feedback || model<IFeedback>("Feedback", FeedbackSchema);
