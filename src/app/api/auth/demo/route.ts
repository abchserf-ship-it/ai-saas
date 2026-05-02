import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';

export async function GET() {
  try {
    // This call now registers all models automatically
    await connectToDatabase();
    
    const admin = await User.findOne({ role: 'admin' });
    const member = await User.findOne({ role: 'member' });

    if (!admin || !member) {
      console.warn('DEMO_AUTH: Seeded users not found in database.');
      return NextResponse.json({ 
        error: 'Demo data missing',
        suggestion: 'Please run npm run seed in your terminal.'
      }, { status: 404 });
    }

    return NextResponse.json({
      adminId: admin._id,
      memberId: member._id
    });
  } catch (error: any) {
    console.error('DEMO_AUTH_ERROR:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
