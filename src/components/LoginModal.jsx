import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function LoginModal() {
  const { refreshUser } = useAuth();

  const [open, setOpen] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* =========================
      헤더에서 로그인 요청 이벤트
  ========================= */
  useEffect(() => {
    const openHandler = () => setOpen(true);
    window.addEventListener("auth:required", openHandler);
    return () => window.removeEventListener("auth:required", openHandler);
  }, []);

  if (!open) return null;

  const close = () => {
    if (loading) return;
    setOpen(false);
    setError("");
    setLoginId("");
    setLoginPw("");
  };

  /* =========================
      로그인 요청
  ========================= */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const params = new URLSearchParams();
      params.append("loginId", loginId);
      params.append("loginPw", loginPw);

      const res = await axios.post(
        "http://localhost:8080/api/user/login",
        params,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      if (res.data?.resultCode === "S-1") {
        await refreshUser();
        close();
      } else {
        setError(res.data?.msg || "로그인에 실패했습니다");
      }
    } catch (err) {
      setError(
        err.response?.data?.msg || "아이디 또는 비밀번호를 확인해주세요"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================
      소셜 로그인
  ========================= */
  const goSocial = (provider) => {
    window.location.href = `http://localhost:8080/oauth2/authorization/${provider}`;
  };

  return (
    <div style={styles.overlay} onClick={close}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={styles.title}>로그인</h2>

        <form onSubmit={handleLogin} style={styles.form}>
          <input
            style={styles.input}
            placeholder="아이디"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            required
            autoFocus
          />

          <input
            style={styles.input}
            type="password"
            placeholder="비밀번호"
            value={loginPw}
            onChange={(e) => setLoginPw(e.target.value)}
            required
          />

          {error && <div style={styles.error}>{error}</div>}

          <button style={styles.primaryBtn} disabled={loading}>
            {loading ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <div style={styles.divider}>또는</div>

        <div style={styles.socialWrap}>
          <button
            style={{ ...styles.socialBtn, borderColor: "#ddd" }}
            onClick={() => goSocial("google")}
          >
            Google 로그인
          </button>

          <button
            style={{ ...styles.socialBtn, borderColor: "#FEE500" }}
            onClick={() => goSocial("kakao")}
          >
            Kakao 로그인
          </button>
        </div>

        <button style={styles.closeBtn} onClick={close}>
          닫기
        </button>
      </div>
    </div>
  );
}

/* =========================
        스타일
========================= */

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2000,
  },

  modal: {
    width: 380,
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
    animation: "fadeUp 0.25s ease",
  },

  title: {
    margin: 0,
    marginBottom: 16,
    fontSize: 20,
    fontWeight: 700,
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  input: {
    padding: "12px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 14,
  },

  primaryBtn: {
    marginTop: 6,
    padding: "12px",
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },

  divider: {
    margin: "16px 0",
    textAlign: "center",
    fontSize: 13,
    color: "#666",
  },

  socialWrap: {
    display: "flex",
    gap: 10,
  },

  socialBtn: {
    flex: 1,
    padding: "10px",
    borderRadius: 8,
    border: "1px solid",
    background: "#f9fafb",
    cursor: "pointer",
    fontWeight: 500,
  },

  closeBtn: {
    marginTop: 14,
    width: "100%",
    padding: 10,
    borderRadius: 8,
    border: "none",
    background: "#e5e7eb",
    cursor: "pointer",
  },

  error: {
    color: "#ef4444",
    fontSize: 13,
    marginTop: 4,
  },
};
