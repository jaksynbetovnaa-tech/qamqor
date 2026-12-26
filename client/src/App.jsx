// Which page is shown for which address.
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import { Loading } from './components/Feedback.jsx';
import AuthPage from './pages/AuthPage.jsx';
import HomePage from './pages/HomePage.jsx';
import MoodPage from './pages/MoodPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import CalmPage from './pages/CalmPage.jsx';
import DoctorPage from './pages/DoctorPage.jsx';
import FamilyPage from './pages/FamilyPage.jsx';
import BodyPage from './pages/BodyPage.jsx';
import AirPage from './pages/AirPage.jsx';
import GoPage from './pages/GoPage.jsx';
import HabitsPage from './pages/HabitsPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  const { user, checking } = useAuth();
  if (checking) return <Loading />;

  // Health data is private, so a guest sees only login and registration.
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/mood" element={<MoodPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/calm" element={<CalmPage />} />
        <Route path="/doctor" element={<DoctorPage />} />
        <Route path="/family" element={<FamilyPage />} />
        <Route path="/body" element={<BodyPage />} />
        <Route path="/air" element={<AirPage />} />
        <Route path="/go" element={<GoPage />} />
        <Route path="/habits" element={<HabitsPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
