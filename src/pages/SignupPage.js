import { useState, useEffect } from "react";
import axios from "axios";
import { User, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SignupPage() {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState("");
  const [nickname, setNickname] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [emailId, setEmailId] = useState("");
  const [emailDomain, setEmailDomain] = useState("@gmail.com");
  const [idMessage, setIdMessage] = useState("");
  const [nickMessage, setNickMessage] = useState("");
  const [loginIdKoreanError, setLoginIdKoreanError] = useState(false);
  const [pwMatch, setPwMatch] = useState(true);
  const [pwStrength, setPwStrength] = useState("");

  // 비밀번호 강도 체크
  useEffect(() => {
    if (loginPw.length === 0) {
      setPwStrength("");
      return;
    }

    if (loginPw.length < 6) setPwStrength("약함");
    else if (loginPw.match(/^(?=.*[A-Za-z])(?=.*\d)/))
      setPwStrength("보통");
    else if (loginPw.match(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])/))
      setPwStrength("강함");
  }, [loginPw]);

  // 비밀번호 일치 여부
  useEffect(() => {
    if (pwConfirm.length === 0) {
      setPwMatch(true);
      return;
    }
    setPwMatch(loginPw === pwConfirm);
  }, [loginPw, pwConfirm]);

  // 아이디 한글 금지
  const onChangeLoginId = (e) => {
    const value = e.target.value;
    const hasKorean = /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(value);

    if (hasKorean) {
      setLoginIdKoreanError(true);
      return;
    }
    setLoginIdKoreanError(false);
    setLoginId(value);
  };

  // 아이디 중복체크
  const checkLoginId = async () => {
    if (!loginId) return setIdMessage("아이디를 입력하세요");

    const res = await axios.get(
      `http://localhost:8080/usr/user/loginIdDupChk?loginId=${loginId}`
    );

    setIdMessage(res.data.msg);
  };

  // 닉네임 중복체크
  const checkNickname = async () => {
    if (!nickname) return setNickMessage("닉네임을 입력하세요");

    const res = await axios.get(
      `http://localhost:8080/usr/user/nicknameDupChk?nickname=${nickname}`
    );

    if (res.data === true) {
      setNickMessage("이미 사용중인 닉네임입니다");
    } else {
      setNickMessage("사용 가능한 닉네임입니다");
    }
  };

  // 회원가입
  const onSubmit = async (e) => {
    e.preventDefault();

    if (!pwMatch) return alert("비밀번호가 일치하지 않습니다.");

    const email = emailId + emailDomain;

    const res = await axios.post("http://localhost:8080/usr/user/join", {
      loginId,
      loginPw,
      nickname,
      email,
    });

    if (res.data.resultCode.startsWith("S")) {
      alert("회원가입 성공!");
      navigate("/login");
    } else {
      alert(res.data.msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-200 text-neutral-800">
      <form
        onSubmit={onSubmit}
        className="w-[420px] p-8 rounded-2xl bg-white/40 backdrop-blur-xl shadow-xl border border-white/40"
      >
        <h2 className="text-3xl font-bold text-center mb-6">회원가입</h2>

        {/* 아이디 */}
        <div className="mb-4">
          <label className="text-sm">아이디</label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={loginId}
              onChange={onChangeLoginId}
              placeholder="영문/숫자"
              className="flex-1 px-3 py-2 rounded-lg bg-white/60 focus:outline-none border border-white/60"
            />
            <button
              type="button"
              onClick={checkLoginId}
              className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:scale-105 duration-200"
            >
              중복확인
            </button>
          </div>

          {loginIdKoreanError && (
            <p className="text-red-500 text-sm mt-1">
              ❌ 아이디에는 한글을 사용할 수 없습니다
            </p>
          )}

          {idMessage && (
            <p
              className={`text-sm mt-1 ${
                idMessage.includes("사용가능")
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {idMessage}
            </p>
          )}
        </div>

        {/* 닉네임 */}
        <div className="mb-4">
          <label className="text-sm">닉네임</label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white/60 focus:outline-none border border-white/60"
            />
            <button
              type="button"
              onClick={checkNickname}
              className="px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:scale-105 duration-200"
            >
              중복확인
            </button>
          </div>

          {nickMessage && (
            <p
              className={`text-sm mt-1 ${
                nickMessage.includes("가능")
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {nickMessage}
            </p>
          )}
        </div>

        {/* 비밀번호 */}
        <div className="mb-4">
          <label className="text-sm">비밀번호</label>
          <input
            type="password"
            value={loginPw}
            onChange={(e) => setLoginPw(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-white/60 border border-white/60 focus:outline-none"
          />

          {pwStrength && (
            <p
              className={`text-sm mt-1 ${
                pwStrength === "약함"
                  ? "text-red-500"
                  : pwStrength === "보통"
                  ? "text-yellow-500"
                  : "text-green-600"
              }`}
            >
              비밀번호 강도: {pwStrength}
            </p>
          )}
        </div>

        {/* 비밀번호 확인 */}
        <div className="mb-4">
          <label className="text-sm">비밀번호 확인</label>
          <input
            type="password"
            value={pwConfirm}
            onChange={(e) => setPwConfirm(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-white/60 border border-white/60 focus:outline-none"
          />

          {!pwMatch && (
            <p className="text-red-500 text-sm mt-1">
              비밀번호가 일치하지 않습니다
            </p>
          )}
        </div>

        {/* 이메일 */}
        <div className="mb-6">
          <label className="text-sm">이메일</label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={emailId}
              onChange={(e) => setEmailId(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white/60 border border-white/60 focus:outline-none"
            />

            <select
              value={emailDomain}
              onChange={(e) => setEmailDomain(e.target.value)}
              className="px-2 py-2 rounded-lg bg-white/60 border border-white/60 focus:outline-none"
            >
              <option>@gmail.com</option>
              <option>@naver.com</option>
              <option>@daum.net</option>
              <option>@kakao.com</option>
            </select>
          </div>
        </div>

        {/* 회원가입 버튼 */}
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold hover:scale-105 hover:shadow-lg duration-200"
        >
          회원가입
        </button>
      </form>
    </div>
  );
}
