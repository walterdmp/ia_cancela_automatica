#include <Servo.h>

Servo myservo;

// --- Pinos ---
const int pinoTrig = 3;
const int pinoEcho = 4;
const int pinoLedVerde = 5;
const int pinoLedVermelho = 6;
const int pinoServo = 9;

// --- Constantes ---
const int ANGULO_ABERTO = 180;
const int ANGULO_FECHADO = 90;
const int DISTANCIA_LIMITE = 15;
const long TEMPO_ABERTA_MS = 4000;
const int NUMERO_LEITURAS = 5;
const long TIMEOUT_PULSEIN_US = 50000;

// --- Variáveis ---
bool cancelaAberta = false;
unsigned long tempoUltimaDeteccao = 0;

// --- Setup ---
void setup() {
  myservo.attach(pinoServo);
  pinMode(pinoLedVerde, OUTPUT);
  pinMode(pinoLedVermelho, OUTPUT);
  pinMode(pinoTrig, OUTPUT);
  pinMode(pinoEcho, INPUT);
  Serial.begin(9600);
  delay(1000); // tempo para estabilizar o monitor serial

  myservo.write(ANGULO_FECHADO);
  digitalWrite(pinoLedVermelho, HIGH);
  digitalWrite(pinoLedVerde, LOW);
  Serial.println("Sistema iniciado. Cancela fechada.");
}

// --- Loop principal ---
void loop() {
  int distancia = lerDistanciaEstavel(NUMERO_LEITURAS);
  
  if (distancia > 0 && distancia <= DISTANCIA_LIMITE) {
    if (!cancelaAberta) abrirCancela();
    tempoUltimaDeteccao = millis();
  } else if (cancelaAberta && (millis() - tempoUltimaDeteccao >= TEMPO_ABERTA_MS)) {
    fecharCancela();
  }

  // ENVIANDO DADOS COMO JSON
  Serial.print("{\"distancia\": ");
  Serial.print(distancia);
  Serial.print(", \"status_cancela\": \"");
  Serial.print(cancelaAberta ? "Aberta" : "Fechada");
  Serial.println("\"}");

  delay(200); // Enviando dados a cada 200ms
}

// --- Funções auxiliares ---
void dispararPulso() {
  digitalWrite(pinoTrig, LOW);
  delayMicroseconds(2);
  digitalWrite(pinoTrig, HIGH);
  delayMicroseconds(10);
  digitalWrite(pinoTrig, LOW);
}

int calcularDistancia() {
  dispararPulso();
  long duracao = pulseIn(pinoEcho, HIGH, TIMEOUT_PULSEIN_US);
  if (duracao == 0) return 0;
  return duracao * 0.01715; // (velocidade do som / 2)
}

int lerDistanciaEstavel(int n) {
  long soma = 0;
  int validas = 0;
  for (int i = 0; i < n; i++) {
    int d = calcularDistancia();
    if (d > 0 && d < 100) { // Filtra leituras muito distantes/ruidosas
      soma += d;
      validas++;
    }
    delay(10);
  }
  return validas ? soma / validas : 0;
}

void abrirCancela() {
  Serial.println("Abrindo cancela...");
  myservo.write(ANGULO_ABERTO);
  digitalWrite(pinoLedVermelho, LOW);
  digitalWrite(pinoLedVerde, HIGH);
  cancelaAberta = true;
}

void fecharCancela() {
  Serial.println("Fechando cancela...");
  myservo.write(ANGULO_FECHADO);
  digitalWrite(pinoLedVermelho, HIGH);
  digitalWrite(pinoLedVerde, LOW);
  cancelaAberta = false;
}