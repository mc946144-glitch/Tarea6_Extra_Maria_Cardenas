// ===== MENÚ RESPONSIVE =====
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        
        // Animación del botón hamburguesa
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = navMenu.classList.contains('active') 
            ? 'rotate(45deg) translate(5px, 5px)' 
            : 'none';
        spans[1].style.opacity = navMenu.classList.contains('active') ? '0' : '1';
        spans[2].style.transform = navMenu.classList.contains('active') 
            ? 'rotate(-45deg) translate(7px, -6px)' 
            : 'none';
    });

    // Cerrar menú al hacer click en un enlace
    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            const spans = menuToggle.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });
}

// ===== FUNCIÓN PARA DESCARGAR IMÁGENES =====
function downloadImage(url, filename) {
    fetch(url)
        .then(response => response.blob())
        .then(blob => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename + '.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
            
            // Mostrar notificación
            showNotification('¡Imagen descargada exitosamente!');
        })
        .catch(() => {
            showNotification('Error al descargar la imagen', 'error');
        });
}

// ===== NOTIFICACIONES =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: 600;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Agregar estilos de animación para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== CANVAS INTERACTIVO (solo para opcional.html) =====
if (document.getElementById('drawingCanvas')) {
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d');
    const colorPicker = document.getElementById('colorPicker');
    const sizePicker = document.getElementById('sizePicker');
    const sizeValue = document.getElementById('sizeValue');
    const clearBtn = document.getElementById('clearCanvas');
    const saveBtn = document.getElementById('saveCanvas');

    let isDrawing = false;
    let currentColor = colorPicker.value;
    let currentSize = sizePicker.value;

    // Configuración inicial del canvas
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Eventos del color picker
    colorPicker.addEventListener('change', (e) => {
        currentColor = e.target.value;
    });

    // Eventos del size picker
    sizePicker.addEventListener('input', (e) => {
        currentSize = e.target.value;
        sizeValue.textContent = currentSize;
    });

    // Obtener posición del mouse relativa al canvas
    function getMousePos(canvas, e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
    }

    // Comenzar a dibujar
    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const pos = getMousePos(canvas, e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    // Dibujar
    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        
        const pos = getMousePos(canvas, e);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    // Detener dibujo
    canvas.addEventListener('mouseup', () => {
        isDrawing = false;
    });

    canvas.addEventListener('mouseleave', () => {
        isDrawing = false;
    });

    // Soporte táctil para dispositivos móviles
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDrawing = true;
        const touch = e.touches[0];
        const pos = getMousePos(canvas, touch);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!isDrawing) return;
        
        const touch = e.touches[0];
        const pos = getMousePos(canvas, touch);
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentSize;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    canvas.addEventListener('touchend', () => {
        isDrawing = false;
    });

    // Limpiar canvas
    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        showNotification('Canvas limpiado');
    });

    // Guardar canvas como imagen
    saveBtn.addEventListener('click', () => {
        canvas.toBlob((blob) => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'mi-dibujo-' + Date.now() + '.png';
            link.click();
            URL.revokeObjectURL(link.href);
            showNotification('¡Imagen guardada exitosamente!');
        });
    });
}

// ===== ANIMACIONES AL SCROLL =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeIn 0.6s ease-out';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observar elementos que aparecen en pantalla
document.addEventListener('DOMContentLoaded', () => {
    const elements = document.querySelectorAll('.card, .gallery-item, .audio-item, .video-item, .embed-item, .social-item');
    elements.forEach(el => observer.observe(el));
});

// ===== MEJORAR REPRODUCTORES DE AUDIO/VIDEO =====
// Agregar controles personalizados y efectos
document.querySelectorAll('audio, video').forEach(media => {
    media.addEventListener('play', () => {
        media.parentElement.style.boxShadow = '0 0 20px rgba(124, 58, 237, 0.3)';
    });
    
    media.addEventListener('pause', () => {
        media.parentElement.style.boxShadow = '';
    });
});

// ===== EFECTO PARALLAX EN HERO (solo index) =====
if (document.querySelector('.hero')) {
    window.addEventListener('scroll', () => {
        const hero = document.querySelector('.hero');
        const scrolled = window.pageYOffset;
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - (scrolled * 0.002);
    });
}

// ===== PREVENIR ARRASTRE DE IMÁGENES =====
document.querySelectorAll('img').forEach(img => {
    img.addEventListener('dragstart', (e) => e.preventDefault());
});

console.log('🎨 Multimedia Pro - Scripts cargados correctamente');