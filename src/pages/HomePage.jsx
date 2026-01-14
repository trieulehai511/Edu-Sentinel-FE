import React, { useMemo } from 'react';
import StudentDashboard from './StudentDashboard';
import GuardianDashboard from './GuardianDashboard';
import { parseJwt } from '../utils/auth';
import { Result, Button } from 'antd';

function HomePage({ token, onLogout }) {

  const role = useMemo(() => {
    if (!token) return null;
    const decoded = parseJwt(token);
    return decoded ? decoded.scope : null;
  }, [token]);

  if (role === 'SUPERVISE') {
    return <GuardianDashboard token={token} onLogout={onLogout} />;
  }

  if (role === 'STUDENT') {
    return <StudentDashboard token={token} onLogout={onLogout} />;
  }

  // Fallback if role is unknown or not set
  return (
    <StudentDashboard token={token} onLogout={onLogout} />
    // Alternatively show an error or a generic view
    //But strictly speaking, if role is missing, Student view is safer or Error.
  );
}

export default HomePage;