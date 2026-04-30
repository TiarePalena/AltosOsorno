// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');

    // Animar icono de hamburguesa
    const spans = hamburger.querySelectorAll('span');
    if (navMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(7px, 7px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(7px, -7px)';
    } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
});

// Dropdown para móvil
const dropdowns = document.querySelectorAll('.dropdown');
dropdowns.forEach(dropdown => {
    const link = dropdown.querySelector('a');
    link.addEventListener('click', (e) => {
        // En móvil, prevenir navegación y mostrar/ocultar dropdown
        if (window.innerWidth <= 768) {
            e.preventDefault();
            dropdown.classList.toggle('active');
        }
    });
});

// cerrar menu al hacer click en un enlace
const navLinks = document.querySelectorAll('.nav-menu a');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        // No cerrar si es un dropdown en móvil
        const isMobileDropdown = link.closest('.dropdown') && window.innerWidth <= 768;
        
        if (!isMobileDropdown) {
            navMenu.classList.remove('active');
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
            
            // Cerrar todos los dropdowns
            dropdowns.forEach(d => d.classList.remove('active'));
        }
    });
});

// cerrar menu al hacer click en el botón de conversemos (móvil)
const navBtnMobile = document.querySelector('.nav-btn-mobile a');
if (navBtnMobile) {
    navBtnMobile.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            navMenu.classList.remove('active');
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });
}

// scrool suave para enlaces internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offsetTop = target.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// estilos de navbar al hacer scroll
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.padding = '10px 0';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.padding = '15px 0';
        navbar.style.boxShadow = 'none';
    }

    lastScroll = currentScroll;
});

// Generar ID único para cada conversión
function generateConversionId() {
    return 'CONV-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Leer parámetros UTM de la URL (o de sessionStorage si ya se capturaron antes)
function getUtmParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign'];
    const utms = {};
    utmKeys.forEach(function(key) {
        const val = urlParams.get(key);
        if (val) { sessionStorage.setItem(key, val); }
        utms[key] = sessionStorage.getItem(key) || '';
    });
    return utms;
}

// Enviar datos a Google Sheets via Apps Script
function sendToGoogleSheets(data) {
    const appsScriptUrl = 'https://script.google.com/macros/s/AKfycbw5RkAsFLdNT6bzKCDRcWpf8M4Dg33ru0OZZg8nCsDf0DIW29w_wCfx2Kw9O_3F_95m/exec';
    fetch(appsScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).catch(function() {});
}

// Función para mostrar thank you page
function showThankYouPage(data) {
    const footerForm = document.querySelector('.footer-form');
    if (footerForm) {
        footerForm.innerHTML = `
            <div style="text-align: center; padding: 50px 0;">
                <div style="background: rgba(43, 68, 58, 0.1); border: 2px solid #2b443a; border-radius: 15px; padding: 50px; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2b443a; margin-bottom: 20px; font-size: 2.5rem;">¡Gracias por tu interés!</h2>
                    <p style="color: #666; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
                        Hemos recibido tu solicitud correctamente. Nuestro equipo se contactará contigo pronto para brindarte más información sobre Altos de Osorno.
                    </p>
                    <p style="color: #999; font-size: 14px; margin-bottom: 20px;">
                        <strong>Datos recibidos:</strong><br>
                        Nombre: ${data.nombre}<br>
                        Email: ${data.email}<br>
                        Teléfono: ${data.telefono}
                    </p>
                    <button onclick="window.history.pushState({}, '', window.location.pathname); location.reload();" style="background: #efb550; color: #2b443a; padding: 12px 30px; border: none; border-radius: 34px; font-weight: 600; cursor: pointer; display: inline-block;">Volver al sitio</button>
                </div>
            </div>
        `;
    }
}

// Detectar si hay parámetros de éxito en la URL al cargar
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('ref')) {
        const nombre = urlParams.get('nombre') || '';
        const email = urlParams.get('email') || '';
        const telefono = urlParams.get('telefono') || '';
        
        const data = { nombre, email, telefono };
        showThankYouPage(data);
    }
});

