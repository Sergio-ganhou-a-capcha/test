const tabuleiro = document.getElementById("tabuleiro");
const pecasContainer = document.getElementById("pecas");

let nickname = "";
let pontuacao = 0;
let celulas = [];
let pecasAtuais = [];

const cores = ["#3498db", "#e67e22", "#2ecc71", "#9b59b6", "#e74c3c", "#1abc9c", "#f1c40f"];

function iniciarJogo() {
  nickname = document.getElementById("nickname").value.trim();
  if (!nickname) {
    alert("Digite seu nickname!");
    return;
  }

  document.getElementById("menu").classList.add("oculto");
  document.getElementById("fimDeJogo").classList.add("oculto");
  document.getElementById("jogo").classList.remove("oculto");

  pontuacao = 0;
  document.getElementById("pontuacao").textContent = "Pontuação: 0";

  criarTabuleiro();
  gerarPecas();
}

function criarTabuleiro() {
  tabuleiro.innerHTML = "";
  celulas = [];
  for (let i = 0; i < 10 * 10; i++) {
    const cell = document.createElement("div");
    cell.classList.add("celula");
    cell.dataset.index = i;
    celulas.push(cell);
    tabuleiro.appendChild(cell);
  }
}

const formas = [
  [[1, 1, 1, 1]],
  [[1], [1], [1], [1]],
  [[1, 1], [1, 1]],
  [[1, 0], [1, 1]],
  [[0, 1], [1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1]]
];

function gerarPecas() {
  pecasAtuais = [];
  pecasContainer.innerHTML = "";

  for (let i = 0; i < 3; i++) {
    const forma = formas[Math.floor(Math.random() * formas.length)];
    const id = Date.now().toString() + Math.random();
    const cor = cores[Math.floor(Math.random() * cores.length)];
    const peca = criarPeca(forma, id, cor);
    pecasAtuais.push({ forma, id, element: peca, cor });
    pecasContainer.appendChild(peca);
  }
}

function criarPeca(forma, id, cor) {
  const peca = document.createElement("div");
  peca.classList.add("peca");
  peca.dataset.id = id;
  peca.style.display = "grid";
  peca.style.gridTemplateColumns = `repeat(${forma[0].length}, 30px)`;
  peca.style.gridAutoRows = "30px";
  peca.style.cursor = "grab";

  forma.forEach(linha => {
    linha.forEach(cel => {
      const quad = document.createElement("div");
      if (cel === 1) {
        quad.classList.add("quadrado");
        quad.style.backgroundColor = cor;
        quad.style.borderColor = shadeColor(cor, -20);
      }
      peca.appendChild(quad);
    });
  });

  let offsetX, offsetY;

  peca.addEventListener("mousedown", e => {
    e.preventDefault();

    const rect = peca.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    document.body.appendChild(peca);
    peca.style.position = "absolute";
    peca.style.zIndex = 1000;
    moverPeca(e.pageX, e.pageY);

    const { forma: formaPeca, cor: corPeca } = pecasAtuais.find(p => p.id === id);

    function onMouseMove(event) {
      moverPeca(event.pageX, event.pageY);

      const rectTab = tabuleiro.getBoundingClientRect();
      const x = event.clientX - rectTab.left;
      const y = event.clientY - rectTab.top;
      const col = Math.floor((x / tabuleiro.clientWidth) * 10);
      const row = Math.floor((y / tabuleiro.clientHeight) * 10);

      if (tentarColocarPecaTeste(formaPeca, row, col)) {
        mostrarSombra(formaPeca, row, col);
      } else {
        limparSombra();
      }
    }

    function onMouseUp(event) {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      limparSombra();

      const rectTab = tabuleiro.getBoundingClientRect();
      const x = event.clientX - rectTab.left;
      const y = event.clientY - rectTab.top;
      const col = Math.floor((x / tabuleiro.clientWidth) * 10);
      const row = Math.floor((y / tabuleiro.clientHeight) * 10);

      if (tentarColocarPeca(formaPeca, row, col, corPeca)) {
        peca.remove();
        removerPecaUsada(id);
        verificarLinhasEColunas();
        if (pecasAtuais.length === 0) gerarPecas();
        if (!haMovimentosPossiveis()) terminarJogo();
      } else {
        pecasContainer.appendChild(peca);
        peca.style.position = "";
        peca.style.left = "";
        peca.style.top = "";
        peca.style.zIndex = "";
      }
    }

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  });

  function moverPeca(pageX, pageY) {
    peca.style.left = pageX - offsetX + "px";
    peca.style.top = pageY - offsetY + "px";
  }

  return peca;
}

let sombraAtual = [];

function mostrarSombra(forma, row, col) {
  limparSombra();
  const altura = forma.length;
  const largura = forma[0].length;

  if (row + altura > 10 || col + largura > 10) return;

  for (let r = 0; r < altura; r++) {
    for (let c = 0; c < largura; c++) {
      if (forma[r][c] === 1) {
        const idx = (row + r) * 10 + (col + c);
        if (celulas[idx] && !celulas[idx].classList.contains("preenchido")) {
          celulas[idx].classList.add("sombra");
          sombraAtual.push(idx);
        }
      }
    }
  }
}

function limparSombra() {
  sombraAtual.forEach(i => celulas[i].classList.remove("sombra"));
  sombraAtual = [];
}

