import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import TermsPage from './pages/TermsPage'
import LoginPage from './pages/Auth/Login'
import SignupPage from './pages/Auth/Signup'
import PasswordRecovery from './pages/Auth/PasswordRecovery'
import HomeDashboard from './pages/Home/HomeDashboard'
import SessionDetail from './pages/User/SessionDetail'
import TestDashboard from './pages/Test/TestDashboard'
import TestMode from './pages/Test/TestMode'
import TestResult from './pages/Test/TestResult'
import CoreSubjectsDashboard from './pages/Core/CoreSubjectsDashboard'
import EditProfile from './pages/EditProfile'
import GuestRoute from './routes/GuestRoute'
import PrivateRoute from './routes/PrivateRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route path="/forgot-password" element={<PasswordRecovery key="forgot" />} />
      <Route path="/reset-password" element={<PasswordRecovery key="reset" reset />} />

      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<HomeDashboard />} />
        <Route path="/session/:id" element={<SessionDetail />} />
        <Route path="/test" element={<TestDashboard />} />
        <Route path="/session/:sessionId/test" element={<TestMode />} />
        <Route path="/test/:attemptId/result" element={<TestResult />} />
        <Route path="/core" element={<CoreSubjectsDashboard />} />
        <Route path="/profile/edit" element={<EditProfile />} />
      </Route>
    </Routes>
  )
}

export default App
