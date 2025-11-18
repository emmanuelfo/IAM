export interface UserRecord {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    password?: string;
    department: string;
    job_title?: string;
    groups?: string[];
}

export enum JMLMode {
    Joiner = 'Joiner',
    Mover = 'Mover',
    Leaver = 'Leaver',
    AI = 'AI Assistant',
}

export enum LogAction {
    Create = 'create_user',
    Update = 'update_user',
    Disable = 'disable_user',
    Delete = 'delete_user',
    AddGroup = 'add_group',
    RemoveGroup = 'remove_group',
    Info = 'info',
    AIInfo = 'ai_info',
}

export interface LogEntry {
    id: string;
    action: LogAction;
    timestamp: string;
    message: string;
    details?: Record<string, any>;
}

export interface AIRiskAnalysis {
  riskLevel: 'Low' | 'Medium' | 'High';
  justification: string;
  groupsToAdd: string[];
  groupsToRemove: string[];
}

export interface AIOffboardingAnalysis {
    summary: string;
}
