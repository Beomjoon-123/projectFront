import React, { useState } from "react";
import { Routes, Route } from "react-router-dom"; // Router 제거
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import RecentAnalyses from "./components/RecentAnalyses";
import HowItWorks from "./components/HowItWorks";
import CTASection from "./components/CTASection";
import Footer from "./components/Footer";
import AnalysisResult from "./components/AnalysisResult";
import SignupPage from "./pages/SignupPage";

function App() {
  const [analysisData, setAnalysisData] = useState(null);

  const handleAnalyze = (text) => {
    setAnalysisData({
      text: text || "3일 만에 무조건 살 빠지는 다이어트!",
      riskScore: 78,
      exaggerations: ["무조건", "3일 만에"],
      bannedWords: ["다이어트"],
    });
  };

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <Header />
      <Routes>
        <Route path="/" element={
          <main>
            <HeroSection handleAnalyze={handleAnalyze} />
            {analysisData && <AnalysisResult analysis={analysisData} />}
            <RecentAnalyses />
            <HowItWorks />
            <CTASection />
          </main>
        } />
        <Route path="/signup" element={<SignupPage />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
