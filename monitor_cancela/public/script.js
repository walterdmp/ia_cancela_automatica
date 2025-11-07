// 1. Conecta-se ao servidor
const socket = io();

// 2. Pega os elementos do HTML
const distanciaEl = document.getElementById('distancia');
const statusEl = document.getElementById('status');
const statusIconEl = document.getElementById('status-icon');
const cardStatusEl = document.getElementById('card-status');

// 3. Ouve o evento 'arduino-data'
socket.on('arduino-data', (data) => {
    
    // Atualiza a distância
    distanciaEl.innerText = data.distancia;

    // Atualiza o Status (Texto, Ícone e Card)
    if (data.status_cancela === 'Aberta') {
        statusEl.innerText = 'Aberta';
        statusEl.className = 'valor status-aberta';
        statusIconEl.className = 'icon fas fa-check-circle status-aberta';
        cardStatusEl.className = 'data-card aberta';

    } else { // 'Fechada'
        statusEl.innerText = 'Fechada';
        statusEl.className = 'valor status-fechada';
        statusIconEl.className = 'icon fas fa-times-circle status-fechada';
        cardStatusEl.className = 'data-card fechada';
    }
});

// Mensagens de status da conexão
socket.on('connect', () => {
    console.log('Conectado ao servidor via WebSocket.');
});

socket.on('disconnect', () => {
    console.warn('Desconectado do servidor.');
    statusEl.innerText = "Offline";
    statusIconEl.className = 'icon fas fa-exclamation-triangle';
    cardStatusEl.className = 'data-card'; // Remove classes de status
});