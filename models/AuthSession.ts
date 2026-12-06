import { Model, Schema, model, models } from "mongoose";

interface AuthSession {
  _id: string;
  idleExpiresAt: Date;
  expiresAt: Date;
}

const authSessionSchema = new Schema<AuthSession>({
  _id: { type: String, required: true },
  idleExpiresAt: { type: Date, required: true, expires: 0 },
  expiresAt: { type: Date, required: true },
});

export default (models.AuthSession as Model<AuthSession> | undefined) ??
  model<AuthSession>("AuthSession", authSessionSchema);
