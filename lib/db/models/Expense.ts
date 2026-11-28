import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IExpense extends Document {
  _id: mongoose.Types.ObjectId;
  planId: string;
  userId: string;
  category: string;
  amount: number;
  currency: string;
  description: string;
  date: number;
  createdAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    planId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    description: { type: String, default: "" },
    date: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Expense = models.Expense || model<IExpense>("Expense", ExpenseSchema);
