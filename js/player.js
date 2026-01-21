document.addEventListener('DOMContentLoaded', () => {
    const audio = document.getElementById('radioStream');
    const heroPlayBtn = document.getElementById('playBtn');
    const stickyPlayBtn = document.getElementById('stickyPlayBtn');
    const bars = document.getElementById('bars');
    const eqBars = document.querySelectorAll('.eq-bar');

    // URL de streaming configurada para evitar fallos de conexión inicial
    const urlStreaming = 'https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_SC.mp3'; 

    // --- FUNCIÓN PRINCIPAL DE CONTROL ---
    function toggleAudio() {
        if (audio.paused || audio.src === "" || audio.src !== urlStreaming) {
            // 1. Iniciar carga: Refrescamos el SRC para asegurar conexión en vivo
            audio.src = urlStreaming;
            audio.load(); 

            // Mostramos el spinner de carga inmediatamente para dar feedback al usuario
            const loadingIcon = '<i class="fas fa-circle-notch fa-spin"></i>';
            heroPlayBtn.innerHTML = loadingIcon;
            stickyPlayBtn.innerHTML = loadingIcon;

            audio.play().catch(e => {
                console.error("Error crítico de reproducción:", e);
                actualizarIconos('play');
            });
        } else {
            // 2. Pausa: Cortamos la fuente para ahorrar datos del usuario
            audio.pause();
            audio.src = ""; 
            actualizarIconos('play');
        }
    }

    // --- HELPER PARA ACTUALIZAR ICONOS ---
    function actualizarIconos(estado) {
        const icon = estado === 'pause' ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
        heroPlayBtn.innerHTML = icon;
        stickyPlayBtn.innerHTML = icon;
    }

    // --- EVENTOS AUTOMÁTICOS DEL ELEMENTO AUDIO ---
    // Se dispara cuando el audio finalmente comienza a sonar
    audio.addEventListener('playing', () => {
        actualizarIconos('pause');
        if(bars) bars.classList.remove('hidden-bars');
        eqBars.forEach(bar => bar.style.animationPlayState = 'running');
    });

    // Se dispara si el audio se detiene para cargar (buffering)
    audio.addEventListener('waiting', () => {
        const loadingIcon = '<i class="fas fa-circle-notch fa-spin"></i>';
        heroPlayBtn.innerHTML = loadingIcon;
        stickyPlayBtn.innerHTML = loadingIcon;
    });

    // Se dispara al pausar
    audio.addEventListener('pause', () => {
        actualizarIconos('play');
        if(bars) bars.classList.add('hidden-bars');
        eqBars.forEach(bar => bar.style.animationPlayState = 'paused');
    });

    // --- LISTENERS DE CLIC ---
    heroPlayBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAudio();
    });

    stickyPlayBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAudio();
    });
});