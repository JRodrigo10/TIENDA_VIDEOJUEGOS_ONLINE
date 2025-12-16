const API_BASE = "http://localhost:3000/api";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const errorBox = document.getElementById("loginError");
    const passwordInput = document.getElementById("password");
    const toggleBtn = document.querySelector(".toggle-password");

    toggleBtn.addEventListener("click", () => {
        const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
        passwordInput.setAttribute("type", type);
        toggleBtn.textContent = type === "password" ? "👁️" : "🙈";
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorBox.style.display = "none";

        const nombre_usuario = document.getElementById("usuario").value.trim();
        const contraseña = passwordInput.value;

        if (!nombre_usuario || !contraseña) {
            showError("Por favor completa usuario y contraseña.");
            return;
        }

        try {
            console.log("Sending login request...", { nombre_usuario, contraseña });
            const response = await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre_usuario, contraseña })
            });

            const data = await response.json();
            console.log("Login response:", data);

            if (!response.ok) {
                const errorMsg = data.error || "Error de usuario o contraseña.";
                console.error("Login failed:", errorMsg);
                showError(errorMsg);
                passwordInput.value = "";
                passwordInput.focus();
                return;
            }

            localStorage.setItem("usuario_logueado", JSON.stringify(data.usuario));
            window.location.href = "/admin";
        } catch (error) {
            console.error("Fetch error:", error);
            showError("No se pudo conectar con el servidor (Revisa la consola).");
        }
    });

    function showError(message) {
        errorBox.textContent = message;
        errorBox.style.display = "block";
    }
});

