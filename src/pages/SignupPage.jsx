import { useState } from "react";
import axios from "axios";
import { CheckCircle, Mail, Lock, User } from "lucide-react";

/* ======================
      Helpers
====================== */

const validateLoginId = (v) => /^[a-zA-Z0-9]{5,20}$/.test(v);
const validatePassword = (v) =>
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/.test(v);
const validateNickname = (v) => /^[가-힣a-zA-Z0-9]{2,10}$/.test(v);

/* ======================
      Page
====================== */

export default function SignupPage() {
  const [form, setForm] = useState({
    loginId: "",
    loginPw: "",
    loginPwCheck: "",
    nickname: "",
    emailId: "",
    emailDomain: "gmail.com",
    emailCode: "",
  });

  const fullEmail = `${form.emailId}@${form.emailDomain}`;

  const [dup, setDup] = useState({
    loginIdChecked: false,
    nicknameChecked: false,
  });

  const [valid, setValid] = useState({
    loginId: false,
    loginPw: false,
    loginPwCheck: false,
    nickname: false,
    emailSent: false,
    emailVerified: false,
  });

  const [msg, setMsg] = useState({
    loginId: "",
    loginPw: "",
    loginPwCheck: "",
    nickname: "",
    email: "",
    emailCode: "",
  });

  /* ======================
        API
  ====================== */

  const checkLoginIdDup = async () => {
    if (!validateLoginId(form.loginId)) {
      setMsg({ ...msg, loginId: "영문/숫자 5~20자만 가능합니다" });
      return;
    }

    const res = await axios.get(
      "http://localhost:8080/api/user/loginIdDupChk",
      { params: { loginId: form.loginId } }
    );

    if (res.data.resultCode === "S-1") {
      setDup({ ...dup, loginIdChecked: true });
      setMsg({ ...msg, loginId: "사용 가능한 아이디입니다" });
    } else {
      setDup({ ...dup, loginIdChecked: false });
      setMsg({ ...msg, loginId: res.data.msg });
    }
  };

  const checkNicknameDup = async () => {
    if (!validateNickname(form.nickname)) {
      setMsg({ ...msg, nickname: "2~10자, 특수문자 불가" });
      return;
    }

    const res = await axios.get(
      "http://localhost:8080/api/user/nicknameDupChk",
      { params: { nickname: form.nickname } }
    );

    if (res.data.resultCode === "S-1") {
      setDup({ ...dup, nicknameChecked: true });
      setMsg({ ...msg, nickname: "사용 가능한 닉네임입니다" });
    } else {
      setDup({ ...dup, nicknameChecked: false });
      setMsg({ ...msg, nickname: res.data.msg });
    }
  };

  const sendEmailCode = async () => {
    try {
      await axios.post("http://localhost:8080/api/email/send", {
        email: fullEmail,
      });
      setValid({ ...valid, emailSent: true });
      setMsg({ ...msg, email: "인증번호가 이메일로 발송되었습니다" });
    } catch {
      setMsg({ ...msg, email: "이메일 발송 실패" });
    }
  };

  const verifyEmailCode = async () => {
    try {
      const res = await axios.post("http://localhost:8080/api/email/verify", {
        email: fullEmail,
        code: form.emailCode,
      });

      if (res.data.resultCode === "S-1") {
        setValid({ ...valid, emailVerified: true });
        setMsg({ ...msg, emailCode: "이메일 인증 완료" });
      }
    } catch {
      setMsg({ ...msg, emailCode: "인증번호가 올바르지 않습니다" });
    }
  };

  const canSubmit =
    valid.loginId &&
    dup.loginIdChecked &&
    valid.loginPw &&
    valid.loginPwCheck &&
    valid.nickname &&
    dup.nicknameChecked &&
    valid.emailVerified;

  const handleSubmit = async () => {
    await axios.post("http://localhost:8080/api/user/join", {
      loginId: form.loginId,
      loginPw: form.loginPw,
      nickname: form.nickname,
      email: fullEmail,
    });
    alert("회원가입 완료 🎉");
  };

  /* ======================
        Render
  ====================== */

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Truthify 회원가입</h2>

        {/* 아이디 */}
        <Field icon={<User />} label="아이디">
          <Row>
            <input
              style={styles.input}
              value={form.loginId}
              placeholder="영문/숫자 5~20자"
              onChange={(e) => {
                const v = e.target.value;
                setForm({ ...form, loginId: v });
                setValid({ ...valid, loginId: validateLoginId(v) });
                setDup({ ...dup, loginIdChecked: false });
                setMsg({ ...msg, loginId: "" });
              }}
            />
            <button style={styles.subBtn} onClick={checkLoginIdDup}>
              중복확인
            </button>
          </Row>
          {msg.loginId && (
            <Hint text={msg.loginId} success={dup.loginIdChecked} />
          )}
        </Field>

        {/* 비밀번호 */}
        <Field icon={<Lock />} label="비밀번호">
          <input
            style={styles.input}
            type="password"
            value={form.loginPw}
            onChange={(e) => {
              const v = e.target.value;
              setForm({ ...form, loginPw: v });
              setValid({ ...valid, loginPw: validatePassword(v) });
              setMsg({
                ...msg,
                loginPw: validatePassword(v)
                  ? "안전한 비밀번호입니다"
                  : "영문/숫자/특수문자 포함 8자 이상",
              });
            }}
          />
          {msg.loginPw && (
            <Hint text={msg.loginPw} success={valid.loginPw} />
          )}
        </Field>

        {/* 비밀번호 확인 */}
        <Field icon={<Lock />} label="비밀번호 확인">
          <input
            style={styles.input}
            type="password"
            value={form.loginPwCheck}
            onChange={(e) => {
              const v = e.target.value;
              setForm({ ...form, loginPwCheck: v });
              setValid({ ...valid, loginPwCheck: v === form.loginPw });
              setMsg({
                ...msg,
                loginPwCheck:
                  v === form.loginPw
                    ? "비밀번호가 일치합니다"
                    : "비밀번호가 일치하지 않습니다",
              });
            }}
          />
          {msg.loginPwCheck && (
            <Hint text={msg.loginPwCheck} success={valid.loginPwCheck} />
          )}
        </Field>

        {/* 닉네임 */}
        <Field icon={<User />} label="닉네임">
          <Row>
            <input
              style={styles.input}
              value={form.nickname}
              onChange={(e) => {
                const v = e.target.value;
                setForm({ ...form, nickname: v });
                setValid({ ...valid, nickname: validateNickname(v) });
                setDup({ ...dup, nicknameChecked: false });
                setMsg({ ...msg, nickname: "" });
              }}
            />
            <button style={styles.subBtn} onClick={checkNicknameDup}>
              중복확인
            </button>
          </Row>
          {msg.nickname && (
            <Hint text={msg.nickname} success={dup.nicknameChecked} />
          )}
        </Field>

        {/* 이메일 */}
        <Field icon={<Mail />} label="이메일">
          <div style={styles.emailRow}>
            <input
              style={{ ...styles.input, flex: 1 }}
              value={form.emailId}
              onChange={(e) =>
                setForm({ ...form, emailId: e.target.value })
              }
            />
            <span>@</span>
            <select
              style={styles.select}
              value={form.emailDomain}
              onChange={(e) =>
                setForm({ ...form, emailDomain: e.target.value })
              }
            >
              <option>gmail.com</option>
              <option>naver.com</option>
              <option>daum.net</option>
              <option>kakao.com</option>
            </select>
            <button style={styles.subBtn} onClick={sendEmailCode}>
              발송
            </button>
          </div>
          {msg.email && <Hint text={msg.email} success />}
        </Field>

        {valid.emailSent && (
          <Field icon={<Mail />} label="인증번호">
            <Row>
              <input
                style={styles.input}
                value={form.emailCode}
                onChange={(e) =>
                  setForm({ ...form, emailCode: e.target.value })
                }
              />
              <button style={styles.subBtn} onClick={verifyEmailCode}>
                확인
              </button>
            </Row>
            {msg.emailCode && (
              <Hint text={msg.emailCode} success={valid.emailVerified} />
            )}
          </Field>
        )}

        <button
          style={{ ...styles.submit, opacity: canSubmit ? 1 : 0.4 }}
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          회원가입
        </button>
      </div>
    </div>
  );
}

