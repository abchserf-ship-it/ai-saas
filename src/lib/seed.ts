import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import mongoose from 'mongoose';
import connectToDatabase from './db';
import Project from '../models/Project';
import User from '../models/User';
import DashboardConfig from '../models/DashboardConfig';
import ProductInstance from '../models/ProductInstance';

async function seed() {
  await connectToDatabase();

  // Clean up
  await Project.deleteMany({});
  await User.deleteMany({});
  await DashboardConfig.deleteMany({});
  await ProductInstance.deleteMany({});

  // 1. Create Project
  const project = await Project.create({
    name: 'Acme Corp',
    slug: 'acme-corp',
    integrations: { shopify: true, crm: true }
  });

  // 2. Create Users
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@acme.com',
    role: 'admin',
    projectId: project._id
  });

  const member = await User.create({
    name: 'Member User',
    email: 'member@acme.com',
    role: 'member',
    projectId: project._id
  });

  // 3. Create Product Instance
  const instance = await ProductInstance.create({
    projectId: project._id,
    nameSpace: 'support-bot',
    productType: 'AI_ASSISTANT'
  });

  // 4. Create Dashboard Config
  await DashboardConfig.create({
    projectId: project._id,
    sections: [
      {
        type: 'stats',
        title: 'Business Overview',
        widgets: ['SHOPIFY_STATS', 'CRM_SUMMARY'],
        order: 1
      },
      {
        type: 'chat',
        title: 'Customer Support AI',
        widgets: ['CHAT_WIDGET'],
        order: 2
      }
    ]
  });

  console.log('Seed completed successfully!');
  console.log('Admin ID:', admin._id);
  console.log('Member ID:', member._id);
  console.log('Project ID:', project._id);
  console.log('Instance ID:', instance._id);

  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
