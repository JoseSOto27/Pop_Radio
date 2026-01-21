document.addEventListener('DOMContentLoaded', () => {
    // --- 1. CONFIGURACIÓN DE CONEXIÓN ---
    const SUPABASE_URL = 'https://tpjesjxcxtrsjiqermgr.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_3W1Tub6CM1S7dSIjnrjECg_bhzdYDYs';
    
    // Inicializar el cliente de Supabase
    const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    const chatForm = document.getElementById('form-pedidos');
    const chatBox = document.getElementById('chat-box');

    // --- 2. FUNCIÓN PARA PINTAR MENSAJES EN EL CHAT ---
    function agregarMensajeAlDOM(data) {
        if (!chatBox) return;

        // Si es el primer mensaje, limpiamos el texto de "Cargando..."
        if (chatBox.querySelector('.system')) {
            chatBox.innerHTML = '';
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = 'message animate-msg'; // Clase para animación CSS
        
        messageDiv.innerHTML = `
            <span class="name">${(data.nombre || 'Anónimo').toUpperCase()} PIDE:</span>
            <span class="text">🎵 ${data.cancion || 'Sin canción'}</span>
        `;
        
        chatBox.appendChild(messageDiv);
        
        // Auto-scroll al final del chat
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // --- 3. CARGA DEL HISTORIAL (Los últimos 20 pedidos) ---
    async function cargarHistorial() {
        try {
            const { data, error } = await _supabase
                .from('pedidos')
                .select('*')
                .order('created_at', { ascending: true })
                .limit(20);

            if (error) throw error;

            if (data && data.length > 0) {
                chatBox.innerHTML = ''; 
                data.forEach(p => agregarMensajeAlDOM(p));
            } else {
                chatBox.innerHTML = '<div class="message system">No hay pedidos recientes. ¡Sé el primero!</div>';
            }
        } catch (err) {
            console.error("Error historial:", err.message);
        }
    }

    // --- 4. ENVÍO DE NUEVOS PEDIDOS ---
    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const fd = new FormData(chatForm);
            const valorNombre = fd.get('nombreUsuario').trim();
            const valorCancion = fd.get('cancionUsuario').trim();

            if (!valorNombre || !valorCancion) return;

            // Insertar en la tabla 'pedidos' de Supabase
            const { error } = await _supabase
                .from('pedidos')
                .insert([{ 
                    nombre: valorNombre, 
                    cancion: valorCancion 
                }]);

            if (error) {
                console.error("Error al enviar:", error.message);
                alert("No se pudo enviar el pedido. Intenta de nuevo.");
            } else {
                chatForm.reset(); // Limpiar formulario tras éxito
            }
        });
    }

    // --- 5. REALTIME (Escuchar nuevos datos en vivo) ---
    _supabase
        .channel('chat-radio')
        .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'pedidos' 
        }, payload => {
            agregarMensajeAlDOM(payload.new);
        })
        .subscribe();

    // Iniciar carga
    cargarHistorial();
});