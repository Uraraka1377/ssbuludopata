// ============================================
// VARIABLES GLOBALES
// ============================================

let jugadores = JSON.parse(localStorage.getItem('smash_jugadores')) || [];
let invitados = JSON.parse(localStorage.getItem('smash_invitados')) || [];
let pote = parseInt(localStorage.getItem('smash_pote')) || 0;
let historialPote = JSON.parse(localStorage.getItem('smash_historial_pote')) || [];
let partidas = JSON.parse(localStorage.getItem('smash_partidas')) || [];
let partidaActualId = null;
let participantesActuales = [];

// ============================================
// FUNCIONES DE GUARDADO
// ============================================

function guardarDatos() {
    localStorage.setItem('smash_jugadores', JSON.stringify(jugadores));
    localStorage.setItem('smash_invitados', JSON.stringify(invitados));
    localStorage.setItem('smash_pote', pote.toString());
    localStorage.setItem('smash_historial_pote', JSON.stringify(historialPote));
}

function guardarPartidas() {
    localStorage.setItem('smash_partidas', JSON.stringify(partidas));
}

// ============================================
// FUNCIONES DE JUGADORES
// ============================================

function actualizarListaJugadores() {
    const lista = document.getElementById('listaJugadores');
    lista.innerHTML = '';
    
    const todosJugadores = [...jugadores, ...invitados];
    
    if (todosJugadores.length === 0) {
        lista.innerHTML = '<li style="text-align: center; color: #888;">No hay jugadores registrados</li>';
        return;
    }
    
    todosJugadores.forEach((jugador, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${jugador}</span>
            <button onclick="eliminarJugador(${index}, ${index >= jugadores.length})" class="eliminar-participante">
                <i class="fas fa-trash"></i>
            </button>
        `;
        lista.appendChild(li);
    });
    
    actualizarSelectParticipantes();
}

function agregarJugador(nombre, esInvitado = false) {
    if (!nombre.trim()) {
        alert('Por favor ingresa un nombre');
        return;
    }
    
    if (esInvitado) {
        invitados.push(nombre);
    } else {
        jugadores.push(nombre);
    }
    
    guardarDatos();
    actualizarListaJugadores();
}

function eliminarJugador(index, esInvitado) {
    if (esInvitado) {
        invitados.splice(index - jugadores.length, 1);
    } else {
        jugadores.splice(index, 1);
    }
    
    guardarDatos();
    actualizarListaJugadores();
}

function actualizarSelectParticipantes() {
    const todosJugadores = [...jugadores, ...invitados];
    const selects = document.querySelectorAll('.select-jugador');
    
    selects.forEach(select => {
        const valorActual = select.value;
        select.innerHTML = '<option value="">Seleccionar jugador...</option>';
        
        todosJugadores.forEach(jugador => {
            const option = document.createElement('option');
            option.value = jugador;
            option.textContent = jugador;
            select.appendChild(option);
        });
        
        if (todosJugadores.includes(valorActual)) {
            select.value = valorActual;
        }
    });
}

// ============================================
// SISTEMA DE PESTAÑAS
// ============================================

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');
        
        if (tabId === 'pote') {
            actualizarPote();
        } else if (tabId === 'partidas') {
            actualizarListaPartidas();
        } else if (tabId === 'apuesta') {
            actualizarSelectorPartidas();
            if (partidaActualId) {
                mostrarApuestasDePartida(partidaActualId);
            }
        }
    });
});

// ============================================
// PESTAÑA JUGADORES - EVENTOS
// ============================================

document.getElementById('agregarJugador').addEventListener('click', () => {
    const input = document.getElementById('nuevoJugador');
    agregarJugador(input.value, false);
    input.value = '';
    input.focus();
});

document.getElementById('agregarInvitado').addEventListener('click', () => {
    const input = document.getElementById('nuevoInvitado');
    agregarJugador(input.value, true);
    input.value = '';
    input.focus();
});

// ============================================
// SELECT PERSONALIZADO TIPO APUESTA
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Selector de tipo de apuesta
    const selector = document.getElementById('tipoApuestaSelector');
    const opciones = document.getElementById('tipoApuestaOpciones');
    const texto = document.getElementById('tipoApuestaTexto');
    const hiddenInput = document.getElementById('tipoApuesta');
    
    if (selector && opciones) {
        selector.addEventListener('click', function(e) {
            e.stopPropagation();
            opciones.classList.toggle('mostrar');
            selector.classList.toggle('abierto');
        });
        
        document.querySelectorAll('.opcion-apuesta').forEach(opcion => {
            opcion.addEventListener('click', function() {
                const valor = this.getAttribute('data-value');
                const textoOpcion = this.querySelector('span').textContent;
                
                texto.textContent = textoOpcion;
                hiddenInput.value = valor;
                
                document.querySelectorAll('.opcion-apuesta').forEach(o => {
                    o.classList.remove('seleccionada');
                });
                this.classList.add('seleccionada');
                
                opciones.classList.remove('mostrar');
                selector.classList.remove('abierto');
            });
        });
        
        document.addEventListener('click', function(e) {
            if (!selector.contains(e.target) && !opciones.contains(e.target)) {
                opciones.classList.remove('mostrar');
                selector.classList.remove('abierto');
            }
        });
        
        opciones.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
    
    // Selector de partida
    const partidaSelector = document.getElementById('partidaSelector');
    const partidaOpciones = document.getElementById('partidaOpciones');
    
    if (partidaSelector && partidaOpciones) {
        partidaSelector.addEventListener('click', function(e) {
            e.stopPropagation();
            partidaOpciones.classList.toggle('mostrar');
            partidaSelector.classList.toggle('abierto');
        });
        
        document.addEventListener('click', function(e) {
            if (!partidaSelector.contains(e.target) && !partidaOpciones.contains(e.target)) {
                partidaOpciones.classList.remove('mostrar');
                partidaSelector.classList.remove('abierto');
            }
        });
    }
    
    // Checkbox apuesta final
    const checkboxFinal = document.getElementById('esApuestaFinal');
    const infoPoteFinal = document.getElementById('infoPoteFinal');
    
    if (checkboxFinal) {
        checkboxFinal.addEventListener('change', function() {
            if (infoPoteFinal) {
                infoPoteFinal.style.display = this.checked ? 'block' : 'none';
            }
            actualizarInfoPote();
        });
    }
});

// ============================================
// FUNCIONES PARA PARTIDAS
// ============================================

function crearPartida(fecha, hora, notas) {
    const nuevaPartida = {
        id: Date.now(),
        fecha: fecha || new Date().toISOString().split('T')[0],
        hora: hora || new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}),
        notas: notas || '',
        estado: 'activa',
        apuestas: [],
        resultadosFinales: {}
    };
    
    partidas.push(nuevaPartida);
    guardarPartidas();
    actualizarListaPartidas();
    actualizarSelectorPartidas();
    
    return nuevaPartida.id;
}

function actualizarListaPartidas() {
    const listaActivas = document.getElementById('listaPartidas');
    const listaFinalizadas = document.getElementById('partidasFinalizadas');
    
    if (!listaActivas || !listaFinalizadas) return;
    
    listaActivas.innerHTML = '';
    listaFinalizadas.innerHTML = '';
    
    if (partidas.length === 0) {
        listaActivas.innerHTML = '<div class="resultado-item">No hay partidas creadas</div>';
        return;
    }
    
    const partidasOrdenadas = [...partidas].sort((a, b) => b.id - a.id);
    
    partidasOrdenadas.forEach(partida => {
        const card = document.createElement('div');
        card.className = 'resultado-item';
        card.style.cursor = 'pointer';
        card.style.marginBottom = '15px';
        
        const numApuestas = partida.apuestas.length;
        const apuestasPendientes = partida.apuestas.filter(a => a.estado === 'pendiente').length;
        
        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div>
                    <h4>${partida.fecha} ${partida.hora}</h4>
                    <p>${partida.notas || 'Sin notas'}</p>
                    <p><strong>${numApuestas}</strong> apuesta(s) - <strong>${apuestasPendientes}</strong> pendiente(s)</p>
                    <p>Estado: <span style="color: ${partida.estado === 'activa' ? '#00adb5' : '#28a745'}">
                        ${partida.estado === 'activa' ? '🟢 ACTIVA' : '✅ FINALIZADA'}
                    </span></p>
                </div>
                <div>
                    ${partida.estado === 'activa' ? 
                        `<button onclick="finalizarPartida(${partida.id})" class="btn-success" style="margin-bottom: 5px;">
                            <i class="fas fa-flag-checkered"></i> Finalizar
                        </button>` : 
                        ''
                    }
                    <button onclick="verDetallePartida(${partida.id})" class="btn-primary">
                        <i class="fas fa-eye"></i> Ver
                    </button>
                </div>
            </div>
        `;
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('button')) {
                seleccionarPartida(partida.id);
                document.querySelector('[data-tab="apuesta"]').click();
            }
        });
        
        if (partida.estado === 'activa') {
            listaActivas.appendChild(card);
        } else {
            listaFinalizadas.appendChild(card);
        }
    });
}

