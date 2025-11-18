import React from 'react';
import { UserRecord, JMLMode, AIRiskAnalysis, AIOffboardingAnalysis } from '../types';
// FIX: Import DEFAULT_GROUPS to resolve reference errors.
import { DEPARTMENTS, DEFAULT_GROUPS } from '../constants';
import { UserPlusIcon, ArrowPathIcon, UserMinusIcon, SparklesIcon } from './icons';

interface ControlPanelProps {
    activeMode: JMLMode;
    setActiveMode: (mode: JMLMode) => void;
    selectedUser: UserRecord | null;
    onJoiner: (user: Omit<UserRecord, 'password' | 'groups'>, groups: string[]) => void;
    onMover: (username: string, newDepartment: string, groupsToAdd: string[], groupsToRemove: string[]) => void;
    onLeaver: (username: string, hardDelete: boolean) => void;
    // AI Props
    isAILoading: boolean;
    onGetAIGroupSuggestions: (jobTitle: string, department: string) => Promise<string[] | null>;
    onGetAIRiskAnalysis: (user: UserRecord, newDepartment: string) => Promise<AIRiskAnalysis | null>;
    onGetAIOffboardingAnalysis: (user: UserRecord) => Promise<AIOffboardingAnalysis | null>;
}

const JoinerForm: React.FC<{ 
    onJoiner: (user: Omit<UserRecord, 'password' | 'groups'>, groups: string[]) => void,
    isAILoading: boolean,
    onGetAIGroupSuggestions: (jobTitle: string, department: string) => Promise<string[] | null>
}> = ({ onJoiner, isAILoading, onGetAIGroupSuggestions }) => {
    const [formData, setFormData] = React.useState({
        first_name: '',
        last_name: '',
        email: '',
        username: '',
        job_title: '',
        department: DEPARTMENTS[0],
    });
    const [suggestedGroups, setSuggestedGroups] = React.useState<string[]>([]);
    const [selectedGroups, setSelectedGroups] = React.useState<Set<string>>(new Set());

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGroupToggle = (group: string) => {
        setSelectedGroups(prev => {
            const newSet = new Set(prev);
            if (newSet.has(group)) {
                newSet.delete(group);
            } else {
                newSet.add(group);
            }
            return newSet;
        });
    };
    
    const handleGetSuggestions = async () => {
        if (!formData.job_title || !formData.department) return;
        const suggestions = await onGetAIGroupSuggestions(formData.job_title, formData.department);
        if (suggestions) {
            setSuggestedGroups(suggestions);
            setSelectedGroups(new Set(suggestions));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { job_title, ...user } = formData;
        if (Object.values(user).every(val => (val as string).trim() !== '')) {
            onJoiner({ ...formData }, Array.from(selectedGroups));
            setFormData({ first_name: '', last_name: '', email: '', username: '', job_title: '', department: DEPARTMENTS[0] });
            setSuggestedGroups([]);
            setSelectedGroups(new Set());
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-lg font-semibold text-brand-light">New Employee Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} placeholder="First Name" className="bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required />
                <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Last Name" className="bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required />
            </div>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" className="w-full bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required />
            <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Username" className="w-full bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="job_title" value={formData.job_title} onChange={handleChange} placeholder="Job Title (for AI)" className="bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required />
                <select name="department" value={formData.department} onChange={handleChange} className="w-full bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none" required>
                    {DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
            </div>

            {suggestedGroups.length > 0 && (
                <div className="space-y-2 p-3 bg-brand-primary rounded-md">
                    <h4 className="font-semibold text-brand-light">AI Suggested Groups:</h4>
                    <div className="flex flex-wrap gap-2">
                        {suggestedGroups.map(group => (
                             <label key={group} className="flex items-center gap-2 text-sm bg-brand-accent p-2 rounded-md cursor-pointer">
                                <input type="checkbox" checked={selectedGroups.has(group)} onChange={() => handleGroupToggle(group)} className="form-checkbox h-4 w-4 rounded bg-brand-primary border-brand-light text-brand-ai focus:ring-brand-ai" />
                                {group}
                            </label>
                        ))}
                    </div>
                </div>
            )}
            
            <button type="button" onClick={handleGetSuggestions} disabled={isAILoading || !formData.job_title} className="w-full bg-brand-ai hover:bg-brand-ai/80 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed">
                <SparklesIcon /> {isAILoading ? 'Analyzing...' : 'Get AI Group Suggestions'}
            </button>
            <button type="submit" className="w-full bg-brand-success hover:bg-brand-success/80 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2">
                <UserPlusIcon /> Create User
            </button>
        </form>
    );
};

const MoverForm: React.FC<{ user: UserRecord; onMover: (username: string, newDept: string, groupsToAdd: string[], groupsToRemove: string[]) => void }> = ({ user, onMover }) => {
    const [newDepartment, setNewDepartment] = React.useState(user.department);
    
    React.useEffect(() => {
        setNewDepartment(user.department);
    }, [user]);

    const handleMove = () => {
        if (newDepartment !== user.department) {
            const groupsToAdd = DEFAULT_GROUPS[newDepartment] || [];
            const groupsToRemove = user.groups?.filter(g => (DEFAULT_GROUPS[user.department] || []).includes(g)) || [];
            onMover(user.username, newDepartment, groupsToAdd, groupsToRemove);
        }
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-brand-light">Move Employee</h3>
            <div className="bg-brand-primary p-4 rounded-md border border-brand-accent">
                <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
                <p><strong>Username:</strong> <span className="font-mono">{user.username}</span></p>
                <p><strong>Current Department:</strong> {user.department}</p>
            </div>
            <div>
                <label htmlFor="newDepartment" className="block text-sm font-medium text-brand-light mb-1">New Department</label>
                <select id="newDepartment" value={newDepartment} onChange={e => setNewDepartment(e.target.value)} className="w-full bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none">
                     {DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
            </div>
            <button onClick={handleMove} disabled={newDepartment === user.department} className="w-full bg-brand-warning hover:bg-brand-warning/80 text-black font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed">
                <ArrowPathIcon /> Move User
            </button>
        </div>
    );
};

const LeaverForm: React.FC<{ user: UserRecord; onLeaver: (username: string, hardDelete: boolean) => void }> = ({ user, onLeaver }) => {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-brand-light">Offboard Employee</h3>
            <div className="bg-brand-primary p-4 rounded-md border border-brand-accent">
                <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
                <p><strong>Username:</strong> <span className="font-mono">{user.username}</span></p>
                <p><strong>Department:</strong> {user.department}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button onClick={() => onLeaver(user.username, false)} className="w-full bg-brand-warning hover:bg-brand-warning/80 text-black font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2">
                    <UserMinusIcon /> Disable User
                </button>
                <button onClick={() => onLeaver(user.username, true)} className="w-full bg-brand-danger hover:bg-brand-danger/80 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2">
                    <UserMinusIcon /> Hard Delete User
                </button>
            </div>
        </div>
    );
};

const AIForm: React.FC<{ 
    user: UserRecord, 
    isAILoading: boolean,
    onGetAIRiskAnalysis: (user: UserRecord, newDepartment: string) => Promise<AIRiskAnalysis | null>,
    onGetAIOffboardingAnalysis: (user: UserRecord) => Promise<AIOffboardingAnalysis | null>
}> = ({ user, isAILoading, onGetAIRiskAnalysis, onGetAIOffboardingAnalysis }) => {
    const [newDepartment, setNewDepartment] = React.useState(user.department);
    const [riskAnalysis, setRiskAnalysis] = React.useState<AIRiskAnalysis | null>(null);
    const [offboardAnalysis, setOffboardAnalysis] = React.useState<AIOffboardingAnalysis | null>(null);

    React.useEffect(() => {
        setNewDepartment(user.department);
        setRiskAnalysis(null);
        setOffboardAnalysis(null);
    }, [user]);

    const handleAnalyzeMove = async () => {
        if (newDepartment === user.department) return;
        const result = await onGetAIRiskAnalysis(user, newDepartment);
        setRiskAnalysis(result);
        setOffboardAnalysis(null);
    };
    
    const handleAnalyzeOffboarding = async () => {
        const result = await onGetAIOffboardingAnalysis(user);
        setOffboardAnalysis(result);
        setRiskAnalysis(null);
    }
    
    const riskStyles = {
        'Low': 'bg-brand-success/20 text-brand-success',
        'Medium': 'bg-brand-warning/20 text-brand-warning',
        'High': 'bg-brand-danger/20 text-brand-danger',
    };

    return (
        <div className="space-y-4">
             <h3 className="text-lg font-semibold text-brand-light flex items-center gap-2"><SparklesIcon className="text-brand-ai"/> AI Assistant</h3>
             <div className="bg-brand-primary p-4 rounded-md border border-brand-accent">
                <p><strong>Selected User:</strong> {user.first_name} {user.last_name} (<span className="font-mono">{user.username}</span>)</p>
            </div>

            {/* Mover Analysis */}
            <div className="p-4 border border-brand-accent rounded-md space-y-3">
                <h4 className="font-semibold text-brand-light">Analyze Department Move</h4>
                <select value={newDepartment} onChange={e => setNewDepartment(e.target.value)} className="w-full bg-brand-primary p-2 rounded-md border border-brand-accent focus:ring-2 focus:ring-brand-light focus:outline-none">
                     {DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
                <button onClick={handleAnalyzeMove} disabled={isAILoading || newDepartment === user.department} className="w-full bg-brand-ai hover:bg-brand-ai/80 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed">
                    <SparklesIcon/> {isAILoading ? 'Analyzing...' : 'Analyze Move Risk'}
                </button>
            </div>

             {/* Leaver Analysis */}
            <div className="p-4 border border-brand-accent rounded-md space-y-3">
                <h4 className="font-semibold text-brand-light">Analyze Offboarding</h4>
                <button onClick={handleAnalyzeOffboarding} disabled={isAILoading} className="w-full bg-brand-ai hover:bg-brand-ai/80 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 disabled:bg-gray-500 disabled:cursor-not-allowed">
                    <SparklesIcon/> {isAILoading ? 'Analyzing...' : 'Analyze Offboarding Impact'}
                </button>
            </div>

            {isAILoading && <p className="text-center text-brand-light">AI is thinking...</p>}
            
            {riskAnalysis && (
                <div className="p-4 bg-brand-primary rounded-md space-y-2 animate-fade-in">
                    <h4 className="font-bold">AI Risk Analysis Result:</h4>
                    <p><strong>Risk Level:</strong> <span className={`px-2 py-1 rounded-md text-sm font-bold ${riskStyles[riskAnalysis.riskLevel]}`}>{riskAnalysis.riskLevel}</span></p>
                    <p><strong>Justification:</strong> {riskAnalysis.justification}</p>
                    {riskAnalysis.groupsToAdd.length > 0 && <p><strong>Groups to Add:</strong> {riskAnalysis.groupsToAdd.join(', ')}</p>}
                    {riskAnalysis.groupsToRemove.length > 0 && <p><strong>Groups to Remove:</strong> {riskAnalysis.groupsToRemove.join(', ')}</p>}
                </div>
            )}
             {offboardAnalysis && (
                <div className="p-4 bg-brand-primary rounded-md space-y-2 animate-fade-in">
                    <h4 className="font-bold">AI Offboarding Summary:</h4>
                    <p>{offboardAnalysis.summary}</p>
                </div>
            )}
        </div>
    );
};

const Placeholder: React.FC<{ mode: JMLMode }> = ({ mode }) => {
    const icons: Record<JMLMode, React.ReactNode> = {
        [JMLMode.Mover]: <ArrowPathIcon />,
        [JMLMode.Leaver]: <UserMinusIcon />,
        [JMLMode.AI]: <SparklesIcon />,
        [JMLMode.Joiner]: <></>,
    };
    return (
        <div className="text-center p-10 text-brand-light flex flex-col items-center justify-center h-full">
            <div className="w-16 h-16 mb-4">{icons[mode]}</div>
            <h3 className="text-lg font-semibold">Select an Employee</h3>
            <p>Please select an employee from the list to perform a '{mode}' action.</p>
        </div>
    );
};


const ControlPanel: React.FC<ControlPanelProps> = (props) => {
    const { activeMode, setActiveMode, selectedUser, onJoiner, onMover, onLeaver, isAILoading, onGetAIGroupSuggestions, onGetAIRiskAnalysis, onGetAIOffboardingAnalysis } = props;

    const renderContent = () => {
        switch (activeMode) {
            case JMLMode.Joiner:
                return <JoinerForm onJoiner={onJoiner} isAILoading={isAILoading} onGetAIGroupSuggestions={onGetAIGroupSuggestions} />;
            case JMLMode.Mover:
                return selectedUser ? <MoverForm user={selectedUser} onMover={onMover} /> : <Placeholder mode={JMLMode.Mover} />;
            case JMLMode.Leaver:
                return selectedUser ? <LeaverForm user={selectedUser} onLeaver={onLeaver} /> : <Placeholder mode={JMLMode.Leaver} />;
            case JMLMode.AI:
                 return selectedUser ? <AIForm user={selectedUser} isAILoading={isAILoading} onGetAIRiskAnalysis={onGetAIRiskAnalysis} onGetAIOffboardingAnalysis={onGetAIOffboardingAnalysis} /> : <Placeholder mode={JMLMode.AI} />;
            default:
                return null;
        }
    };
    
    const tabs = [
        { mode: JMLMode.Joiner, icon: <UserPlusIcon className="w-5 h-5" />, label: 'Joiner' },
        { mode: JMLMode.Mover, icon: <ArrowPathIcon className="w-5 h-5" />, label: 'Mover' },
        { mode: JMLMode.Leaver, icon: <UserMinusIcon className="w-5 h-5" />, label: 'Leaver' },
        { mode: JMLMode.AI, icon: <SparklesIcon className="w-5 h-5" />, label: 'AI Assistant' },
    ];

    return (
        <div className="bg-brand-secondary rounded-lg shadow-lg flex flex-col h-full">
            <div className="flex border-b border-brand-accent">
                {tabs.map(({mode, icon, label}) => (
                    <button
                        key={mode}
                        onClick={() => setActiveMode(mode)}
                        className={`flex-1 p-4 font-semibold transition-colors flex items-center justify-center gap-2 ${activeMode === mode ? 'bg-brand-accent text-brand-text' : 'text-brand-light hover:bg-brand-accent/50'} ${mode === JMLMode.AI && 'text-brand-ai'}`}
                    >
                        {icon}
                        {label}
                    </button>
                ))}
            </div>
            <div className="p-6 overflow-y-auto flex-grow">
                {renderContent()}
            </div>
        </div>
    );
};

export default ControlPanel;