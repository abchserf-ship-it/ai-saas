import { NextResponse } from 'next/server';
import { AIService } from '@/lib/services/AIService';
import { canAccessConversation } from '@/lib/access';
import { chatRequestSchema } from '@/validators';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import Message from '@/models/Message';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mockUserId = request.headers.get('x-user-id');

    // LAYER 3: VALIDATION (ZOD)
    const validated = chatRequestSchema.parse(body);

    await connectToDatabase();
    const user = await User.findById(mockUserId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // LAYER 1: ACCESS CHECK
    if (!canAccessConversation(user, validated.projectId)) {
      return NextResponse.json({ error: 'Tenant isolation violation' }, { status: 403 });
    }

    // PERSIST USER MESSAGE
    await Message.create({
      conversationId: validated.conversationId,
      role: 'user',
      content: validated.message
    });

    // LAYER 2: SERVICE CALL
    const aiResponse = await AIService.generateReply(
      user._id as string,
      validated.projectId,
      validated.conversationId,
      validated.message
    );

    return NextResponse.json(aiResponse);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