function actualizarSelectorPartidas() {
    const selector = document.getElementById('partidaOpciones');
    const partidasActivas = partidas.filter(p => p.estado === 'activa');
    
    if (!selector) return;
    
    selector.innerHTML = '';
    
    if (partidasActivas.length === 0) {
        selector.innerHTML = `
            <div class="opcion-partida" onclick="crearPartidaRapida()">
                <i class="fas fa-plus"></i>
                <span>Crear nueva partida rápida</span>
            </div>
        `;
        return;
    }
    
    partidasActivas.forEach(partida => {
        const opcion = document.createElement('div');
        opcion.className = 'opcion-partida';
        opcion.setAttribute('data-id', partida.id);
        opcion.innerHTML = `
            <i class="fas fa-chess-board"></i>
            <span>${partida.fecha} ${partida.hora} - ${partida.notas || 'Sin notas'}</span>
            <small style="margin-left: auto; color: #00adb5;">${partida.apuestas.length} apuesta(s)</small>
        `;
        
        opcion.addEventListener('click', () => {
            seleccionarPartida(partida.id);
            document.getElementById('partidaOpciones').classList.remove('mostrar');
            document.getElementById('partidaSelector').classList.remove('abierto');
        });
        
        selector.appendChild(opcion);
    });
    
    const nuevaOpcion = document.createElement('div');
    nuevaOpcion.className = 'opcion-partida';
    nuevaOpcion.style.borderTop = '2px dashed rgba(255, 255, 255, 0.1)';
    nuevaOpcion.style.marginTop = '10px';
    nuevaOpcion.innerHTML = `
        <i class="fas fa-plus-circle" style="color: #00adb5;"></i>
        <span style="color: #00adb5;">Crear nueva partida</span>
    `;
    nuevaOpcion.addEventListener('click', crearPartidaRapida);
    selector.appendChild(nuevaOpcion);
}

