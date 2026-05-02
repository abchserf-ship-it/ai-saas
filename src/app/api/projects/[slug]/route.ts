import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Project from '@/models/Project';
import User from '@/models/User';
import { isAdmin } from '@/lib/access';

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  await connectToDatabase();
  const slug = params.slug;
  const normalizedSlug = slug.replace(/\s+/g, '-').toLowerCase();
  
  const project = await Project.findOne({ 
    $or: [
      { slug: slug },
      { slug: normalizedSlug }
    ]
  });

  if (!project) {
    return NextResponse.json({ error: `Project not found for slug: ${slug}` }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PUT(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await request.json();
    const mockUserId = request.headers.get('x-user-id');

    await connectToDatabase();
    const user = await User.findById(mockUserId);

    if (!user || !isAdmin(user)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const project = await Project.findOneAndUpdate(
      { slug: params.slug },
      { integrations: body.integrations },
      { new: true }
    );

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
