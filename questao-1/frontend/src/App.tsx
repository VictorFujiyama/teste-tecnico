import { Navigate, Route, Routes } from 'react-router-dom';
import Accounts from './pages/Accounts/Accounts';

function App() {
  return (
    <Routes>
      <Route path="/contas" element={<Accounts />} />
      <Route path="*" element={<Navigate to="/contas" replace />} />
    </Routes>
  );
}

export default App;
