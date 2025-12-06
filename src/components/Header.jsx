import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/truthify-logo.png";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30); // 30px 이상 내리면 적용
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`
        fixed top-0 left-0 w-full h-16 z-50
        flex items-center justify-between px-8
        transition-all duration-300
        ${
          scrolled
            ? "bg-white/70 backdrop-blur-md shadow-md border-b border-white/30"
            : "bg-white/10 backdrop-blur-sm"
        }
      `}
    >
      {/* ✅ 로고 */}
      <Link
        to="/"
        className="flex items-center gap-2 hover:scale-105 transition"
      >
        <img
          src={logo}
          alt="Truthify Logo"
          className="
            h-12 w-auto object-contain
            drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]
          "
        />
      </Link>

      {/* ✅ 메뉴 */}
      <nav className="flex items-center gap-6 font-semibold">
        <Link
          to="/login"
          className="
            text-gray-700 hover:text-cyan-600
            transition
          "
        >
          로그인
        </Link>

        <Link
          to="/signup"
          className="
            px-4 py-2 rounded-xl text-white
            bg-gradient-to-r from-cyan-400 to-blue-500
            hover:from-cyan-500 hover:to-blue-600
            hover:scale-105 transition-all
            shadow-md
          "
        >
          회원가입
        </Link>
      </nav>
    </header>
  );
}
