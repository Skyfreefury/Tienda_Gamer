// ====== VARIABLES GLOBALES ======
const themeToggle = document.getElementById('theme-toggle');
const newsletterForm = document.getElementById('newsletter-form');
const emailInput = document.getElementById('email-input');
const formMessage = document.getElementById('form-message');

// ====== GESTIÓN DE TEMAS ======
function initTheme() {
    // Recuperar tema del localStorage o usar preferencia del sistema
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.body.classList.add(savedTheme);
        updateThemeIcon(savedTheme);
    } else {
        // Usar tema oscuro por defecto
        document.body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark-theme');
    }
}

function updateThemeIcon(theme) {
    if (!themeToggle) return; // Por si algún header no tiene el botón
    const icon = themeToggle.querySelector('i');
    if (theme === 'light-theme') {
        icon.classList.remove('bi-moon');
        icon.classList.add('bi-sun');
    } else {
        icon.classList.remove('bi-sun');
        icon.classList.add('bi-moon');
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const currentTheme = localStorage.getItem('theme') || 'dark-theme';
        const newTheme = currentTheme === 'dark-theme' ? 'light-theme' : 'dark-theme';
        
        // Cambiar clase del body
        document.body.classList.remove('dark-theme', 'light-theme');
        document.body.classList.add(newTheme);
        
        // Guardar preferencia
        localStorage.setItem('theme', newTheme);
        
        // Actualizar icono
        updateThemeIcon(newTheme);
    });
}

// ====== CARRITO DE COMPRAS (Funciones Auxiliares) ======
function getCart() {
    const raw = localStorage.getItem('nexus_cart');
    return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
    localStorage.setItem('nexus_cart', JSON.stringify(cart));
}

function addToCart(productName) {
    const cart = getCart();
    // Guardamos el nombre y la fecha/hora en la que se añadió
    const date = new Date();
    const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    cart.push({ name: productName, date: formattedDate });
    saveCart(cart);
    alert(`"${productName}" añadido al carrito 🛒`);
}

// ====== VALIDACIÓN DEL FORMULARIO ======
function validateEmail(email) {
    // Expresión regular para validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Limpiar mensaje anterior
        formMessage.className = 'form-message';
        formMessage.textContent = '';
        
        const email = emailInput.value.trim();
        
        // Validación del campo vacío
        if (!email) {
            formMessage.className = 'form-message error';
            formMessage.textContent = '⚠️ Por favor, ingresa tu correo electrónico';
            return;
        }
        
        // Validación del formato del email
        if (!validateEmail(email)) {
            formMessage.className = 'form-message error';
            formMessage.textContent = '⚠️ Por favor, ingresa un correo válido (ej: usuario@correo.com)';
            return;
        }
        
        // Si la validación es correcta
        formMessage.className = 'form-message success';
        formMessage.textContent = '✅ ¡Te has suscrito exitosamente! Revisa tu correo.';
        
        // Limpiar input
        emailInput.value = '';
        
        // Limpiar mensaje después de 3 segundos
        setTimeout(() => {
            formMessage.textContent = '';
        }, 3000);
    });
}

// ====== INICIALIZACIÓN CUANDO CARGA LA PÁGINA ======
document.addEventListener('DOMContentLoaded', () => {
    initTheme();

    // 1. LÓGICA DE LA PÁGINA PRINCIPAL (Añadir al carrito)
    document.querySelectorAll('.card').forEach(card => {
        const btn = card.querySelector('.btn-add');
        const title = card.querySelector('h3')?.textContent.trim();
        if (btn && title) {
            btn.addEventListener('click', () => addToCart(title));
        }
    });

    // 2. LÓGICA EXCLUSIVA DE LA PÁGINA DEL CARRITO (cart.html)
    const cartListEl = document.getElementById('cart-list');
    
    // Si existe cartListEl, significa que estamos en cart.html
    if (cartListEl) {
        const cart = getCart();
        const emptyEl = document.getElementById('empty-message');
        const clearBtn = document.getElementById('btn-clear');

        // Mostrar u ocultar mensaje de vacío y botón de limpiar
        if (cart.length === 0) {
            emptyEl.style.display = 'block';
        } else {
            clearBtn.style.display = 'inline-block';
            
            // Renderizar los productos guardados
            cart.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `<strong>${item.name}</strong> <span style="font-size:0.8rem; color:#00d4ff; float:right;">(Añadido: ${item.date || 'Hoy'})</span>`;
                cartListEl.appendChild(li);
            });
        }

        // Evento para el botón de Vaciar Carrito
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if(confirm("¿Estás seguro de que quieres vaciar todo el carrito?")) {
                    localStorage.removeItem('nexus_cart'); // Borrar datos
                    cartListEl.innerHTML = ''; // Borrar lista visual
                    emptyEl.style.display = 'block'; // Mostrar mensaje de vacío
                    clearBtn.style.display = 'none'; // Ocultar el botón
                }
            });
        }
    }
});