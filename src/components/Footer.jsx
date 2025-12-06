import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-100 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-6 text-center text-gray-600 space-y-2">
        <p>© 2025 Truthify</p>
        <p>
          <a href="#" className="hover:underline mx-2">About</a>|
          <a href="#" className="hover:underline mx-2">Contact</a>|
          <a href="#" className="hover:underline mx-2">GitHub</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
