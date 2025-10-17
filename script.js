// VARIÁVEIS DO JOGO (Transcritas do seu código)
let vida = 100;
let vidainimigo = 100;
let pocaousos = 2;
let maxVida = 100; // Para a cura

// Elementos do DOM
const playerHpBar = document.getElementById('player-hp');
const enemyHpBar = document.getElementById('enemy-hp');
const playerHpDisplay = document.getElementById('player-health-display');
const enemyHpDisplay = document.getElementById('enemy-health-display');
const potionCountDisplay = document.getElementById('potion-count');
const messageLog = document.getElementById('message-log');
const actionButtons = document.querySelectorAll('.actions button');

// Novo Estado: Escudo
let playerShieldActive = false;

// Função de Atualização da Interface
function updateUI() {
    playerHpBar.value = vida;
    enemyHpBar.value = vidainimigo;
    playerHpDisplay.textContent = vida;
    enemyHpDisplay.textContent = vidainimigo;
    potionCountDisplay.textContent = pocaousos;

    // Atualiza a cor da barra de vida
    playerHpBar.style.setProperty('--progress-color', vida < 30 ? '#dc3545' : '#007bff');
    enemyHpBar.style.setProperty('--progress-color', vidainimigo < 30 ? '#dc3545' : '#28a745');

    // Desabilita a poção se não houver mais usos
    document.getElementById('spell-5').disabled = pocaousos <= 0;
    document.getElementById('spell-5').textContent = `Poção de Cura (+35 HP, Restam ${pocaousos})`;
}

// Função para Simular o 'u.sorteia(min, max)'
function sorteia(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Função Principal do Jogador
function playerAction(opcao) {
    // Desabilita botões para prevenir múltiplos cliques
    actionButtons.forEach(btn => btn.disabled = true);

    let dano = 0;
    let acerto = 0;
    let mensagem = "";

    // Lógica da Poção
    if (opcao === 5) { // Poção de Cura (Seu antigo 'Opção 4')
        if (pocaousos > 0) {
            pocaousos--;
            let cura = 35;
            vida = Math.min(vida + cura, maxVida); // Garante que não exceda o HP máximo
            mensagem = `Você usou a Poção de Cura! Recuperou ${cura} de vida. Restam ${pocaousos} poções.`;
            acerto = 100; // Poção sempre "acerta"
            dano = 0; // Poção não causa dano
        } else {
            mensagem = "Limite de poções atingido...";
            acerto = 0;
            dano = 0;
        }
    } else if (opcao === 4) { // NOVO Feitiço: Escudo Místico
        playerShieldActive = true;
        mensagem = "Você lançou Escudo Místico. Sua defesa está ativa para o próximo turno!";
        acerto = 100;
        dano = 0;
    } else { // Feitiços de Ataque
        switch (opcao) {
            case 1: // Bola de Fogo
                mensagem = "Você lançou Bola de Fogo .......";
                dano = 30;
                acerto = 60;
                break;
            case 2: // Raio Congelante
                mensagem = "Você lançou Raio Congelante .......";
                dano = 20;
                acerto = 80;
                break;
            case 3: // Chuva de Meteoros
                mensagem = "Você lançou Chuva de Meteoros .......";
                dano = 50;
                acerto = 30;
                break;
            default:
                mensagem = "Feitiço inválido. Oportunidade perdida!";
                dano = 0;
                acerto = 0;
                break;
        }
    }

    messageLog.innerHTML = `<p class="player-turn">» ${mensagem}</p>`;

    // Sorteia o acerto do jogador (incluindo a poção/escudo)
    let chanceJogador = sorteia(1, 100);
    if (chanceJogador <= acerto && dano > 0) {
        vidainimigo = vidainimigo - dano;
        messageLog.innerHTML += `<p class="player-hit">» Você acertou e causou ${dano} de dano!</p>`;
    } else if (dano > 0) {
        messageLog.innerHTML += `<p class="player-miss">» Você errou o feitiço! :(</p>`;
    }

    updateUI();

    // Verifica vitória/derrota antes do turno do inimigo
    if (vidainimigo <= 0) {
        endGame("Você Venceu a Batalha!");
        return;
    }

    // Chama o turno do inimigo após um breve atraso
    setTimeout(enemyAction, 1500);
}


// Função de Ação do Inimigo
function enemyAction() {
    let danoInimigo = 0;
    let acertoInimigo = 0;
    let mensagemInimigo = "";

    // O inimigo pode escolher entre 4 opções (3 ataques + 1 novo)
    let opcaoinimigo = sorteia(1, 4);

    switch (opcaoinimigo) {
        case 1: // Bola de Fogo
            mensagemInimigo = "Inimigo lançou Bola de Fogo .......";
            danoInimigo = 30;
            acertoInimigo = 60;
            break;
        case 2: // Raio Congelante
            mensagemInimigo = "Inimigo lançou Raio Congelante .......";
            danoInimigo = 20;
            acertoInimigo = 80;
            break;
        case 3: // Chuva de Meteoros
            mensagemInimigo = "Inimigo lançou Chuva de Meteoros .......";
            danoInimigo = 50;
            acertoInimigo = 30;
            break;
        case 4: // NOVO Feitiço: Drenagem de Mana
            mensagemInimigo = "Inimigo lançou Drenagem de Mana (Cura) .......";
            danoInimigo = 25;
            acertoInimigo = 75;
            break;
    }

    messageLog.innerHTML += `<p class="enemy-turn">» ${mensagemInimigo}</p>`;

    // Sorteia o acerto do inimigo
    let chanceInimigo = sorteia(1, 100);

    if (chanceInimigo <= acertoInimigo) {

        // Verifica se o escudo está ativo
        if (playerShieldActive) {
            messageLog.innerHTML += `<p class="player-shield">» O ataque do inimigo foi ANULADO pelo seu Escudo Místico!</p>`;
            playerShieldActive = false; // O escudo se quebra após o uso
        } else {

            vida = vida - danoInimigo;
            messageLog.innerHTML += `<p class="enemy-hit">» Inimigo acertou e causou ${danoInimigo} de dano!</p>`;

            // Efeito de cura do NOVO feitiço (Drenagem de Mana)
            if (opcaoinimigo === 4) {
                let curaInimigo = Math.ceil(danoInimigo / 2);
                vidainimigo = Math.min(vidainimigo + curaInimigo, maxVida);
                messageLog.innerHTML += `<p class="enemy-heal">» O inimigo se curou em ${curaInimigo} de vida!</p>`;
            }
        }
    } else {
        messageLog.innerHTML += `<p class="enemy-miss">» O inimigo errou o feitiço!</p>`;
    }

    playerShieldActive = false; // O escudo sempre desativa após o turno do inimigo
    updateUI();

    // Verifica vitória/derrota após o turno do inimigo
    if (vida <= 0) {
        endGame("Você Perdeu. Tente Novamente!");
        return;
    }

    // Reabilita os botões para o próximo turno do jogador
    actionButtons.forEach(btn => btn.disabled = false);
}

// Função de Fim de Jogo
function endGame(mensagem) {
    messageLog.innerHTML = `<p class="game-over">--- ${mensagem} ---</p>`;
    actionButtons.forEach(btn => btn.disabled = true);
}

// Inicializa a UI ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
});
