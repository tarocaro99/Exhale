import { HashRouter } from 'react-router-dom';
import { DeviceFrame } from './components/DeviceFrame';
import { ToastHost } from './components/common';
import { StackNavigator } from './navigation/StackNavigator';
import { AppRoutes } from './navigation/routes';

// HashRouter: works from a static dist/ on GitHub Pages / Vercel / Home Screen without rewrites.
export default function App() {
  return (
    <HashRouter>
      <DeviceFrame>
        <StackNavigator render={(location) => <AppRoutes location={location} />} />
        <ToastHost />
      </DeviceFrame>
    </HashRouter>
  );
}
