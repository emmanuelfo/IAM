import React from 'react';
import { LogEntry, LogAction } from '../types';
import { CodeBracketIcon } from './icons';

interface ResultsLogProps {
  logs: LogEntry[];
  onClearLogs: () => void;
}

const getActionStyles = (action: LogAction) => {
    switch (action) {
        case LogAction.Create:
        case LogAction.AddGroup:
            return { bg: 'bg-brand-success/20', border: 'border-brand-success', text: 'text-brand-success' };
        case LogAction.Update:
            return { bg: 'bg-brand-warning/20', border: 'border-brand-warning', text: 'text-brand-warning' };
        case LogAction.Disable:
        case LogAction.Delete:
        case LogAction.RemoveGroup:
            return { bg: 'bg-brand-danger/20', border: 'border-brand-danger', text: 'text-brand-danger' };
        case LogAction.AIInfo:
            return { bg: 'bg-brand-ai/20', border: 'border-brand-ai', text: 'text-brand-ai' };
        default:
            return { bg: 'bg-brand-accent/20', border: 'border-brand-accent', text: 'text-brand-light' };
    }
};

const LogItem: React.FC<{ log: LogEntry }> = ({ log }) => {
    const styles = getActionStyles(log.action);

    return (
        <li className={`p-3 rounded-md border-l-4 ${styles.bg} ${styles.border}`}>
            <div className="flex justify-between items-center">
                <span className={`font-bold uppercase text-sm ${styles.text}`}>{log.action.replace(/_/g, ' ')}</span>
                <span className="text-xs text-brand-light font-mono">{log.timestamp}</span>
            </div>
            <p className="mt-1 text-sm text-brand-text">{log.message}</p>
            {log.details && (
                <pre className="mt-2 p-2 bg-brand-primary/50 rounded-md text-xs font-mono overflow-x-auto">
                    {JSON.stringify(log.details, null, 2)}
                </pre>
            )}
        </li>
    );
};

const ResultsLog: React.FC<ResultsLogProps> = ({ logs, onClearLogs }) => {
  return (
    <div className="bg-brand-secondary rounded-lg shadow-lg flex flex-col h-full">
      <div className="p-4 border-b border-brand-accent flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <CodeBracketIcon className="w-6 h-6 text-brand-light" />
          Operation Log
        </h2>
        <button 
          onClick={onClearLogs}
          className="text-sm bg-brand-accent hover:bg-brand-danger px-3 py-1 rounded-md transition-colors"
        >
          Clear
        </button>
      </div>
      <div className="overflow-y-auto flex-grow p-4">
        {logs.length > 0 ? (
          <ul className="space-y-3">
            {logs.map(log => <LogItem key={log.id} log={log} />)}
          </ul>
        ) : (
          <div className="text-center p-10 text-brand-light flex flex-col items-center justify-center h-full">
             <p>No operations have been performed yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsLog;