// Validación de teléfono con libphonenumber-js
// Esperar a que libphonenumber-js se cargue
function waitForLibphonenumber(callback, maxAttempts = 50) {
    let attempts = 0;
    const checkLib = setInterval(() => {
        attempts++;
        if (window.libphonenumberJs) {
            clearInterval(checkLib);
            callback();
        } else if (attempts >= maxAttempts) {
            clearInterval(checkLib);
            console.error('libphonenumber-js no se cargó');
            callback(); // Ejecutar callback de todas formas con validación fallback
        }
    }, 100);
}

function setupPhoneInputValidation() {
    const phoneInput = document.getElementById('phone-input');
    const phoneError = document.getElementById('phone-error');
    
    if (!phoneInput) return;
    
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.trim();
        
        if (!value) {
            phoneError.style.display = 'none';
            e.target.dataset.isValid = 'false';
            return;
        }
        
        // Limpiar: solo permitir dígitos, +, espacios y guiones
        value = value.replace(/[^\d\+\s\-]/g, '');
        e.target.value = value;
        
        // Quitar espacios para la validación
        const cleanValue = value.replace(/\s/g, '');
        
        let isValid = false;
        let formatted = value;
        
        // Usar libphonenumber-js si está disponible
        if (window.libphonenumberJs && window.libphonenumberJs.isValidPhoneNumber) {
            try {
                const { isValidPhoneNumber, parsePhoneNumber } = window.libphonenumberJs;
                
                // Determinar país
                let countryCode = undefined;
                if (!cleanValue.startsWith('+')) {
                    countryCode = 'CL'; // Asumir Chile si no tiene +
                }
                
                // Validar
                if (isValidPhoneNumber(cleanValue, countryCode)) {
                    isValid = true;
                    
                    // Intentar formatear
                    try {
                        const parsed = parsePhoneNumber(cleanValue, countryCode);
                        formatted = parsed.formatInternational();
                    } catch (e) {
                        formatted = value;
                    }
                } else {
                    isValid = false;
                }
            } catch (error) {
                console.error('Error validando:', error);
                isValid = false;
            }
        } else {
            // Fallback: validación simple si libphonenumber no está disponible
            const digitsOnly = cleanValue.replace(/[^\d]/g, '');
            
            if (cleanValue.startsWith('+56')) {
                isValid = digitsOnly.length === 11; // +56 + 9 dígitos
            } else if (cleanValue.startsWith('+')) {
                isValid = digitsOnly.length >= 7 && digitsOnly.length <= 15;
            } else {
                isValid = digitsOnly.length === 9; // 9 dígitos chile
            }
        }
        
        // Actualizar UI
        if (isValid) {
            e.target.dataset.isValid = 'true';
            phoneError.style.display = 'none';
            e.target.value = formatted;
        } else {
            e.target.dataset.isValid = 'false';
            e.target.value = value;
            phoneError.style.display = 'block';
            phoneError.textContent = '✗ Número inválido. Ejemplo: 912345678 o +56912345678';
        }
    });
    
    phoneInput.addEventListener('blur', (e) => {
        const value = e.target.value.trim();
        if (!value) {
            phoneError.style.display = 'none';
            e.target.dataset.isValid = 'false';
            return;
        }
        
        if (e.target.dataset.isValid !== 'true') {
            phoneError.style.display = 'block';
        }
    });
    
    phoneInput.addEventListener('focus', (e) => {
        if (e.target.dataset.isValid === 'true') {
            phoneError.style.display = 'none';
        }
    });
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        waitForLibphonenumber(() => {
            setupPhoneInputValidation();
        });
    });
} else {
    waitForLibphonenumber(() => {
        setupPhoneInputValidation();
    });
}

