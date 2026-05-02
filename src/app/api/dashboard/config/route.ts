import { NextResponse } from 'next/server';
import { ConfigService } from '@/lib/services/ConfigService';
import { canViewDashboard } from '@/lib/access';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Project from '@/models/Project';
import { dashboardQuerySchema } from '@/validators';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const userId = request.headers.get('x-user-id');

    // LAYER 3: VALIDATION (ZOD)
    const validated = dashboardQuerySchema.parse({ slug, userId });

    await connectToDatabase();
    const user = await User.findById(validated.userId);
    const project = await Project.findOne({ slug: validated.slug });
    
    if (!user || !project) {
      return NextResponse.json({ error: 'Data not found' }, { status: 404 });
    }

    // LAYER 1: ACCESS CHECK (TENANT ISOLATION)
    if (!canViewDashboard(user, project._id.toString())) {
      return NextResponse.json({ error: 'Unauthorized: Admin role for this tenant required' }, { status: 403 });
    }

    // LAYER 2: SERVICE CALL
    const config = await ConfigService.getDashboardConfig(project._id.toString());
    
    return NextResponse.json({ config, project });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 400 });
  }
}
