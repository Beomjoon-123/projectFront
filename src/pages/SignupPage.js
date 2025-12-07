import React, { useState } from "react";

const idRegex = /^[a-zA-Z0-9_]+$/;
const noKorean = /^[^\u3131-\uD79D]+$/;

function SignupPage() {
  const [form, setForm] = useState({
    username: "",
    nickname: "",
    email: "",
    password: "",
    confirmPassword: "",
    emailCode: ""
  });

  const [idChecked, setIdChecked] = useState(false);
  const [nicknameChecked, setNicknameChecked] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "username") {
      newValue = value.replace(/\s/g, "");
      if (newValue && !idRegex.test(newValue)) return;
      setIdChecked(false);
    }

    if (name === "nickname") {
      newValue = value.replace(/\s/g, "");
      setNicknameChecked(false);
    }

    if (name === "password" || name === "confirmPassword") {
      if (value && !noKorean.test(value)) return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: newValue
    }));
  };

  // 아이디 중복 체크
  const checkUsername = async () => {
    if (!form.username) return alert("아이디를 입력하세요");

    try {
      const res = await fetch(
        `http://localhost:8080/usr/user/loginIdDupChk?loginId=${form.username}`
      );
      const data = await res.json();

      if (data.resultCode === "S-1") {
        setIdChecked(true);
        alert("사용 가능한 아이디입니다");
      } else {
        setIdChecked(false);
        alert("이미 존재하는 아이디입니다");
      }
    } catch (err) {
      console.error(err);
      alert("서버 연결 실패");
    }
  };

  // 닉네임 중복 체크
  const checkNickname = async () => {
    if (!form.nickname) return alert("닉네임을 입력하세요");

    try {
      const res = await fetch(
        `http://localhost:8080/usr/user/nicknameDupChk?nickname=${form.nickname}`
      );
      const data = await res.json();

      if (data.resultCode === "S-1") {
        setNicknameChecked(true);
        alert("사용 가능한 닉네임입니다");
      } else {
        setNicknameChecked(false);
        alert("이미 사용중인 닉네임입니다");
      }
    } catch (err) {
      console.error(err);
      alert("서버 연결 실패");
    }
  };

  // 이메일 전송
  const sendEmailCode = async () => {
    if (!form.email) return alert("이메일을 입력해주세요");

    try {
      const res = await fetch("http://localhost:8080/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email })
      });

      const data = await res.json();

      if (data.success) {
        setEmailSent(true);
        alert("인증코드 전송 완료");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("서버에 연결할 수 없습니다");
    }
  };

  // 인증 확인
  const verifyEmail = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/email/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          code: form.emailCode
        })
      });

      const data = await res.json();

      if (data.success) {
        setEmailVerified(true);
        alert("이메일 인증 완료");
      } else {
        alert("인증 실패");
      }
    } catch (err) {
      console.error(err);
      alert("인증서버 오류");
    }
  };

  // 최종 회원가입
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!idChecked) return alert("아이디 중복체크 필수");
    if (!nicknameChecked) return alert("닉네임 중복체크 필수");
    if (!emailVerified) return alert("이메일 인증 필요");
    if (form.password !== form.confirmPassword)
      return alert("비밀번호 불일치");

    try {
      const res = await fetch("http://localhost:8080/usr/user/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId: form.username,
          nickname: form.nickname,
          email: form.email,
          password: form.password
        })
      });

      const data = await res.json();

      if (data.resultCode === "S-1") {
        alert("회원가입 성공!");
      } else {
        alert(data.msg || "회원가입 실패");
      }
    } catch (err) {
      console.error(err);
      alert("서버 오류");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-8 rounded shadow"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">회원가입</h2>

        <div className="mb-4 flex gap-2">
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="아이디"
            className="border p-2 rounded w-full"
          />
          <button type="button" onClick={checkUsername}>
            중복
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <input
            name="nickname"
            value={form.nickname}
            onChange={handleChange}
            placeholder="닉네임"
            className="border p-2 rounded w-full"
          />
          <button type="button" onClick={checkNickname}>
            중복
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="이메일"
            className="border p-2 rounded w-full"
          />
          <button type="button" onClick={sendEmailCode}>
            전송
          </button>
        </div>

        {emailSent && (
          <div className="mb-4 flex gap-2">
            <input
              name="emailCode"
              value={form.emailCode}
              onChange={handleChange}
              placeholder="인증번호"
              className="border p-2 rounded w-full"
            />
            <button type="button" onClick={verifyEmail}>
              확인
            </button>
          </div>
        )}

        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="비밀번호"
          className="border p-2 rounded w-full mb-3"
        />

        <input
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="비밀번호 확인"
          className="border p-2 rounded w-full mb-6"
        />

        <button className="w-full bg-indigo-600 text-white p-3 rounded">
          회원가입
        </button>
      </form>
    </div>
  );
}

export default SignupPage;
