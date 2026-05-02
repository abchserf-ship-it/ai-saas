import mongoose, { Schema, Document } from 'mongoose';

export interface IProductInstance extends Document {
  projectId: mongoose.Types.ObjectId;
  nameSpace: string;
  productType: 'AI_ASSISTANT' | 'ANALYTICS_BOT';
}

const ProductInstanceSchema: Schema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  nameSpace: { type: String, required: true },
  productType: { type: String, enum: ['AI_ASSISTANT', 'ANALYTICS_BOT'], default: 'AI_ASSISTANT' },
}, { timestamps: true });

export default mongoose.models.ProductInstance || mongoose.model<IProductInstance>('ProductInstance', ProductInstanceSchema);
