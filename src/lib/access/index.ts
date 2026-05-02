import { IUser } from '@/models/User';

export const isAdmin = (user: any): boolean => {
  return user.role === 'admin';
};

export const canAccessProject = (user: any, projectId: string): boolean => {
  // Tenant Isolation check: User must be associated with the requested project
  if (!user || !user.projectId) return false;
  
  const userProjectId = typeof user.projectId === 'object' ? user.projectId._id.toString() : user.projectId.toString();
  return userProjectId === projectId.toString();
};

export const canViewDashboard = (user: any, projectId: string): boolean => {
  return isAdmin(user) && canAccessProject(user, projectId);
};

export const canAccessConversation = (user: any, projectId: string): boolean => {
  return canAccessProject(user, projectId);
};

export const canManageSettings = (user: any, projectId: string): boolean => {
  return isAdmin(user) && canAccessProject(user, projectId);
};
