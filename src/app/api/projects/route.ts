import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Project from '@/models/Project';
import { userIdSchema } from '@/validators';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // LAYER 3: VALIDATION (ZOD)
    const validatedUserId = userIdSchema.parse(userId);

    await connectToDatabase();
    
    // Explicitly populate projectId
    const user = await User.findById(validatedUserId).populate('projectId');

    if (!user) {
      return NextResponse.json({ error: 'User not found in system' }, { status: 404 });
    }

    if (!user.projectId) {
      return NextResponse.json({ error: 'User is not assigned to any project' }, { status: 403 });
    }

    // Map to standardized project array
    const projects = [user.projectId];
    
    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
      },
      projects
    });
  } catch (error: any) {
    console.error('PROJECTS_API_ERROR:', error);
    return NextResponse.json({ error: error.message || 'Access denied' }, { status: 400 });
  }
}
