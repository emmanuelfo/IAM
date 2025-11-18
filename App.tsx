import React, { useState, useCallback, useMemo } from 'react';
import { UserRecord, LogEntry, JMLMode, LogAction, AIRiskAnalysis, AIOffboardingAnalysis } from './types';
import { SAMPLE_USERS, DEFAULT_GROUPS } from './constants';
import UserList from './components/UserList';
import ControlPanel from './components/ControlPanel';
import ResultsLog from './components/ResultsLog';
import { ShieldCheckIcon, SparklesIcon } from './components/icons';
import { GoogleGenAI, Type } from "@google/genai";


const App: React.FC = () => {
    const [users, setUsers] = useState<UserRecord[]>(SAMPLE_USERS);
    const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [activeMode, setActiveMode] = useState<JMLMode>(JMLMode.Joiner);
    const [departmentFilter, setDepartmentFilter] = useState<string>('All');
    const [isAILoading, setIsAILoading] = useState<boolean>(false);
    
    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY as string }), []);

    const addLog = useCallback((action: LogAction, message: string, details?: Record<string, any>) => {
        const newLog: LogEntry = {
            id: `${Date.now()}-${Math.random()}`,
            action,
            timestamp: new Date().toLocaleTimeString(),
            message,
            details,
        };
        setLogs(prevLogs => [newLog, ...prevLogs]);
    }, []);

    const handleSelectUser = useCallback((user: UserRecord) => {
        setSelectedUser(user);
        if (activeMode === JMLMode.Joiner) {
            setActiveMode(JMLMode.Mover);
        }
    }, [activeMode]);
    
    const handleJoiner = useCallback((newUser: Omit<UserRecord, 'password' | 'groups'>, groups: string[]) => {
        if (users.some(u => u.username === newUser.username)) {
            addLog(LogAction.Info, `User ${newUser.username} already exists.`, { user: newUser.username });
            return;
        }

        const userRecord: UserRecord = { ...newUser, password: '[redacted]', groups };

        setUsers(prev => [...prev, userRecord]);
        addLog(LogAction.Create, `Creating user: ${userRecord.first_name} ${userRecord.last_name}`, { user: userRecord });
        
        groups.forEach(group => {
            addLog(LogAction.AddGroup, `Adding ${userRecord.username} to group '${group}'`, { username: userRecord.username, group });
        });
        
        setSelectedUser(null);
        setActiveMode(JMLMode.Joiner);
    }, [addLog, users]);
    
    const handleMover = useCallback((username: string, newDepartment: string, groupsToAdd: string[], groupsToRemove: string[]) => {
        setUsers(prevUsers => prevUsers.map(u => {
            if (u.username === username) {
                const newGroups = new Set(u.groups || []);
                groupsToRemove.forEach(g => newGroups.delete(g));
                groupsToAdd.forEach(g => newGroups.add(g));
                return { ...u, department: newDepartment, groups: Array.from(newGroups) };
            }
            return u;
        }));
        
        const user = users.find(u => u.username === username);
        if (user) {
            addLog(LogAction.Update, `Moving ${username} to ${newDepartment} department.`, { username, from: user.department, to: newDepartment });
            groupsToRemove.forEach(group => {
                addLog(LogAction.RemoveGroup, `Removing ${username} from group '${group}'`, { username, group });
            });
            groupsToAdd.forEach(group => {
                addLog(LogAction.AddGroup, `Adding ${username} to new group '${group}'`, { username, group });
            });
        }
        setSelectedUser(prev => prev ? { ...prev, department: newDepartment } : null);
    }, [addLog, users]);
    
    const handleLeaver = useCallback((username: string, hardDelete: boolean) => {
        const user = users.find(u => u.username === username);
        if (!user) return;
    
        addLog(LogAction.Disable, `Disabling user account for ${username}`, { username });
        (user.groups || []).forEach(group => {
            addLog(LogAction.RemoveGroup, `Removing ${username} from group '${group}'`, { username, group });
        });

        if (hardDelete) {
            addLog(LogAction.Delete, `Hard deleting user account and data for ${username}`, { username });
        }
        
        setUsers(prevUsers => prevUsers.filter(u => u.username !== username));
        setSelectedUser(null);
    }, [addLog, users]);

    // AI Handlers
    const getAIGroupSuggestions = useCallback(async (jobTitle: string, department: string): Promise<string[] | null> => {
        setIsAILoading(true);
        addLog(LogAction.AIInfo, `Requesting AI group suggestions for Job Title: ${jobTitle}`);
        try {
            const prompt = `You are an expert IAM system. Based on the user profile, suggest a list of access groups.
            Available groups: ${JSON.stringify(Object.values(DEFAULT_GROUPS).flat())}.
            User Profile: Job Title: "${jobTitle}", Department: "${department}".
            Return your response as a JSON array of strings with relevant group names from the available list. Example: ["IT-Staff", "VPN-Access"].`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const text = response.text.replace(/```json|```/g, '').trim();
            const suggestions = JSON.parse(text);
            addLog(LogAction.AIInfo, `AI suggested ${suggestions.length} groups.`, { suggestions });
            return suggestions;
        } catch (error) {
            console.error("AI Group Suggestion Error:", error);
            addLog(LogAction.Info, "Failed to get AI suggestions.", { error });
            return null;
        } finally {
            setIsAILoading(false);
        }
    }, [ai, addLog]);

    const getAIRiskAnalysis = useCallback(async (user: UserRecord, newDepartment: string): Promise<AIRiskAnalysis | null> => {
        setIsAILoading(true);
        addLog(LogAction.AIInfo, `Requesting AI risk analysis for moving ${user.username} to ${newDepartment}`);
         try {
             const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Analyze the risk of an employee department change. User: ${user.username}, Current Dept: ${user.department}, New Dept: ${newDepartment}, Current Groups: ${JSON.stringify(user.groups)}. Categorize risk as 'Low', 'Medium', or 'High', provide a brief justification, and suggest groups to add/remove based on these defaults: ${JSON.stringify(DEFAULT_GROUPS)}.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                            justification: { type: Type.STRING },
                            groupsToAdd: { type: Type.ARRAY, items: { type: Type.STRING } },
                            groupsToRemove: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                    },
                },
            });
            const analysis = JSON.parse(response.text);
            addLog(LogAction.AIInfo, `AI analysis complete for ${user.username}. Risk: ${analysis.riskLevel}`, { analysis });
            return analysis;
        } catch (error) {
            console.error("AI Risk Analysis Error:", error);
            addLog(LogAction.Info, "Failed to get AI risk analysis.", { error });
            return null;
        } finally {
            setIsAILoading(false);
        }
    }, [ai, addLog]);

    const onGetAIOffboardingAnalysis = useCallback(async (user: UserRecord): Promise<AIOffboardingAnalysis | null> => {
         setIsAILoading(true);
        addLog(LogAction.AIInfo, `Requesting AI offboarding analysis for ${user.username}`);
         try {
             const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `An offboarding request is for user '${user.username}' with groups: ${JSON.stringify(user.groups)}. Provide a brief confirmation message for a security log, summarizing what access will be revoked.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            summary: { type: Type.STRING, description: "A brief summary of the offboarding impact." },
                        },
                    },
                },
            });
            const analysis = JSON.parse(response.text);
            addLog(LogAction.AIInfo, `AI offboarding summary generated for ${user.username}.`, { analysis });
            return analysis;
        } catch (error) {
            console.error("AI Offboarding Analysis Error:", error);
            addLog(LogAction.Info, "Failed to get AI offboarding analysis.", { error });
            return null;
        } finally {
            setIsAILoading(false);
        }
    }, [ai, addLog]);


    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8 flex flex-col">
            <header className="mb-6">
                <h1 className="text-3xl sm:text-4xl font-bold text-center flex items-center justify-center gap-3">
                    <SparklesIcon className="w-8 h-8 text-brand-ai"/> AI-Powered IAM JML Simulator
                </h1>
                <div className="mt-2 flex items-center justify-center gap-2 text-brand-light">
                    <ShieldCheckIcon className="w-5 h-5 text-brand-success"/>
                    <span className="font-semibold text-brand-success">DRY RUN MODE:</span>
                    <span>No real changes will be made.</span>
                </div>
            </header>
            
            <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <div className="lg:col-span-1 h-[60vh] lg:h-auto">
                    <UserList 
                        users={users}
                        selectedUser={selectedUser}
                        onSelectUser={handleSelectUser}
                        departmentFilter={departmentFilter}
                        onSetDepartmentFilter={setDepartmentFilter}
                    />
                </div>
                <div className="lg:col-span-1 h-[60vh] lg:h-auto">
                    <ControlPanel
                        activeMode={activeMode}
                        setActiveMode={setActiveMode}
                        selectedUser={selectedUser}
                        onJoiner={handleJoiner}
                        onMover={handleMover}
                        onLeaver={handleLeaver}
                        isAILoading={isAILoading}
                        onGetAIGroupSuggestions={getAIGroupSuggestions}
                        onGetAIRiskAnalysis={getAIRiskAnalysis}
                        onGetAIOffboardingAnalysis={onGetAIOffboardingAnalysis}
                    />
                </div>
                <div className="lg:col-span-1 h-[60vh] lg:h-auto">
                    <ResultsLog logs={logs} onClearLogs={() => setLogs([])}/>
                </div>
            </main>
        </div>
    );
};

export default App;
