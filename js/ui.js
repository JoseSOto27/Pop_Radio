document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. MENÚ MÓVIL (HAMBURGUESA) ---
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuToggle.classList.toggle('is-active'); // Para animar las rayitas a una X
        });

        // Cerrar menú al hacer clic en cualquier enlace
        document.querySelectorAll('#navMenu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('is-active');
            });
        });
    }

    // --- 2. SISTEMA DE HORARIOS "AL AIRE" ---
    function updateLiveSchedule() {
        const now = new Date();
        const currentHour = now.getHours();
        const cards = document.querySelectorAll('.show-card');

        cards.forEach(card => {
            const start = parseInt(card.getAttribute('data-start'));
            const end = parseInt(card.getAttribute('data-end'));

            card.classList.remove('active');
            const oldBadge = card.querySelector('.status-badge');
            if (oldBadge) oldBadge.remove();

            // Lógica para resaltar el programa actual
            if (currentHour >= start && currentHour < end) {
                card.classList.add('active');
                const badge = document.createElement('div');
                badge.className = 'status-badge';
                badge.innerText = 'AL AIRE';
                card.appendChild(badge);
            }
        });
    }

    // --- 3. NOTICIAS AUTOMÁTICAS (GNEWS API) ---
    async function cargarNoticiasGNews() {
        const TOKEN = '1b5d1f768ee389f4ad6691661bf078b9'; 
        const url = `https://gnews.io/api/v4/search?q=musica%20pop&lang=es&max=6&apikey=${TOKEN}`;

        const container = document.getElementById('news-container');
        if (!container) return;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (data.articles) {
                container.innerHTML = ''; // Limpiar el cargando
                data.articles.forEach(articulo => {
                    const newsCard = document.createElement('article');
                    newsCard.className = 'news-card-mini';
                    
                    // Imagen con respaldo por si falla el enlace original
                    const imgUrl = articulo.image || 'https://images.unsplash.com/photo-1514525253361-bee8718a7439?w=500';

                    newsCard.innerHTML = `
                        <div class="news-img-mini">
                            <img src="${imgUrl}" alt="Noticia" onerror="this.src='https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500';">
                        </div>
                        <div class="news-content-mini">
                            <h3>${articulo.title.substring(0, 70)}...</h3>
                            <a href="${articulo.url}" target="_blank" class="read-more-mini">Leer noticia →</a>
                        </div>
                    `;
                    container.appendChild(newsCard);
                });
            }
        } catch (error) {
            console.error("Error noticias:", error);
            container.innerHTML = "<p>Tendencias no disponibles temporalmente.</p>";
        }
    }

    // --- 4. BOTÓN VOLVER ARRIBA ---
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- INICIALIZACIÓN ---
    updateLiveSchedule();
    cargarNoticiasGNews();
    
    // Revisar cambio de programa cada minuto
    setInterval(updateLiveSchedule, 60000);
});

window.addEventListener('load', () => {
    const loader = document.getElementById('preloader');
    
    // Le damos un pequeño margen de 500ms para que la transición sea suave
    setTimeout(() => {
        loader.classList.add('preloader-hidden');
    }, 500);
});