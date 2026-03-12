"use client";

const AUTH_KEY = "private-skill-hub-user";

export function getSelectedUser() {
  if (typeof window === "undefined") {
    return "viewer@example.com";
  }

  return window.localStorage.getItem(AUTH_KEY) ?? "viewer@example.com";
}

export function setSelectedUser(email: string) {
  window.localStorage.setItem(AUTH_KEY, email);
}
