// api/user.js
import api from "./client";

export const signup = (form) =>
  api.post("/api/user/join", form);

export const checkLoginId = (loginId) =>
  api.get("/api/user/loginIdDupChk", { params: { loginId } });

export const checkNickname = (nickname) =>
  api.get("/api/user/nicknameDupChk", { params: { nickname } });
