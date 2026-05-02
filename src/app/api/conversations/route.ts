import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Conversation from '@/models/Conversation';
import ProductInstance from '@/models/ProductInstance';
import User from '@/models/User';
import { canAccessProject } from '@/lib/access';
import mongoose from 'mongoose';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  const mockUserId = request.headers.get('x-user-id');

  if (!projectId || !mockUserId) {
    return NextResponse.json({ error: 'Missing params' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const user = await User.findById(mockUserId);
    if (!user || !canAccessProject(user, projectId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Convert string projectId to ObjectId for robust querying
    const queryId = new mongoose.Types.ObjectId(projectId);
    const conversations = await Conversation.find({ projectId: queryId }).sort({ createdAt: -1 });
    
    return NextResponse.json(conversations);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mockUserId = request.headers.get('x-user-id');

    await connectToDatabase();
    const user = await User.findById(mockUserId);
    if (!user || !canAccessProject(user, body.projectId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const projectId = new mongoose.Types.ObjectId(body.projectId);

    // Ensure product instance exists
    const instance = await ProductInstance.findOne({ projectId });
    if (!instance) {
      return NextResponse.json({ error: 'No AI instance found for project' }, { status: 404 });
    }

    const conversation = await Conversation.create({
      projectId: projectId,
      productInstanceId: instance._id,
    });

    return NextResponse.json(conversation);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
