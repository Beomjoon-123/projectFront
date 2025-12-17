import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import PublicLayout from "./layouts/PublicLayout";
import AnalysisLayout from "./layouts/AnalysisLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import LoginModal from "./components/LoginModal";
import Home from "./pages/Home";
import SignupPage from "./pages/SignupPage";
import AnalysisPage from "./pages/AnalysisPage";
import PublicBoardPage from "./pages/PublicBoardPage";
import HistoryDrawer from "./components/HistoryDrawer";

function App() {
  const [loginOpen, setLoginOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const open = () => setLoginOpen(true);
    window.addEventListener("auth:required", open);
    return () => window.removeEventListener("auth:required", open);
  }, []);

  return (
    <>
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        redirectPath={location.pathname}
      />
      <HistoryDrawer headerHeight={64} />

      <Routes>
        {/* 🔓 공개 영역 */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/public" element={<PublicBoardPage />} />
        </Route>

        {/* 🔐 분석 영역 (로그인 필요) */}
        <Route
          path="/analysis"
          element={
            <ProtectedRoute>
              <AnalysisLayout />
            </ProtectedRoute>
          }
        >
          <Route path=":id" element={<AnalysisPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
