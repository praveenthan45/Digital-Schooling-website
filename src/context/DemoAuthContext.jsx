import { createContext, useContext, useState } from 'react';
import { DEMO_USERS } from '@/mockData/dashboardsData';

const DemoAuthContext = createContext(null);

export function DemoAuthProvider({ children }) {
  const [role, setRole] = useState('student');

  const user = DEMO_USERS[role] || DEMO_USERS.student;

  const loginAs = (nextRole) => {
    if (DEMO_USERS[nextRole]) {
      setRole(nextRole);
    }
  };

  return (
    <DemoAuthContext.Provider value={{ role, user, loginAs }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const ctx = useContext(DemoAuthContext);
  if (!ctx) {
    throw new Error('useDemoAuth must be used inside DemoAuthProvider');
  }
  return ctx;
}
