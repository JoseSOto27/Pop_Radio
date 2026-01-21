document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('ranking-container');
    
    // Creamos un objeto de audio independiente para los previews del ranking
    const reproductorPreview = new Audio(); 
    let botonActivo = null;

    async function cargarTop10() {
        if (!container) return;

        try {
            // Buscamos los éxitos pop actuales en México
            const url = `https://itunes.apple.com/search?term=pop&limit=10&entity=song&country=mx`;            
            const response = await fetch(url);
            const data = await response.json();
            const canciones = data.results;

            container.innerHTML = ""; 

            canciones.forEach((item, index) => {
                const card = document.createElement('div');
                card.className = 'ranking-card'; // Clase para el diseño responsivo
                
                // Mejoramos la calidad de la portada de 100x100 a 400x400
                const coverUrl = item.artworkUrl100.replace('100x100', '400x400');
                
                card.innerHTML = `
                    <span class="rank-number">${(index + 1).toString().padStart(2, '0')}</span>
                    <div class="card-cover">
                        <img src="${coverUrl}" alt="${item.trackName}">
                        <button class="btn-preview" data-url="${item.previewUrl}">▶</button>
                    </div>
                    <div class="card-info">
                        <p class="song-name"><strong>${item.trackName}</strong></p>
                        <p class="artist-name">${item.artistName}</p>
                    </div>
                `;
                container.appendChild(card);
            });

            // Delegación de eventos para manejar los clics en los botones de Play del ranking
            container.addEventListener('click', (e) => {
                const boton = e.target.closest('.btn-preview');
                if (!boton) return;

                const urlPreview = boton.getAttribute('data-url');

                // Si el mismo preview está sonando, lo pausamos
                if (!reproductorPreview.paused && reproductorPreview.src === urlPreview) {
                    reproductorPreview.pause();
                    boton.innerText = "▶";
                    return;
                }

                // Resetear todos los botones de la lista a "Play"
                document.querySelectorAll('.btn-preview').forEach(b => b.innerText = "▶");

                // Configurar nueva canción y reproducir
                reproductorPreview.src = urlPreview;
                reproductorPreview.play()
                    .then(() => {
                        boton.innerText = "■"; // Cambia a icono de stop
                    })
                    .catch(error => {
                        console.error("Error al reproducir preview:", error);
                    });

                // Al terminar el audio, resetear el botón
                reproductorPreview.onended = () => { 
                    boton.innerText = "▶"; 
                };
            });

        } catch (error) {
            console.error("Error cargando el ranking:", error);
            container.innerHTML = "<p style='color:white; text-align:center;'>No se pudo cargar el ranking en este momento.</p>";
        }
    }

    // Iniciar la carga del ranking
    cargarTop10();
});