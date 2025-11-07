const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const { SerialPort, ReadlineParser } = require('serialport');

// --- Configurações ---
const PORTA_WEB = 3000;
// 
// !!! IMPORTANTE: MUDE "COM3" PARA A PORTA DO SEU ARDUINO !!!
// (Ex: "COM3" no Windows, "/dev/ttyUSB0" no Linux)
//
const PORTA_SERIAL = "COM5"; 
const BAUD_RATE = 9600;
// --------------------

// 1. Configuração do Servidor Web
const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

// Informa ao Express para servir os arquivos da pasta "public"
app.use(express.static('public'));

// 2. Configuração da Porta Serial
try {
  const port = new SerialPort({
    path: PORTA_SERIAL,
    baudRate: BAUD_RATE,
  });

  // Cria um "parser" que lê linha por linha
  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  console.log(`Tentando conectar ao Arduino em ${PORTA_SERIAL}...`);

  // 3. Lógica de Conexão

  // Quando a porta serial enviar dados
  parser.on('data', (line) => {
    try {
      const data = JSON.parse(line);
      console.log('Dados do Arduino:', data);
      
      // ENVIA os dados para TODOS os clientes web conectados
      io.emit('arduino-data', data);
      
    } catch (e) {
      console.warn(`Dado mal formatado do Arduino, ignorando: ${line}`);
    }
  });

  port.on('open', () => console.log('Conexão Serial aberta.'));
  port.on('error', (err) => console.error('Erro Serial:', err.message));

  // Quando um cliente web (navegador) se conectar
  io.on('connection', (socket) => {
    console.log(`Cliente web conectado: ${socket.id}`);
  });

  // Inicia o servidor web
  httpServer.listen(PORTA_WEB, () => {
    console.log(`Servidor rodando! Acesse http://localhost:${PORTA_WEB} no seu navegador.`);
    console.log(`(Ou http://<IP_DO_SEU_COMPUTADOR>:${PORTA_WEB} no celular)`);
  });

} catch (err) {
  console.error(`Falha ao iniciar. Verifique se a porta ${PORTA_SERIAL} está correta e disponível.`);
  console.error(err);
}