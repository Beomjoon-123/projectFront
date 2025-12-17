import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

export default function ProtectedRoute({ children }) {
  const { user, loadingUser } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loadingUser && !user) {
      // 🔥 로그인 필요 이벤트 발생
      window.dispatchEvent(new Event("auth:required"));
    }
  }, [loadingUser, user]);

  if (loadingUser) return null; // 로딩 중엔 아무것도 안 그림

  if (!user) {
    // 페이지 이동은 막되, URL은 유지
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return children;
}
