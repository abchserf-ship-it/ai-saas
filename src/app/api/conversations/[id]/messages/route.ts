import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import User from '@/models/User';
import { canAccessProject } from '@/lib/access';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const mockUserId = request.headers.get('x-user-id');

  if (!mockUserId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
  }

  await connectToDatabase();
  const user = await User.findById(mockUserId);
  const conversation = await Conversation.findById(params.id);

  if (!user || !conversation || !canAccessProject(user, conversation.projectId.toString())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const messages = await Message.find({ conversationId: params.id }).sort({ createdAt: 1 });
  return NextResponse.json(messages);
}
