import { Schema, model, models, Document } from "mongoose";

export type UserRole = "admin" | "customer";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, select: false },
    role: { type: String, enum: ["admin", "customer"], default: "customer" },
    emailVerified: { type: Boolean, default: false },
    image: { type: String },
  },
  { timestamps: true },
);

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });

export const User = models.User || model<IUser>("User", UserSchema);