function seleccionarPartida(id) {
    partidaActualId = id;
    const partida = partidas.find(p => p.id === id);
    
    if (partida) {
        document.getElementById('partidaTexto').textContent = 
            `${partida.fecha} ${partida.hora} - ${partida.notas || 'Partida activa'}`;
        document.getElementById('partidaId').value = id;
        
        mostrarApuestasDePartida(id);
    }
}

function crearPartidaRapida() {
    const fecha = new Date().toISOString().split('T')[0];
    const hora = new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'});
    const id = crearPartida(fecha, hora, 'Partida rápida');
    seleccionarPartida(id);
    
    document.getElementById('partidaOpciones').classList.remove('mostrar');
    document.getElementById('partidaSelector').classList.remove('abierto');
}

function mostrarApuestasDePartida(partidaId) {
    const partida = partidas.find(p => p.id === partidaId);
    let container = document.getElementById('apuestasExistentesContainer');
    
    if (!container) {
        const participantesContainer = document.getElementById('participantesContainer');
        if (!participantesContainer) return;
        
        const nuevoContainer = document.createElement('div');
        nuevoContainer.id = 'apuestasExistentesContainer';
        nuevoContainer.style.marginBottom = '20px';
        participantesContainer.parentNode.insertBefore(nuevoContainer, participantesContainer);
        container = nuevoContainer;
    }
    
    if (!partida || partida.apuestas.length === 0) {
        container.innerHTML = `
            <div class="resultado-item" style="background: rgba(255,255,255,0.03);">
                <p style="text-align: center; color: #888;">
                    <i class="fas fa-info-circle"></i> No hay apuestas registradas en esta partida
                </p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <h4><i class="fas fa-list"></i> Apuestas en esta partida (${partida.apuestas.length})</h4>
    `;
    
    partida.apuestas.forEach((apuesta, index) => {
        const estadoColor = apuesta.estado === 'calculada' ? '#28a745' : '#ffc107';
        const estadoIcon = apuesta.estado === 'calculada' ? 'fa-check-circle' : 'fa-clock';
        
        const apuestaDiv = document.createElement('div');
        apuestaDiv.className = 'resultado-item';
        apuestaDiv.style.borderLeft = `4px solid ${estadoColor}`;
        
        apuestaDiv.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h5>${apuesta.tipoTexto}</h5>
                    <p>${apuesta.handicap ? 'Handicap: ' + apuesta.handicap : 'Sin handicap'}</p>
                    <p>Participantes: ${apuesta.participantes.length} | Total: ${apuesta.totalApostado} monedas</p>
                    <p>Estado: <span style="color: ${estadoColor}">
                        <i class="fas ${estadoIcon}"></i> ${apuesta.estado === 'calculada' ? 'CALCULADA' : 'PENDIENTE'}
                    </span></p>
                </div>
                <div>
                    ${apuesta.estado === 'pendiente' ? 
                        `<button onclick="calcularApuestaIndividual(${partidaId}, ${apuesta.id})" class="btn-primary" style="margin-bottom: 5px;">
                            <i class="fas fa-calculator"></i> Calcular
                        </button>` : 
                        `<button onclick="verResultadoApuesta(${partidaId}, ${apuesta.id})" class="btn-success">
                            <i class="fas fa-eye"></i> Ver
                        </button>`
                    }
                </div>
            </div>
        `;
        
        container.appendChild(apuestaDiv);
    });
}

function finalizarPartida(partidaId) {
    const partidaIndex = partidas.findIndex(p => p.id === partidaId);
    if (partidaIndex === -1) return;
    
    const apuestasPendientes = partidas[partidaIndex].apuestas.filter(a => a.estado === 'pendiente');
    
    if (apuestasPendientes.length > 0) {
        if (!confirm(`Hay ${apuestasPendientes.length} apuesta(s) pendientes. ¿Deseas finalizar la partida de todas formas?`)) {
            return;
        }
    }
    
    partidas[partidaIndex].estado = 'finalizada';
    guardarPartidas();
    actualizarListaPartidas();
    actualizarSelectorPartidas();
    alert('✅ Partida finalizada');
}

function verDetallePartida(partidaId) {
    const partida = partidas.find(p => p.id === partidaId);
    if (!partida) return;
    
    let detallesHTML = `
        <div class="modal-overlay" onclick="cerrarModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <h3><i class="fas fa-info-circle"></i> Detalles de la partida</h3>
                <p><strong>Fecha:</strong> ${partida.fecha}</p>
                <p><strong>Hora:</strong> ${partida.hora}</p>
                <p><strong>Notas:</strong> ${partida.notas || 'Sin notas'}</p>
                <p><strong>Estado:</strong> ${partida.estado}</p>
                <p><strong>Total apuestas:</strong> ${partida.apuestas.length}</p>
                
                <h4>Apuestas:</h4>
    `;
    
    if (partida.apuestas.length === 0) {
        detallesHTML += `<p>No hay apuestas registradas</p>`;
    } else {
        partida.apuestas.forEach(apuesta => {
            detallesHTML += `
                <div class="resultado-item" style="margin-bottom: 10px;">
                    <h5>${apuesta.tipoTexto}</h5>
                    <p>Estado: ${apuesta.estado} | Total: ${apuesta.totalApostado} monedas</p>
                    ${apuesta.estado === 'calculada' ? 
                        `<p>Ganadores: ${apuesta.ganadores.join(', ')}</p>` : 
                        ''
                    }
                </div>
            `;
        });
    }
    
    detallesHTML += `
                <div class="modal-actions">
                    <button onclick="cerrarModal()" class="btn-primary">Cerrar</button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = detallesHTML;
    document.body.appendChild(modalDiv);
}

// ============================================
// SISTEMA DE APUESTAS
// ============================================

document.getElementById('agregarParticipante').addEventListener('click', () => {
    const container = document.getElementById('participantesContainer');
    const id = Date.now();
    
    const participanteHTML = `
        <div class="participante" id="participante-${id}">
            <div class="participante-header">
                <h4>Participante ${container.children.length + 1}</h4>
                <button onclick="eliminarParticipante(${id})" class="eliminar-participante">
                    <i class="fas fa-times"></i> Eliminar
                </button>
            </div>
            <div class="participante-campos">
                <div class="campo-apuesta">
                    <label>Jugador:</label>
                    <select class="select-jugador" id="jugador-${id}" onchange="actualizarParticipante(${id})">
                        <option value="">Seleccionar jugador...</option>
                    </select>
                </div>
                <div class="campo-apuesta">
                    <label>Monto apostado (monedas):</label>
                    <input type="number" min="1" value="1" id="monto-${id}" onchange="actualizarParticipante(${id})">
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', participanteHTML);
    actualizarSelectParticipantes();
});

function eliminarParticipante(id) {
    const elemento = document.getElementById(`participante-${id}`);
    if (elemento) elemento.remove();
    
    const participantes = document.querySelectorAll('.participante');
    participantes.forEach((p, index) => {
        p.querySelector('h4').textContent = `Participante ${index + 1}`;
    });
    
    participantesActuales = participantesActuales.filter(p => p.id !== id);
}

function actualizarParticipante(id) {
    const jugadorSelect = document.getElementById(`jugador-${id}`);
    const montoInput = document.getElementById(`monto-${id}`);
    
    if (!jugadorSelect || !montoInput) return;
    
    const jugador = jugadorSelect.value;
    const monto = parseInt(montoInput.value) || 1;
    
    const index = participantesActuales.findIndex(p => p.id === id);
    
    if (index === -1) {
        participantesActuales.push({ id, jugador, monto });
    } else {
        participantesActuales[index] = { id, jugador, monto };
    }
}

document.getElementById('calcularApuesta').addEventListener('click', () => {
    if (!partidaActualId) {
        alert('Primero selecciona una partida en la pestaña "Partidas"');
        document.querySelector('[data-tab="partidas"]').click();
        return;
    }
    
    if (participantesActuales.length < 2) {
        alert('Debe haber al menos 2 participantes para una apuesta');
        return;
    }
    
    const sinJugador = participantesActuales.filter(p => !p.jugador);
    if (sinJugador.length > 0) {
        alert('Todos los participantes deben tener un jugador seleccionado');
        return;
    }
    
    const totalApostado = participantesActuales.reduce((sum, p) => sum + p.monto, 0);
    const esFinal = document.getElementById('esApuestaFinal').checked;
    
    const nuevaApuesta = {
        id: Date.now(),
        tipo: document.getElementById('tipoApuesta').value,
        tipoTexto: document.getElementById('tipoApuestaTexto').textContent,
        handicap: document.getElementById('handicap').value || '',
        participantes: [...participantesActuales],
        totalApostado: totalApostado,
        estado: 'pendiente',
        ganadores: [],
        resultados: null,
        esFinal: esFinal,
        poteAAgregar: esFinal ? pote : 0
    };
    
    const partidaIndex = partidas.findIndex(p => p.id === partidaActualId);
    if (partidaIndex !== -1) {
        partidas[partidaIndex].apuestas.push(nuevaApuesta);
        guardarPartidas();
        
        alert(`✅ Apuesta "${nuevaApuesta.tipoTexto}" agregada a la partida\n\nAhora puedes agregar otra apuesta diferente a la misma partida.`);
        
        participantesActuales = [];
        document.getElementById('participantesContainer').innerHTML = '';
        document.getElementById('handicap').value = '';
        document.getElementById('esApuestaFinal').checked = false;
        document.getElementById('infoPoteFinal').style.display = 'none';
        
        setTimeout(() => {
            document.getElementById('agregarParticipante').click();
            document.getElementById('agregarParticipante').click();
        }, 500);
        
        mostrarApuestasDePartida(partidaActualId);
        actualizarListaPartidas();
    }
});

// ============================================
// CALCULAR APUESTAS INDIVIDUALES
// ============================================

function calcularApuestaIndividual(partidaId, apuestaId) {
    const partidaIndex = partidas.findIndex(p => p.id === partidaId);
    if (partidaIndex === -1) return;
    
    const apuestaIndex = partidas[partidaIndex].apuestas.findIndex(a => a.id === apuestaId);
    if (apuestaIndex === -1) return;
    
    const apuesta = partidas[partidaIndex].apuestas[apuestaIndex];
    
    const modalHTML = `
        <div class="modal-overlay" id="modalCalculo">
            <div class="modal-content">
                <h3><i class="fas fa-trophy"></i> Calcular: ${apuesta.tipoTexto}</h3>
                <p>${apuesta.handicap ? 'Handicap: ' + apuesta.handicap : ''}</p>
                <p>Total apostado: ${apuesta.totalApostado} monedas</p>
                ${apuesta.esFinal ? '<p style="color: #ffd700;"><i class="fas fa-trophy"></i> ¡APUESTA FINAL CON POTE!</p>' : ''}
                
                <h4>Seleccionar ganadores:</h4>
                <div id="modalGanadoresContainer"></div>
                
                <div class="modal-actions">
                    <button onclick="cerrarModal()" class="btn-danger">Cancelar</button>
                    <button onclick="guardarResultadoApuesta(${partidaId}, ${apuestaId})" class="btn-success">
                        <i class="fas fa-save"></i> Guardar Resultados
                    </button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
    
    const ganadoresContainer = document.getElementById('modalGanadoresContainer');
    apuesta.participantes.forEach(p => {
        ganadoresContainer.innerHTML += `
            <div class="participante" style="margin-bottom: 10px;">
                <label style="display: flex; align-items: center; gap: 10px;">
                    <input type="checkbox" class="modal-checkbox-ganador" value="${p.jugador}" data-monto="${p.monto}">
                    <span>${p.jugador} (apostó ${p.monto} moneda(s))</span>
                </label>
            </div>
        `;
    });
}

function guardarResultadoApuesta(partidaId, apuestaId) {
    const partidaIndex = partidas.findIndex(p => p.id === partidaId);
    if (partidaIndex === -1) return;
    
    const apuestaIndex = partidas[partidaIndex].apuestas.findIndex(a => a.id === apuestaId);
    if (apuestaIndex === -1) return;
    
    const checkboxes = document.querySelectorAll('.modal-checkbox-ganador:checked');
    const ganadores = Array.from(checkboxes).map(cb => cb.value);
    
    if (ganadores.length === 0) {
        alert('Selecciona al menos un ganador');
        return;
    }
    
    const apuesta = partidas[partidaIndex].apuestas[apuestaIndex];
    let totalConPote = apuesta.totalApostado;
    let poteUsado = 0;
    
    if (apuesta.esFinal && pote > 0) {
        poteUsado = pote;
        totalConPote += pote;
        pote = 0;
    }
    
    const premioPorGanador = Math.floor(totalConPote / ganadores.length);
    const excedente = totalConPote - (premioPorGanador * ganadores.length);
    
    partidas[partidaIndex].apuestas[apuestaIndex].estado = 'calculada';
    partidas[partidaIndex].apuestas[apuestaIndex].ganadores = ganadores;
    partidas[partidaIndex].apuestas[apuestaIndex].resultados = {
        premioPorGanador,
        excedente,
        totalConPote,
        poteUsado,
        fechaCalculo: new Date().toLocaleString()
    };
    
    if (excedente > 0 && !apuesta.esFinal) {
        pote += excedente;
        
        historialPote.push({
            fecha: new Date().toLocaleDateString('es-ES'),
            motivo: `Excedente de apuesta (${apuesta.tipoTexto})`,
            monto: excedente,
            ganadores: ganadores
        });
    }
    
    if (poteUsado > 0) {
        historialPote.push({
            fecha: new Date().toLocaleDateString('es-ES'),
            motivo: `POTE USADO EN APUESTA FINAL`,
            monto: -poteUsado,
            ganadores: ganadores
        });
    }
    
    guardarPartidas();
    guardarDatos();
    actualizarPote();
    cerrarModal();
    
    mostrarApuestasDePartida(partidaId);
    actualizarListaPartidas();
    
    alert(`✅ Resultados guardados!\n\nCada ganador recibe: ${premioPorGanador} moneda(s)`);
}

function verResultadoApuesta(partidaId, apuestaId) {
    const partida = partidas.find(p => p.id === partidaId);
    if (!partida) return;
    
    const apuesta = partida.apuestas.find(a => a.id === apuestaId);
    if (!apuesta || !apuesta.resultados) return;
    
    const modalHTML = `
        <div class="modal-overlay" onclick="cerrarModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <h3><i class="fas fa-chart-bar"></i> Resultados: ${apuesta.tipoTexto}</h3>
                <p>${apuesta.handicap ? 'Handicap: ' + apuesta.handicap : ''}</p>
                <p><strong>Total apostado:</strong> ${apuesta.totalApostado} monedas</p>
                ${apuesta.resultados.poteUsado > 0 ? 
                    `<p><strong>Pote agregado:</strong> ${apuesta.resultados.poteUsado} monedas</p>` : 
                    ''
                }
                <p><strong>Total a repartir:</strong> ${apuesta.resultados.totalConPote} monedas</p>
                <p><strong>Ganadores:</strong> ${apuesta.ganadores.join(', ')}</p>
                <p><strong>Premio por ganador:</strong> ${apuesta.resultados.premioPorGanador} moneda(s)</p>
                ${apuesta.resultados.excedente > 0 ? 
                    `<p><strong>Excedente:</strong> ${apuesta.resultados.excedente} moneda(s)</p>` : 
                    ''
                }
                <p><em>Calculado el: ${apuesta.resultados.fechaCalculo}</em></p>
                
                <div class="modal-actions">
                    <button onclick="cerrarModal()" class="btn-primary">Cerrar</button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
}

// ============================================
// SISTEMA DE POTE
// ============================================

function actualizarPote() {
    document.getElementById('poteActual').textContent = pote;
    actualizarInfoPote();
    
    const historialContainer = document.getElementById('historialPote');
    if (!historialContainer) return;
    
    historialContainer.innerHTML = '';
    
    if (historialPote.length === 0) {
        historialContainer.innerHTML = '<li style="text-align: center; color: #888;">No hay historial del pote</li>';
        return;
    }
    
    [...historialPote].reverse().forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${item.motivo}</strong><br>
                    <small>${item.fecha}</small>
                </div>
                <span style="color: ${item.monto > 0 ? '#00adb5' : '#dc3545'}; font-weight: bold;">
                    ${item.monto > 0 ? '+' : ''}${item.monto}
                </span>
            </div>
            ${item.ganadores && item.ganadores.length > 0 ? 
                `<small>Ganadores: ${item.ganadores.join(', ')}</small>` : 
                ''
            }
        `;
        historialContainer.appendChild(li);
    });
}

function actualizarInfoPote() {
    const poteMini = document.getElementById('poteActualMini');
    if (poteMini) {
        poteMini.textContent = pote;
    }
}

document.getElementById('reiniciarPote').addEventListener('click', () => {
    if (pote === 0) {
        alert('El pote ya está en 0');
        return;
    }
    
    if (confirm(`¿Estás seguro de reiniciar el pote? Se perderán las ${pote} monedas acumuladas. Esto debe hacerse solo cuando se reparte en la final.`)) {
        const fecha = new Date().toLocaleDateString('es-ES');
        historialPote.push({
            fecha,
            motivo: 'POTE REINICIADO MANUALMENTE',
            monto: -pote,
            ganadores: []
        });
        
        pote = 0;
        guardarDatos();
        actualizarPote();
        alert('¡Pote reiniciado!');
    }
});

// ============================================
// FUNCIONES MODAL
// ============================================

function cerrarModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.parentNode.removeChild(modal);
    }
}

