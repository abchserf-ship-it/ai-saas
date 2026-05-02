import connectToDatabase from '@/lib/db';
import Project from '@/models/Project';
import Message from '@/models/Message';

export class AIService {
  static async generateReply(userId: string, projectId: string, conversationId: string, userMessage: string) {
    await connectToDatabase();

    // 1. Fetch Project & Integrations (TENANT ISOLATION)
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project context not found');

    const thinkingSteps = [];

    // 2. Integration Check & Mock Data Injection (BUSINESS LOGIC LAYER)
    let context = '';
    
    thinkingSteps.push('Authenticating tenant context...');
    thinkingSteps.push('Verifying active integrations...');
    
    if (project.integrations.shopify) {
      thinkingSteps.push('Accessing Shopify Order API...');
      context += '[SHOPIFY DATA: Found 3 orders for current user. Total value: $450. Status: Shipped]\n';
    } else {
      thinkingSteps.push('Shopify access disabled by Admin. Gating order data.');
    }

    if (project.integrations.crm) {
      thinkingSteps.push('Accessing CRM Customer Profile...');
      context += '[CRM DATA: Customer loyalty level: PLATINUM. Account health: EXCELLENT]\n';
    } else {
      thinkingSteps.push('CRM access disabled by Admin. Gating profile data.');
    }

    // 3. Construct System Prompt (STRICT GATING - SECURITY REQUIREMENT)
    const systemPrompt = `You are a professional AI Assistant for ${project.name}. 
    Active Integrations: ${JSON.stringify(project.integrations)}.
    
    CRITICAL SECURITY RULES:
    1. If an integration (Shopify/CRM) is false, you MUST NOT answer questions about that domain.
    2. If Shopify is OFF, and user asks about orders, you must say: "Shopify integration is currently disabled by your Administrator."
    3. Use the provided context ONLY if the corresponding integration is enabled.
    
    Context: ${context}`;

    thinkingSteps.push('Analyzing query against enabled data sources...');
    thinkingSteps.push('Generating integration-aware response...');

    // 4. Mock AI API Call (Simulation)
    let aiResponse = `I am the AI Assistant for ${project.name}. `;
    
    const lowerMessage = userMessage.toLowerCase();

    // Logic for Shopify Gating
    if (lowerMessage.includes('order') || lowerMessage.includes('sales') || lowerMessage.includes('revenue')) {
      if (project.integrations.shopify) {
        aiResponse = "I can see your latest Shopify data. You have 3 active orders, and your revenue is tracking at $450 this period. Your account is in good standing.";
      } else {
        aiResponse = "I apologize, but I cannot access order or sales data because the Shopify integration is currently disabled by your Admin.";
      }
    } 
    // Logic for CRM Gating
    else if (lowerMessage.includes('customer') || lowerMessage.includes('profile') || lowerMessage.includes('loyalty')) {
      if (project.integrations.crm) {
        aiResponse = "I've pulled your CRM data. You are a Platinum-tier customer with excellent account health. How can I assist you further?";
      } else {
        aiResponse = "I'm sorry, I don't have access to customer loyalty or profile information as the CRM integration is turned off.";
      }
    }
    else {
      aiResponse += `I'm ready to help with any general inquiries for ${project.name}.`;
    }

    // 5. Persistence (DATA LAYER)
    const botMessage = await Message.create({
      conversationId,
      role: 'assistant',
      content: aiResponse
    });

    return {
      _id: botMessage._id,
      content: aiResponse,
      role: 'assistant',
      thinkingSteps // Return the steps to the UI for the loader
    };
  }
}
