import { loadMap } from "./leaflet.js";
import { login, logout } from "./login.js";
import { updateData } from "./updateSettings.js";

document.addEventListener("DOMContentLoaded", () => {
  // Handle login form
  const loginForm = document.querySelector(".form--login");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailEl = document.getElementById("email");
      const passwordEl = document.getElementById("password");

      if (emailEl && passwordEl) {
        const email = emailEl.value;
        const password = passwordEl.value;
        login(email, password);
      } else {
        console.error("Login form elements not found.");
      }
    });
  }

  // Handle logout button
  const logoutBtn = document.querySelector(".nav__el--logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      await logout();
      location.assign("/");
    });
  }

  // Handle update user data form

  // Initialize the map
  loadMap();
});
