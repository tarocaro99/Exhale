// Route table (§10). Architect-owned.
import { Navigate, Route, Routes } from 'react-router-dom';
import type { Location } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useApp } from '../store/app';
import Auth from '../screens/Auth';
import Home from '../screens/Home';
import Stats from '../screens/Stats';
import Pods from '../screens/Pods';
import PodStatus from '../screens/PodStatus';
import Profile from '../screens/Profile';
import EditName from '../screens/EditName';
import Settings from '../screens/Settings';
import ChangePassword from '../screens/ChangePassword';

function RequireAuth({ children }: { children: ReactNode }) {
  const loggedIn = useApp((s) => s.loggedIn);
  return loggedIn ? <>{children}</> : <Navigate to="/login" replace />;
}

export function AppRoutes({ location }: { location: Location }) {
  const loggedIn = useApp((s) => s.loggedIn);
  const guard = (el: ReactNode) => <RequireAuth>{el}</RequireAuth>;
  return (
    <Routes location={location}>
      <Route path="/" element={<Navigate to={loggedIn ? '/home' : '/login'} replace />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/home" element={guard(<Home />)} />
      <Route path="/stats" element={<Navigate to="/stats/day" replace />} />
      <Route path="/stats/:range" element={guard(<Stats />)} />
      <Route path="/pods" element={guard(<Pods />)} />
      <Route path="/pods/:id" element={guard(<PodStatus />)} />
      <Route path="/profile" element={guard(<Profile />)} />
      <Route path="/profile/edit-name" element={guard(<EditName />)} />
      <Route path="/settings" element={guard(<Settings />)} />
      <Route path="/settings/password" element={guard(<ChangePassword />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
