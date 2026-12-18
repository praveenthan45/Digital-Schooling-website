import { createContext, useContext, useState } from 'react';
import { DEMO_USERS } from '@/mockData/dashboardsData';

const DemoAuthContext = createContext(null);
const PARENT_STORAGE_KEY = 'kalvinet_parent_account';
const REGISTRY_STORAGE_KEY = 'kalvinet_registered_parents';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function makeParentId(email = '') {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) % 9000;
  }
  return `KN-PAR-${1000 + Math.abs(hash)}`;
}

export function DemoAuthProvider({ children }) {
  const [role, setRole] = useState('student');
  const [parentAccount, setParentAccount] = useState(() =>
    readJsonStorage(PARENT_STORAGE_KEY, null)
  );

  const user = DEMO_USERS[role] || DEMO_USERS.student;

  const loginAs = (nextRole) => {
    if (DEMO_USERS[nextRole]) {
      setRole(nextRole);
    }
  };

  const enrollParent = (accountData) => {
    const normalizedEmail = (accountData.email || '').trim().toLowerCase();
    const registry = readJsonStorage(REGISTRY_STORAGE_KEY, {});
    const existing = normalizedEmail ? registry[normalizedEmail] : null;

    const merged = existing && accountData.signedInDemo
      ? { ...existing, signedInDemo: true }
      : {
          ...accountData,
          parentId: existing?.parentId || accountData.parentId || makeParentId(normalizedEmail),
        };

    if (normalizedEmail) {
      registry[normalizedEmail] = merged;
      writeJsonStorage(REGISTRY_STORAGE_KEY, registry);
    }

    setParentAccount(merged);
    writeJsonStorage(PARENT_STORAGE_KEY, merged);
  };

  const logoutParent = () => {
    setParentAccount(null);
    writeJsonStorage(PARENT_STORAGE_KEY, null);
  };

  return (
    <DemoAuthContext.Provider
      value={{ role, user, loginAs, parentAccount, enrollParent, logoutParent }}
    >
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