function tentarColocarPeca(forma, row, col, cor) {
  const altura = forma.length;
  const largura = forma[0].length;
  if (row + altura > 10 || col + largura > 10) return false;

  for (let r = 0; r < altura; r++) {
    for (let c = 0; c < largura; c++) {
      if (forma[r][c] === 1) {
        const idx = (row + r) * 10 + (col + c);
        if (celulas[idx].classList.contains("preenchido")) return false;
      }
    }
  }

  for (let r = 0; r < altura; r++) {
    for (let c = 0; c < largura; c++) {
      if (forma[r][c] === 1) {
        const idx = (row + r) * 10 + (col + c);
        celulas[idx].classList.add("preenchido");
        celulas[idx].style.backgroundColor = cor;
        celulas[idx].style.borderColor = shadeColor(cor, -20);
      }
    }
  }
  return true;
}

function removerPecaUsada(id) {
  pecasAtuais = pecasAtuais.filter(p => p.id !== id);
  pecasContainer.innerHTML = "";
  pecasAtuais.forEach(p => pecasContainer.appendChild(p.element));
}

function verificarLinhasEColunas() {
  let linhasRemover = [];
  let colunasRemover = [];

  for (let i = 0; i < 10; i++) {
    let linhaCompleta = true;
    let colunaCompleta = true;

    for (let j = 0; j < 10; j++) {
      if (!celulas[i * 10 + j].classList.contains("preenchido")) linhaCompleta = false;
      if (!celulas[j * 10 + i].classList.contains("preenchido")) colunaCompleta = false;
    }

    if (linhaCompleta) linhasRemover.push(i);
    if (colunaCompleta) colunasRemover.push(i);
  }

  linhasRemover.forEach(l => {
    for (let j = 0; j < 10; j++) {
      const idx = l * 10 + j;
      celulas[idx].classList.remove("preenchido");
      celulas[idx].style.backgroundColor = "#222";
      celulas[idx].style.borderColor = "#333";
    }
    pontuacao += 100;
  });

  colunasRemover.forEach(c => {
    for (let i = 0; i < 10; i++) {
      const idx = i * 10 + c;
      celulas[idx].classList.remove("preenchido");
      celulas[idx].style.backgroundColor = "#222";
      celulas[idx].style.borderColor = "#333";
    }
    pontuacao += 100;
  });

  document.getElementById("pontuacao").textContent = "Pontuação: " + pontuacao;
}

function haMovimentosPossiveis() {
  return pecasAtuais.some(({ forma }) => {
    for (let r = 0; r <= 10 - forma.length; r++) {
      for (let c = 0; c <= 10 - forma[0].length; c++) {
        if (tentarColocarPecaTeste(forma, r, c)) return true;
      }
    }
    return false;
  });
}

function tentarColocarPecaTeste(forma, row, col) {
  const altura = forma.length;
  const largura = forma[0].length;

  if (row + altura > 10 || col + largura > 10) return false;

  for (let r = 0; r < altura; r++) {
    for (let c = 0; c < largura; c++) {
      if (forma[r][c] === 1) {
        const idx = (row + r) * 10 + (col + c);
        if (celulas[idx].classList.contains("preenchido")) return false;
      }
    }
  }

  return true;
}

function terminarJogo() {
  salvarScore(nickname, pontuacao);
  document.getElementById("jogo").classList.add("oculto");
  document.getElementById("fimDeJogo").classList.remove("oculto");
  document.getElementById("pontuacaoFinal").textContent = `${nickname}, sua pontuação foi: ${pontuacao}`;
}

function voltarMenu() {
  document.getElementById("menu").classList.remove("oculto");
  document.getElementById("fimDeJogo").classList.add("oculto");
  document.getElementById("scoreboard").classList.add("oculto");
  document.getElementById("jogo").classList.add("oculto");
}

function salvarScore(nick, score) {
  const novoScore = {
    datascore: new Date().toISOString(),
    nickname: nick,
    score: score,
    game: "Blockbuster"
  };

  fetch("http://localhost:3000/api/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novoScore)
  })
    .then(res => res.json())
    .then(data => console.log("Score guardado:", data))
    .catch(err => console.error("Erro ao guardar score:", err));
}

function verScoreboard() {
  const container = document.getElementById("scoreboard");
  container.innerHTML = "<h3>TOP 10 Jogadores</h3>";

  fetch("http://localhost:3000/api/scores")
    .then(res => res.json())
    .then(scores => {
      if (!scores.length) {
        container.innerHTML += "<p>Nenhum score ainda.</p>";
        return;
      }
      scores.sort((a, b) => b.score - a.score);
      const list = document.createElement("ol");
      scores.slice(0, 10).forEach(s => {
        const li = document.createElement("li");
        li.textContent = `${s.nickname} - ${s.score}`;
        list.appendChild(li);
      });
      container.appendChild(list);
    })
    .catch(err => {
      container.innerHTML += "<p>Erro ao carregar scoreboard.</p>";
    });

  container.classList.remove("oculto");
}

function shadeColor(color, percent) {
  let R = parseInt(color.substring(1, 3), 16);
  let G = parseInt(color.substring(3, 5), 16);
  let B = parseInt(color.substring(5, 7), 16);

  R = parseInt((R * (100 + percent)) / 100);
  G = parseInt((G * (100 + percent)) / 100);
  B = parseInt((B * (100 + percent)) / 100);

  R = R < 255 ? R : 255;
  G = G < 255 ? G : 255;
  B = B < 255 ? B : 255;

  const RR = R.toString(16).padStart(2, "0");
  const GG = G.toString(16).padStart(2, "0");
  const BB = B.toString(16).padStart(2, "0");

  return `#${RR}${GG}${BB}`;
}
