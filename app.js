// --- Función Toast Notification ---
function showToast(message, type = 'error', duration = 4000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast ' + type;
  
  // Mostrar toast con un pequeño delay para la animación
  setTimeout(() => toast.classList.add('show'), 100);
  
  // Ocultar después del tiempo especificado
  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// --- Manejo del modal de login (funciona en cualquier página) ---
document.addEventListener('DOMContentLoaded', function() {
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal');
  const closeModal = document.getElementById('closeModal');

  if (loginBtn && loginModal && closeModal) {
    loginBtn.onclick = function() {
      loginModal.style.display = 'block';
    };
    closeModal.onclick = function() {
      loginModal.style.display = 'none';
    };
    window.onclick = function(event) {
      if (event.target === loginModal) {
        loginModal.style.display = 'none';
      }
    };
  }
});

// Capturamos el formulario
const form = document.getElementById("formLogin");

// Escuchamos el evento "submit"
form.addEventListener("submit", async (e) => {
  e.preventDefault(); // evita que la página se recargue

  // Obtener los valores escritos por el usuario
  const login = document.getElementById("login").value;
  const contrasena = document.getElementById("password").value;

  // Validación básica antes de enviar al servidor
  if (!login.trim() || !contrasena.trim()) {
    showToast('Por favor, completa todos los campos', 'warning', 3000);
    return;
  }

  // Enviar los datos al servidor usando fetch + async/await
  try {
    const res = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        cuenta: login, // nombre del campo esperado el backend
        contrasena: contrasena
      })
    });

    // Intentamos parsear el JSON (puede fallar si el servidor responde vacío)
    let data;
    try {
      data = await res.json();
    } catch (parseErr) {
      console.warn("Respuesta no JSON del servidor", parseErr);
      data = {};
    }

    // Revisar la respuesta
    if (res.ok) {
      const cuenta = data.usuario?.cuenta;
      if (cuenta) {
        showToast(`¡Bienvenido ${cuenta}!`, 'success', 3000);
        console.log("Usuario recibido:", data.usuario);

      //AQUI donde se graban los datos en el LocalStorage
      const Usuario = document.getElementById("login").value;
      const Password = document.getElementById("password").value;
      localStorage.setItem("User", Usuario);
      localStorage.setItem("Pass", Password);
      
        // mostrar el nombre junto al candado
        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) userNameSpan.textContent = cuenta;
        
        // cerrar modal automáticamente después de un breve delay
        setTimeout(() => {
          const loginModal = document.getElementById('loginModal');
          if (loginModal) loginModal.style.display = 'none';
          form.reset(); // limpiar el formulario
        }, 1500);
        
      } else {
        // Caso inesperado: 200 OK pero sin usuario en body
        console.warn('200 OK sin usuario:', data);
        showToast('Error: respuesta incompleta del servidor', 'error', 4000);
      }
    } else {
      // Respuesta de error: mostrar mensaje si viene en el body
      const errorMessage = data?.error ?? `Error ${res.status}: ${res.statusText}`;
      showToast(errorMessage, 'error', 5000);
      
      // limpiar los campos del formulario tras error
      const passInput = document.getElementById("password");
      if (passInput) passInput.value = "";
      localStorage.removeItem("User");
      localStorage.removeItem("Pass");
    }

  } catch (err) {
    console.error("Error al conectar con el servidor:", err);
    showToast("Error de conexión con el servidor", 'error', 5000);
  }
});
