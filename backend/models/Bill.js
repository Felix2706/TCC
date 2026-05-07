import mongoose from "mongoose";

const billSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    amount:   { type: Number, required: true },
    dueDate:  { type: Date,   required: true },
    icon:     { type: String, default: "📄" },
    category: { type: String, default: "Outros" },
    paid:     { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Bill", billSchema);