// Manejador de envío de formulario
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validar teléfono antes de enviar
        const phoneInput = document.getElementById('phone-input');
        const phoneError = document.getElementById('phone-error');
        
        if (!phoneInput || !phoneInput.value.trim()) {
            phoneError.style.display = 'block';
            phoneError.textContent = '✗ El teléfono es requerido';
            return;
        }
        
        try {
            const phoneValue = phoneInput.value.trim();
            
            if (!phoneValue) {
                phoneError.style.display = 'block';
                phoneError.textContent = '✗ El teléfono es requerido';
                return;
            }
            
            const cleanValue = phoneValue.replace(/\s/g, '');
            let isValid = false;
            
            // Usar libphonenumber-js si está disponible
            if (window.libphonenumberJs && window.libphonenumberJs.isValidPhoneNumber) {
                try {
                    const { isValidPhoneNumber } = window.libphonenumberJs;
                    
                    let countryCode = undefined;
                    if (!cleanValue.startsWith('+')) {
                        countryCode = 'CL';
                    }
                    
                    isValid = isValidPhoneNumber(cleanValue, countryCode);
                } catch (e) {
                    isValid = false;
                }
            } else {
                // Fallback: validación simple
                const digitsOnly = cleanValue.replace(/[^\d]/g, '');
                
                if (cleanValue.startsWith('+56')) {
                    isValid = digitsOnly.length === 11;
                } else if (cleanValue.startsWith('+')) {
                    isValid = digitsOnly.length >= 7 && digitsOnly.length <= 15;
                } else {
                    isValid = digitsOnly.length === 9;
                }
            }
            
            if (!isValid) {
                phoneError.style.display = 'block';
                phoneError.textContent = '✗ Número inválido';
                return;
            }
        } catch (err) {
            phoneError.style.display = 'block';
            phoneError.textContent = '✗ Número inválido';
            return;
        }

        // Get form data
        const formData = new FormData(contactForm);
        const data = {
            nombre: formData.get('nombre'),
            email: formData.get('email'),
            telefono: phoneInput.value.trim(), // Usar el teléfono validado y formateado
            mensaje: formData.get('mensaje')
        };
        
        const conversionId = generateConversionId();
        
        // Desabilitar botón de envío
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        // PARA PRUEBAS: Simular respuesta exitosa (cambiar a false cuando el webhook esté configurado)
        const isTestMode = false;
        
        if (isTestMode) {
            // Simular respuesta exitosa
            
            // Evento para Google Analytics CON ID DE CONVERSIÓN
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submission', {
                    'conversion_id': conversionId,
                    'email': data.email,
                    'proyecto': 'Altos de Osorno'
                });
            }
            
            // Mostrar thank you page
            showThankYouPage(data);
            
            // Cambiar URL sin redirigir
            const params = new URLSearchParams({
                ref: conversionId,
                nombre: data.nombre,
                email: data.email,
                telefono: data.telefono
            });
            
            window.history.pushState({ ref: conversionId, data: data }, '', '?' + params.toString() + '#footer');
            
        } else {
            // Enviar datos al webhook.
            const webhookUrl = 'https://auto.portalterreno.com/webhook/83b9a342-e8b8-4d47-be5a-165fdcc96146';
            
            fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (response.ok) {
                    
                    // Evento para Google Analytics
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'form_submission', {
                            'conversion_id': conversionId,
                            'email': data.email,
                            'proyecto': 'Altos de Osorno'
                        });
                    }
                    
                    // Enviar a Google Sheets
                    var utms = getUtmParams();
                    sendToGoogleSheets({
                        nombre: data.nombre,
                        email: data.email,
                        telefono: data.telefono,
                        proyecto: 'Altos de Osorno',
                        plan: formData.get('tiempo_compra') || '',
                        utm_source: utms.utm_source,
                        utm_medium: utms.utm_medium,
                        utm_campaign: utms.utm_campaign,
                        origen: 'Formulario Contacto'
                    });

                    // Mostrar thank you page
                    showThankYouPage(data);
                    
                    // Cambiar URL
                    const params = new URLSearchParams({
                        ref: conversionId,
                        nombre: data.nombre,
                        email: data.email,
                        telefono: data.telefono
                    });
                    
                    window.history.pushState({ ref: conversionId, data: data }, '', '?' + params.toString() + '#footer');
                } else {
                    if (submitBtn) submitBtn.disabled = false;
                    phoneError.style.display = 'block';
                    phoneError.textContent = '✗ Hubo un error al enviar tu mensaje. Por favor intenta nuevamente.';
                }
            })
            .catch(error => {
                if (submitBtn) submitBtn.disabled = false;
                phoneError.style.display = 'block';
                phoneError.textContent = '✗ Hubo un error al enviar tu mensaje. Por favor intenta nuevamente.';
            });
        }
    });
}

// Animaciones al hacer scroll usando Intersection Observer
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            entry.target.classList.remove('will-animate');
        }
    });
}, observerOptions);

// Seleccionar elementos a animar
const animatedElements = document.querySelectorAll('.animate-on-scroll, .gallery-item, .place-card, .feature-item');

