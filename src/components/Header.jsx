import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/truthify-logo.png";

export default function Header() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openLoginModal = () => {
    window.dispatchEvent(new Event("auth:required"));
  };

  const toggleHistory = () => {
    // 로그인 안 했으면 로그인 유도 (원하면 이 줄 삭제 가능)
    if (!user) return openLoginModal();
    window.dispatchEvent(new Event("history:toggle"));
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header style={{ ...styles.header, ...(scrolled ? styles.scrolled : {}) }}>
      <Link to="/" style={styles.logoWrap}>
        <img src={logo} alt="Truthify logo" style={styles.logoImg(scrolled)} />
      </Link>

      <nav style={styles.nav}>
        <Link to="/public" style={styles.board}>
          공개게시판
        </Link>

        {user ? (
          <>
            <button style={styles.logout} onClick={handleLogout}>
              로그아웃
            </button>

            <span style={styles.user}>{(user.nickname || user.loginId) + " 님"}</span>

            <button onClick={toggleHistory} style={styles.hamburger} title="내 분석 히스토리">
              ☰
            </button>
          </>
        ) : (
          <>
            <button style={styles.login} onClick={openLoginModal}>
              로그인
            </button>
            <Link to="/signup" style={styles.signup}>
              회원가입
            </Link>

            {/* (선택) 비로그인도 버튼을 보여주고 누르면 로그인 유도 */}
            <button onClick={toggleHistory} style={styles.hamburger} title="내 분석 히스토리">
              ☰
            </button>
          </>
        )}
      </nav>
    </header>
  );
}

const styles = {
  header: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    height: 64,
    padding: "0 40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    zIndex: 1000,
  },
  scrolled: {
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },
  logoWrap: { display: "flex", alignItems: "center" },
  logoImg: (scrolled) => ({
    height: scrolled ? 30 : 34,
    transition: "0.25s",
  }),
  nav: { display: "flex", alignItems: "center", gap: 12 },
  user: { fontSize: 13, fontWeight: 700 },

  hamburger: {
    border: "none",
    background: "#f1f5f9",
    cursor: "pointer",
    fontSize: 18,
    padding: "8px 10px",
    borderRadius: 999,
    border: "1px solid #e2e8f0",
  },

  logout: {
    padding: "6px 14px",
    borderRadius: 999,
    border: "none",
    background: "#ef4444",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  login: {
    padding: "6px 14px",
    borderRadius: 999,
    border: "1px solid #c7d2fe",
    background: "#fff",
    cursor: "pointer",
  },
  board: {
    padding: "6px 14px",
    borderRadius: 999,
    background: "#f1f5f9",
    color: "#334155",
    fontSize: 13,
    fontWeight: 700,
    textDecoration: "none",
    border: "1px solid #e2e8f0",
    transition: "0.2s",
  },
  signup: {
    padding: "6px 16px",
    borderRadius: 999,
    background: "linear-gradient(135deg,#2563eb,#7c3aed)",
    color: "#fff",
    fontWeight: 600,
    textDecoration: "none",
  },
};
