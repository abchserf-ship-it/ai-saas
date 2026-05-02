import mongoose, { Schema, Document } from 'mongoose';

export interface IDashboardConfig extends Document {
  projectId: mongoose.Types.ObjectId;
  sections: Array<{
    type: string;
    title: string;
    widgets: string[];
    order: number;
  }>;
}

const DashboardConfigSchema: Schema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  sections: [{
    type: { type: String, required: true },
    title: { type: String, required: true },
    widgets: [{ type: String }],
    order: { type: Number, required: true },
  }],
}, { timestamps: true });

export default mongoose.models.DashboardConfig || mongoose.model<IDashboardConfig>('DashboardConfig', DashboardConfigSchema);
