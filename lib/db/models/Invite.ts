import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IInvite extends Document {
  _id: mongoose.Types.ObjectId;
  planId: string;
  email: string;
  token: string;
  invitedBy: string;
  invitedByEmail?: string;
  status: "pending" | "accepted";
  acceptedBy?: string;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InviteSchema = new Schema<IInvite>(
  {
    planId: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    token: { type: String, required: true, unique: true, index: true },
    invitedBy: { type: String, required: true },
    invitedByEmail: { type: String },
    status: { type: String, enum: ["pending", "accepted"], default: "pending" },
    acceptedBy: { type: String },
    acceptedAt: { type: Date },
  },
  { timestamps: true }
);

export const Invite = models.Invite || model<IInvite>("Invite", InviteSchema);