/* ======================
      UI Components
====================== */

const Field = ({ icon, label, children }) => (
  <div style={styles.field}>
    <label style={styles.label}>
      {icon} {label}
    </label>
    {children}
  </div>
);

const Row = ({ children }) => (
  <div style={{ display: "flex", gap: 8 }}>{children}</div>
);

const Hint = ({ text, success }) => (
  <div
    style={{
      marginTop: 4,
      fontSize: 12,
      color: success ? "#16a34a" : "#ef4444",
    }}
  >
    {text}
  </div>
);

/* ======================
        Styles
====================== */

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f1f5f9",
  },
  card: {
    width: 420,
    background: "#fff",
    padding: 28,
    borderRadius: 16,
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
  },
  title: {
    textAlign: "center",
    marginBottom: 20,
    fontSize: 22,
    fontWeight: 700,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
    marginBottom: 6,
    color: "#374151",
  },
  input: {
    height: 44,
    padding: "0 12px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
  },
  select: {
    height: 44,
    padding: "0 10px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 14,
    background: "#fff",
  },
  subBtn: {
    height: 44,
    padding: "0 16px",
    borderRadius: 10,
    border: "none",
    background: "#e5e7eb",
    fontWeight: 600,
    cursor: "pointer",
    lineHeight: "44px",
  },
  submit: {
    width: "100%",
    marginTop: 16,
    padding: "14px",
    borderRadius: 12,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  emailRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
};