// Aplicar clase initial will-animate para ocultar inicialmente y observar
animatedElements.forEach(el => {
    if (!el.classList.contains('active')) {
        el.classList.add('will-animate');
    }
    observer.observe(el);
});

// Lightbox para galería
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.querySelector('.lightbox-caption');
const closeBtn = document.querySelector('.lightbox-close');
const prevBtn = document.querySelector('.lightbox-prev');
const nextBtn = document.querySelector('.lightbox-next');
const galleryItems = document.querySelectorAll('.gallery-item img');

let currentImageIndex = 0;

// Abrir lightbox al hacer clic en imagen
galleryItems.forEach((img, index) => {
    img.addEventListener('click', () => {
        openLightbox(index);
    });
});

function openLightbox(index) {
    currentImageIndex = index;
    lightbox.style.display = 'block';
    document.body.style.overflow = 'hidden';
    updateLightboxImage();
}

function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function updateLightboxImage() {
    const img = galleryItems[currentImageIndex];
    lightboxImg.src = img.src;
    lightboxCaption.textContent = img.alt;
}

function showNext() {
    currentImageIndex = (currentImageIndex + 1) % galleryItems.length;
    updateLightboxImage();
}

function showPrev() {
    currentImageIndex = (currentImageIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightboxImage();
}

// Event listeners
closeBtn.addEventListener('click', closeLightbox);
nextBtn.addEventListener('click', showNext);
prevBtn.addEventListener('click', showPrev);

// Cerrar al hacer clic fuera de la imagen
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

// Navegación con teclado
document.addEventListener('keydown', (e) => {
    if (lightbox.style.display === 'block') {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
    }
});

// WhatsApp Modal
function abrirWhatsAppModal() {
    const modal = document.getElementById('whatsapp-modal');
    if (modal) {
        modal.classList.add('active');
    }
}

function cerrarWhatsAppModal() {
    const modal = document.getElementById('whatsapp-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Configurar WhatsApp después de que el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupWhatsApp);
} else {
    setupWhatsApp();
}

function setupWhatsApp() {
    
    // Evento click para el botón flotante
    const whatsappFloat = document.getElementById('whatsapp-float');
    
    if (whatsappFloat) {
        whatsappFloat.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            abrirWhatsAppModal();
        });
    }

    // Cerrar modal al hacer click en X
    const whatsappClose = document.querySelector('.whatsapp-close');
    if (whatsappClose) {
        whatsappClose.addEventListener('click', cerrarWhatsAppModal);
    }

    // Cerrar modal al hacer click fuera
    const whatsappModal = document.getElementById('whatsapp-modal');
    if (whatsappModal) {
        window.addEventListener('click', function(e) {
            if (e.target === whatsappModal) {
                cerrarWhatsAppModal();
            }
        });
    }

    // Manejo del input de teléfono
    const wsPhoneInput = document.getElementById('ws-phone');
    if (wsPhoneInput) {
        wsPhoneInput.addEventListener('input', (e) => {
            // Solo permitir números, +, espacios, guiones
            let value = e.target.value;
            value = value.replace(/[^\d\+\s\-]/g, '');
            e.target.value = value;
        });
    }

    // Manejo del envío del formulario WhatsApp
    const whatsappForm = document.getElementById('whatsapp-form');
    if (whatsappForm) {
        whatsappForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const nombre = document.getElementById('ws-nombre').value;
            const email = document.getElementById('ws-email').value;
            const telefonoInput = document.getElementById('ws-phone').value;
            const mensaje = document.getElementById('ws-mensaje').value;
            
            // Validar teléfono
            const cleanPhone = telefonoInput.replace(/\s/g, '');
            let isValid = false;
            
            if (window.libphonenumberJs && window.libphonenumberJs.isValidPhoneNumber) {
                try {
                    const { isValidPhoneNumber } = window.libphonenumberJs;
                    
                    let countryCode = undefined;
                    if (!cleanPhone.startsWith('+')) {
                        countryCode = 'CL';
                    }
                    
                    isValid = isValidPhoneNumber(cleanPhone, countryCode);
                } catch (e) {
                    isValid = false;
                }
            } else {
                // Fallback: validación simple
                const digitsOnly = cleanPhone.replace(/[^\d]/g, '');
                
                if (cleanPhone.startsWith('+56')) {
                    isValid = digitsOnly.length === 11;
                } else if (cleanPhone.startsWith('+')) {
                    isValid = digitsOnly.length >= 7 && digitsOnly.length <= 15;
                } else {
                    isValid = digitsOnly.length === 9;
                }
            }
            
            if (!isValid) {
                alert('Por favor ingresa un número de teléfono válido');
                return;
            }
            
            // Formatear el teléfono para el mensaje
            let telefonoFormato = telefonoInput;
            if (!telefonoInput.startsWith('+')) {
                // Si no tiene +, agregarlo asumiendo Chile
                telefonoFormato = '+56 ' + cleanPhone;
            }
            
            const numeroWhatsApp = '56940329987';
            const textoMensaje = `¡Hola! Visité la página de *Altos de Osorno* y me interesa el proyecto _www.altososorno.cl_\n\n*Mis datos:*\nNombre: ${nombre}\nEmail: ${email}\nTeléfono: ${telefonoFormato}\nMensaje: ${mensaje}\n\n¿Me podrías dar más info?`;
            
            const enlaceWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoMensaje)}`;
            
            // Webhook de n8n para capturar lead
            const webhookN8N = 'https://auto.portalterreno.com/webhook/83b9a342-e8b8-4d47-be5a-165fdcc96146';
            
            // Enviar datos al webhook
            fetch(webhookN8N, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    nombre,
                    email,
                    telefono: telefonoFormato,
                    mensaje,
                    timestamp: new Date().toISOString(),
                    origen: 'Formulario WhatsApp'
                })
            }).catch(() => {});

            // Enviar a Google Sheets
            var utmsWs = getUtmParams();
            sendToGoogleSheets({
                nombre: nombre,
                email: email,
                telefono: telefonoFormato,
                proyecto: 'Altos de Osorno',
                plan: document.getElementById('ws-tiempo-compra') ? document.getElementById('ws-tiempo-compra').value : '',
                utm_source: utmsWs.utm_source,
                utm_medium: utmsWs.utm_medium,
                utm_campaign: utmsWs.utm_campaign,
                origen: 'Formulario WhatsApp'
            });
            
            // Abrir WhatsApp
            window.open(enlaceWhatsApp, '_blank');
            
            // Mostrar mensaje de éxito al cliente
            const formContainer = document.querySelector('.whatsapp-modal-content');
            if (formContainer) {
                formContainer.innerHTML = `
                    <div style="text-align: center; padding: 30px 0;">
                        <h2 style="color: #25D366; margin-bottom: 15px; font-size: 24px;">¡Gracias por contactarnos! ✓</h2>
                        <p style="color: #666; font-size: 16px; margin-bottom: 20px;">
                            Tu mensaje ha sido enviado correctamente.<br>
                            Nos comunicaremos contigo pronto.
                        </p>
                        <button onclick="location.reload()" style="background: #25D366; color: white; border: none; padding: 12px 30px; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; margin-top: 20px;">
                            Cerrar
                        </button>
                    </div>
                `;
            }
            
            // Limpiar formulario después de 2 segundos
            setTimeout(() => {
                whatsappForm.reset();
                cerrarWhatsAppModal();
            }, 2000);
        });
    } else {
        console.log('✗ Formulario WhatsApp no encontrado');
    }
}

// funcionalidad masterplan
document.addEventListener('DOMContentLoaded', function() {
    const masterplanImage = document.getElementById('masterplanImage');
    const masterplanModal = document.getElementById('masterplanModal');
    const masterplanModalClose = document.querySelector('.masterplan-modal-close');

    if (masterplanImage) {
        masterplanImage.addEventListener('click', () => {
            if (masterplanModal) {
                masterplanModal.classList.add('show');
                document.body.style.overflow = 'hidden';
            }
        });
    }

    if (masterplanModalClose) {
        masterplanModalClose.addEventListener('click', () => {
            if (masterplanModal) {
                masterplanModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // Cerrar modal al hacer click fuera de la imagen
    if (masterplanModal) {
        masterplanModal.addEventListener('click', (e) => {
            if (e.target === masterplanModal) {
                masterplanModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // Cerrar modal con tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && masterplanModal && masterplanModal.classList.contains('show')) {
            masterplanModal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    });
});
