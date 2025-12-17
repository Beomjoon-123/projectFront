import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

/**
 * 인증 컨텍스트
 */
const AuthContext = createContext(null);

/**
 * Provider
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  /**
   * 🔄 현재 로그인 사용자 정보 갱신
   * - 서버 세션 기반
   * - /api/user/me 사용
   */
  const refreshUser = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/user/me", {
        withCredentials: true,
      });

      if (res.data?.resultCode === "S-1") {
        setUser(res.data.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  };

  /**
   * 🚪 로그아웃
   */
  const logout = async () => {
    try {
      await axios.post(
        "http://localhost:8080/api/user/logout",
        null,
        { withCredentials: true }
      );
    } catch (e) {
      // 로그아웃 실패해도 프론트 상태는 초기화
    } finally {
      setUser(null);
    }
  };

  /**
   * 최초 로드 시 로그인 상태 확인
   */
  useEffect(() => {
    refreshUser();
  }, []);

  /**
   * Context Value
   */
  const value = {
    user,            // 로그인 사용자 정보 (null 가능)
    loadingUser,     // 사용자 정보 로딩 중 여부
    refreshUser,     // 로그인 후/새로고침 시 호출
    logout,          // 로그아웃
    setUser,         // (필요 시 수동 세팅)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
