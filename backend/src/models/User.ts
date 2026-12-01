import mongoose, { Schema, Document } from "mongoose";

// 1. Interfaz de TypeScript: define los tipos de datos para que el editor nos ayude
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "admin" | "cliente";
}

// 2. Esquema de Mongoose: define las reglas en la base de datos MongoDB
const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "cliente"], default: "cliente" },
  },
  { timestamps: true } // Agrega automáticamente fecha de creación y actualización
);

export const User = mongoose.model<IUser>("User", UserSchema);