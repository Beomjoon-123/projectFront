import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function HistoryDrawer({ headerHeight = 64 }) {
  const { user } = useAuth();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const requireLogin = () => {
    window.dispatchEvent(new Event("auth:required"));
  };

  // ✅ 전역 토글 이벤트 (Header 버튼에서 쏘는 이벤트)
  useEffect(() => {
    const onToggle = () => setOpen((v) => !v);
    const onOpen = () => setOpen(true);
    const onClose = () => setOpen(false);

    window.addEventListener("history:toggle", onToggle);
    window.addEventListener("history:open", onOpen);
    window.addEventListener("history:close", onClose);

    return () => {
      window.removeEventListener("history:toggle", onToggle);
      window.removeEventListener("history:open", onOpen);
      window.removeEventListener("history:close", onClose);
    };
  }, []);

  // ✅ ESC로 닫기
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // ✅ 열릴 때만 히스토리 로딩 (로그인 안 했으면 로그인 유도)
  useEffect(() => {
    const fetchHistory = async () => {
      if (!open) return;

      if (!user) {
        requireLogin();
        setOpen(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("http://localhost:8080/api/ad/my", {
          credentials: "include",
        });

        if (res.status === 401) {
          requireLogin();
          setOpen(false);
          return;
        }

        if (!res.ok) {
          setHistory([]);
          return;
        }

        const json = await res.json();
        setHistory(json.data || []);
      } catch (e) {
        console.error("히스토리 조회 실패", e);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [open, user]);

  const top = useMemo(() => headerHeight, [headerHeight]);

  if (!open) return null;

  return (
    <>
      {/* overlay */}
      <div
        style={styles.overlay}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside style={{ ...styles.drawer, top, height: `calc(100vh - ${top}px)` }}>
        <div style={styles.header}>
          <div style={styles.title}>📊 내 분석 히스토리</div>
          <button style={styles.closeBtn} onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>

        {loading && <p style={styles.empty}>불러오는 중...</p>}

        {!loading && history.length === 0 && (
          <p style={styles.empty}>아직 분석 기록이 없습니다</p>
        )}

        <div style={styles.list}>
          {history.map((item) => {
            const active = location.pathname === `/analysis/${item.adTextId}`;
            return (
              <Link
                key={item.adTextId}
                to={`/analysis/${item.adTextId}`}
                onClick={() => setOpen(false)}
                style={{
                  ...styles.item,
                  ...(active ? styles.active : {}),
                }}
              >
                <p style={styles.text}>{item.content}</p>
                <span style={styles.score(item.riskScore)}>
                  {item.riskScore}점
                </span>
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    zIndex: 999,
  },
  drawer: {
    position: "fixed",
    right: 0,
    width: 340,
    background: "#fff",
    zIndex: 1000,
    boxShadow: "-20px 0 40px rgba(0,0,0,0.18)",
    padding: 16,
    overflowY: "auto",
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 900,
  },
  closeBtn: {
    border: "none",
    background: "#f3f4f6",
    borderRadius: 10,
    padding: "8px 10px",
    cursor: "pointer",
    fontWeight: 900,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  item: {
    padding: 12,
    borderRadius: 12,
    textDecoration: "none",
    background: "#f9fafb",
    color: "#111",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #eef2ff",
  },
  active: {
    background: "#eef2ff",
    border: "1px solid #6366f1",
  },
  empty: {
    fontSize: 13,
    color: "#9ca3af",
    marginTop: 12,
  },
  text: {
    fontSize: 13,
    fontWeight: 700,
    flex: 1,
    marginRight: 10,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  score: (s) => ({
    fontWeight: 900,
    color: s >= 70 ? "#dc2626" : s >= 40 ? "#f59e0b" : "#16a34a",
  }),
};
