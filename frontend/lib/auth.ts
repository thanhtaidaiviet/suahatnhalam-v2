export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'password123', // Updated to match actual db
};

export async function loginAdmin(email: string, password: string):Promise<boolean> {
  try {
    // Map shortcut username to real created email
    const actualEmail = email === 'admin' ? 'admin@suahatnhalam.com' : email;

    const apiBase = process.env.NEXT_PUBLIC_API_URL || '';
    const res = await fetch(`${apiBase}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: actualEmail, password })
    });
    
    if (res.ok) {
        const data = await res.json();
        setAdminToken(data.token); // this is the real JWT
        if (typeof window !== 'undefined') {
          localStorage.setItem('admin_role', data?.admin?.role || '');
          localStorage.setItem('admin_email', data?.admin?.email || actualEmail);
        }
        return true;
    }
    return false;
  } catch(e) {
    return false;
  }
}

export function setAdminToken(token?: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('admin_token', token || 'admin_authenticated');
  }
}

export function getAdminToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('admin_token');
  }
  return null;
}

export function clearAdminToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('admin_token');
  }
}