// ============================================
// EXPORTAR/IMPORTAR DATOS
// ============================================

function exportarDatos() {
    const datos = {
        jugadores,
        invitados,
        pote,
        historialPote,
        partidas,
        fechaExportacion: new Date().toISOString()
    };
    
    const datosStr = JSON.stringify(datos, null, 2);
    const blob = new Blob([datosStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `smash-apuestas-backup-${new Date().toLocaleDateString('es-ES')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importarDatos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const datos = JSON.parse(event.target.result);
                
                jugadores = datos.jugadores || [];
                invitados = datos.invitados || [];
                pote = datos.pote || 0;
                historialPote = datos.historialPote || [];
                partidas = datos.partidas || [];
                
                guardarDatos();
                guardarPartidas();
                actualizarListaJugadores();
                actualizarPote();
                actualizarListaPartidas();
                actualizarSelectorPartidas();
                
                alert('¡Datos importados correctamente!');
            } catch (error) {
                alert('Error al importar datos: ' + error.message);
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar fecha y hora
    const hoy = new Date().toISOString().split('T')[0];
    const fechaInput = document.getElementById('fechaPartida');
    if (fechaInput) fechaInput.value = hoy;
    
    const ahora = new Date();
    const hora = ahora.getHours().toString().padStart(2, '0');
    const minutos = ahora.getMinutes().toString().padStart(2, '0');
    const horaInput = document.getElementById('horaPartida');
    if (horaInput) horaInput.value = `${hora}:${minutos}`;
    
    // Evento para crear partida
    const crearPartidaBtn = document.getElementById('crearPartida');
    if (crearPartidaBtn) {
        crearPartidaBtn.addEventListener('click', () => {
            const fecha = document.getElementById('fechaPartida').value;
            const hora = document.getElementById('horaPartida').value;
            const notas = document.getElementById('notasPartida').value;
            
            if (!fecha) {
                alert('Selecciona una fecha');
                return;
            }
            
            crearPartida(fecha, hora, notas);
            document.getElementById('notasPartida').value = '';
            alert('✅ Partida creada! Ahora puedes agregar apuestas.');
        });
    }
    
    // Cargar datos iniciales
    actualizarListaJugadores();
    actualizarPote();
    actualizarListaPartidas();
    actualizarSelectorPartidas();
    
    // Agregar 2 participantes por defecto
    setTimeout(() => {
        const agregarBtn = document.getElementById('agregarParticipante');
        if (agregarBtn) {
            agregarBtn.click();
            agregarBtn.click();
        }
    }, 500);
});