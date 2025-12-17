import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, ArrowRight, AlertCircle } from "lucide-react";

export default function AnalyzeInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "분석할 광고 문구를 입력하세요…",
  buttonText = "분석하기",
  hint,
  maxLength = 2000,
}) {
  const [focused, setFocused] = useState(false);
  const [localError, setLocalError] = useState("");
  const taRef = useRef(null);

  const count = value?.length ?? 0;

  const canSubmit = useMemo(() => {
    return !disabled && value && value.trim().length > 0;
  }, [disabled, value]);

  useEffect(() => {
    if (!focused) setLocalError("");
  }, [focused]);

  const submit = () => {
    if (!value || !value.trim()) {
      setLocalError("광고 문구를 입력해주세요.");
      return;
    }
    onSubmit?.();
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.head}>
        <div style={styles.badge}>
          <Sparkles size={16} />
          <span style={{ fontWeight: 700 }}>AI 광고 문구 분석</span>
        </div>

        <div style={styles.counter}>
          <span style={{ color: count > maxLength ? "#ef4444" : "#6b7280" }}>
            {count.toLocaleString()}
          </span>
          <span style={{ color: "#9ca3af" }}> / {maxLength.toLocaleString()}</span>
        </div>
      </div>

      <div style={{ ...styles.box, ...(focused ? styles.boxFocus : {}) }}>
        <textarea
          ref={taRef}
          style={styles.textarea}
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            onChange?.(v);
            if (localError) setLocalError("");
          }}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={maxLength}
          disabled={disabled}
        />

        <div style={styles.footer}>
          <div style={styles.hint}>
            {localError ? (
              <span style={styles.error}>
                <AlertCircle size={16} />
                {localError}
              </span>
            ) : hint ? (
              <span style={styles.muted}>{hint}</span>
            ) : (
              <span style={styles.muted}>예: “국내 1위”, “100% 효과”, “부작용 없음”</span>
            )}
          </div>

          <button
            style={{
              ...styles.btn,
              ...(canSubmit ? {} : styles.btnDisabled),
            }}
            disabled={!canSubmit}
            onClick={submit}
          >
            <span>{buttonText}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    width: "100%",
  },
  head: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    display: "inline-flex",
    gap: 8,
    alignItems: "center",
    padding: "8px 12px",
    borderRadius: 999,
    background: "linear-gradient(135deg, rgba(37,99,235,0.12), rgba(124,58,237,0.12))",
    color: "#111827",
  },
  counter: {
    fontSize: 12,
  },
  box: {
    borderRadius: 18,
    border: "1px solid rgba(0,0,0,0.08)",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  boxFocus: {
    border: "1px solid rgba(37,99,235,0.35)",
    boxShadow: "0 24px 60px rgba(37,99,235,0.12)",
  },
  textarea: {
    width: "100%",
    minHeight: 160,
    resize: "vertical",
    padding: 18,
    border: "none",
    outline: "none",
    fontSize: 15,
    lineHeight: 1.6,
    background: "transparent",
    boxSizing: "border-box",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "14px 16px",
    borderTop: "1px solid rgba(0,0,0,0.06)",
    background: "rgba(248,250,252,0.8)",
  },
  hint: {
    flex: 1,
    minWidth: 0,
  },
  muted: {
    fontSize: 13,
    color: "#6b7280",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    display: "inline-block",
    maxWidth: "100%",
  },
  error: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
    color: "#ef4444",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 14px",
    borderRadius: 999,
    border: "none",
    cursor: "pointer",
    color: "#fff",
    fontWeight: 800,
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    boxShadow: "0 10px 22px rgba(37,99,235,0.25)",
    whiteSpace: "nowrap",
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
    boxShadow: "none",
  },
};
