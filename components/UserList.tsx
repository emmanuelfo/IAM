import React from 'react';
import { UserRecord } from '../types';
import { DEPARTMENTS } from '../constants';
import { UsersIcon } from './icons';

interface UserListProps {
  users: UserRecord[];
  selectedUser: UserRecord | null;
  onSelectUser: (user: UserRecord) => void;
  departmentFilter: string;
  onSetDepartmentFilter: (department: string) => void;
}

const UserList: React.FC<UserListProps> = ({ users, selectedUser, onSelectUser, departmentFilter, onSetDepartmentFilter }) => {
  const filteredUsers = departmentFilter === 'All'
    ? users
    : users.filter(u => u.department === departmentFilter);

  return (
    <div className="bg-brand-secondary rounded-lg shadow-lg flex flex-col h-full">
      <div className="p-4 border-b border-brand-accent">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <UsersIcon className="w-6 h-6 text-brand-light" />
          Employee Directory
        </h2>
        <p className="text-sm text-brand-light">Select a user to manage.</p>
      </div>

      <div className="p-4 border-b border-brand-accent">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onSetDepartmentFilter('All')}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${departmentFilter === 'All' ? 'bg-brand-light text-brand-primary font-semibold' : 'bg-brand-accent hover:bg-brand-light/50'}`}
          >
            All
          </button>
          {DEPARTMENTS.map(dept => (
            <button
              key={dept}
              onClick={() => onSetDepartmentFilter(dept)}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${departmentFilter === dept ? 'bg-brand-light text-brand-primary font-semibold' : 'bg-brand-accent hover:bg-brand-light/50'}`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>
      
      <div className="overflow-y-auto flex-grow p-2">
        {filteredUsers.length > 0 ? (
          <ul className="space-y-2">
            {filteredUsers.map(user => (
              <li key={user.username}>
                <button
                  onClick={() => onSelectUser(user)}
                  className={`w-full text-left p-3 rounded-md transition-all duration-200 flex items-center gap-4 ${selectedUser?.username === user.username ? 'bg-brand-accent shadow-md ring-2 ring-brand-light' : 'hover:bg-brand-accent/50'}`}
                >
                  <div className="w-10 h-10 rounded-full bg-brand-light flex-shrink-0 flex items-center justify-center text-brand-primary font-bold text-lg">
                    {user.first_name.charAt(0)}{user.last_name.charAt(0)}
                  </div>
                  <div className="flex-grow">
                    <p className="font-semibold">{user.first_name} {user.last_name}</p>
                    <p className="text-sm text-brand-light">{user.job_title || user.department}</p>
                    <p className="text-xs text-brand-light/70"><span className="font-mono">{user.username}</span> &bull; {user.groups?.length || 0} groups</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : (
           <div className="text-center p-10 text-brand-light">
             <p>No users found in this department.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default UserList;
