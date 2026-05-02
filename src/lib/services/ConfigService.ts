import connectToDatabase from '@/lib/db';
import DashboardConfig from '@/models/DashboardConfig';

export class ConfigService {
  static async getDashboardConfig(projectId: string) {
    await connectToDatabase();
    
    const config = await DashboardConfig.findOne({ projectId }).sort({ 'sections.order': 1 });
    
    if (!config) {
      throw new Error('Config not found for project');
    }
    
    return config;
  }
}
