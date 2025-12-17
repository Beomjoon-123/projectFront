// api/auth.js
import api from "./client";

export const login = (loginId, loginPw) =>
  api.post("/api/user/login", { loginId, loginPw });

export const logout = () =>
  api.post("/api/user/logout");

export const fetchUserInfo = async () => {
  const res = await api.get("/api/v1/auth/user-info");
  return res.data; // SessionUser or null
};
