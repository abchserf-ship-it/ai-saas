import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  name: string;
  slug: string;
  integrations: {
    shopify: boolean;
    crm: boolean;
  };
}

const ProjectSchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  integrations: {
    shopify: { type: Boolean, default: false },
    crm: { type: Boolean, default: false },
  },
}, { timestamps: true });

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
