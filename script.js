/*
    quizData: array de objetos que descrevem cada pergunta do quiz.
    Cada objeto tem:
        - question: string com a pergunta
        - choices: array de opções (A, B, C...)
        - correct: índice da opção correta (0-based)
*/
const quizData = [
    { question: "O que é a palavra-chave var e para que ela é usada em JavaScript?", choices: ["Para criar funções."," Para declarar variáveis que armazenam dados."," Para mostrar mensagens no console.","Para comparar valores."], correct: 1 },
    { question: " Como uma string deve ser declarada corretamente em JavaScript?", choices: ["Entre parênteses ().","Entre colchetes [].","Entre aspas simples, duplas ou crases.","Entre chaves {}."], correct: 2 },
    { question: "Qual é a função do comando console.log()?", choices: ["Escrever texto na tela do HTML.","Mostrar dados no console para depuração (testar o código)."," Criar uma nova variável.","Parar a execução do código."], correct: 1 },
    { question: "O que o comando if faz dentro de um programa JavaScript?", choices: ["Repete um código várias vezes.","Compara dois números.","Toma decisões com base em uma condição verdadeira ou falsa.","Cria funções automáticas."], correct: 2 },
    { question: "Qual é a função dos operadores lógicos (&&, ||, !)?", choices: ["Fazer cálculos matemáticos. ","Juntar ou comparar condições para tomar decisões no código. ","Mostrar mensagens no console.","Criar novas variáveis."], correct: 1 },
    { question: "Qual é a diferença entre == e ===?", choices: ["Nenhuma, os dois são idênticos.","== compara apenas valores e === compara valor e tipo de dado."," === é usado apenas para textos.","== é usado apenas para números."], correct: 1 },
    { question: "O que é uma Arrow Function (=>)?", choices: ["Uma forma antiga de criar funções.","Uma maneira moderna e mais curta de criar funções.","Uma função usada apenas com números.","Uma função que sempre retorna falso."], correct: 1 },
    { question: " O que é um objeto em JavaScript?", choices: ["Um tipo de dado que guarda apenas números.","Um tipo de dado que guarda apenas textos.","Uma estrutura que não pode ser alterada.","Um tipo de dado que guarda informações e ações dentro de chaves {}."], correct: 3 },
    { question: " O que o objeto document representa?", choices: [" A página web (HTML) que pode ser manipulada com JavaScript.","Um arquivo do computador.","O código do JavaScript em si.","O console do navegador."], correct: 0 },
    { question: "O que a palavra-chave this representa dentro de um objeto?", choices: ["Representa o próprio objeto.","Representa o objeto global (window).","Representa o último comando executado"," Representa uma variável externa."], correct: 0 },
];

// Estado do quiz
let currentQuestion = 0;
let score = 0;
let selectedAnswer = undefined;
let perQuestionResults = [];

const TIMER_SECONDS = 60;
let timer = TIMER_SECONDS;
let timerInterval = null;

const questionElement = document.getElementById("question");
const choicesElement = document.getElementById("choices");
const submitButton = document.getElementById("submit");
const quizElement = document.getElementById("quiz");
const resultsElement = document.getElementById("results");
const scoreElement = document.getElementById("score");
const restartButton = document.getElementById("restart");

function loadQuestion() {
    const currentQuizData = quizData[currentQuestion];
    questionElement.innerHTML = currentQuizData.question;

    const qNumber = document.getElementById('q-number');
    const scoreDisplay = document.getElementById('score-display');
    const progressFill = document.getElementById('progress-fill');
    if (qNumber) qNumber.textContent = `Questão ${currentQuestion + 1} / ${quizData.length}`;
    if (scoreDisplay) scoreDisplay.textContent = `Pontuação: ${score}`;
    if (progressFill) progressFill.style.width = `${Math.round((currentQuestion / quizData.length) * 100)}%`;

    const feedbackEl = document.getElementById('feedback');
    if (feedbackEl) { feedbackEl.classList.add('hide'); feedbackEl.textContent = ''; }

    choicesElement.innerHTML = "";
    currentQuizData.choices.forEach((choice, index) => {
        const choiceContainer = document.createElement("div");
        choiceContainer.classList.add("choice-container");
        const prefix = document.createElement("div");
        prefix.className = "choice-prefix";
        prefix.textContent = String.fromCharCode(65 + index);
        const textDiv = document.createElement("div");
        textDiv.className = "choice-text";
        textDiv.textContent = choice;
        choiceContainer.appendChild(prefix);
        choiceContainer.appendChild(textDiv);
        choiceContainer.addEventListener("click", () => selectChoice(index));
        choicesElement.appendChild(choiceContainer);
    });

    selectedAnswer = undefined;
    stopTimer();
    timer = TIMER_SECONDS;
    updateTimerDisplay();
    updateTimerBar();
    startTimer();
}

function selectChoice(index) {
    const choices = document.querySelectorAll(".choice-container");
    if (!choices[index]) return;
    choices.forEach(choice => choice.classList.remove("selected"));
    choices[index].classList.add("selected");
    selectedAnswer = index;
}

function showResults() {
    quizElement.classList.add("hide");
    resultsElement.classList.remove("hide");
    scoreElement.innerText = `${score} de ${quizData.length}`;

    const statsEl = document.getElementById('stats');
    if (statsEl) {
        const total = perQuestionResults.length;
        const corrects = perQuestionResults.filter(r => r.correct).length;
        const wrongs = total - corrects;
        const avgTimeLeft = total ? Math.round(perQuestionResults.reduce((s, r) => s + (r.timeLeft ?? 0), 0) / total) : 0;

        statsEl.innerHTML = '';
        const cards = [
            { title: 'Acertos', value: `${corrects}` },
            { title: 'Erros', value: `${wrongs}` },
            { title: 'Tempo médio sobrando (s)', value: `${avgTimeLeft}` }
        ];
        cards.forEach(c => {
            const div = document.createElement('div');
            div.className = 'stat-card';
            div.innerHTML = `<h3>${c.title}</h3><p>${c.value}</p>`;
            statsEl.appendChild(div);
        });
    }

    const details = document.getElementById('details');
    if (details) {
        details.innerHTML = '';
        perQuestionResults.forEach((r, i) => {
            const div = document.createElement('div');
            div.className = 'result-item';
            const qTitle = document.createElement('div');
            qTitle.className = 'q-title';
            qTitle.textContent = `${i+1}. ${r.question}`;
            const your = document.createElement('div');
            your.innerHTML = `Sua resposta: <span class="${r.correct? 'right-answer':'wrong-answer'}">${r.chosenText ?? '—'}</span>`;
            const correct = document.createElement('div');
            correct.innerHTML = `Resposta certa: <span class="right-answer">${r.correctText}</span>`;
            const time = document.createElement('div');
            time.innerHTML = `Tempo restante: <strong>${r.timeLeft ?? 0}s</strong>`;
            div.appendChild(qTitle);
            div.appendChild(your);
            div.appendChild(correct);
            div.appendChild(time);
            details.appendChild(div);
        });
    }
}

submitButton.addEventListener("click", () => {
    if (selectedAnswer !== undefined) {
        stopTimer();
        const correctIndex = quizData[currentQuestion].correct;
        const choices = document.querySelectorAll('.choice-container');
        let isCorrect = selectedAnswer === correctIndex;
        if (isCorrect) score++;

        choices.forEach((c, idx) => {
            c.classList.remove('selected');
            if (idx === correctIndex) c.classList.add('correct');
            if (idx === selectedAnswer && !isCorrect) c.classList.add('incorrect');
        });

        perQuestionResults.push({
            question: quizData[currentQuestion].question,
            chosenIndex: selectedAnswer,
            chosenText: quizData[currentQuestion].choices[selectedAnswer],
            correctIndex: correctIndex,
            correctText: quizData[currentQuestion].choices[correctIndex],
            correct: isCorrect,
            timeLeft: timer
        });

        const feedbackEl = document.getElementById('feedback');
        if (feedbackEl) feedbackEl.textContent = isCorrect ? 'Correto! ✅' : `Errado. A resposta certa é: ${quizData[currentQuestion].choices[correctIndex]}`;
        if (feedbackEl) feedbackEl.classList.remove('hide');

        choicesElement.classList.add('choices-disabled');
        setTimeout(() => {
            choicesElement.classList.remove('choices-disabled');
            document.querySelectorAll('.choice-container').forEach(c => c.classList.remove('correct','incorrect'));
            selectedAnswer = undefined;
            currentQuestion++;
            if (currentQuestion < quizData.length) loadQuestion();
            else showResults();
        }, 1000);
    } else alert("Por favor, selecione uma resposta!");
});

function updateTimerDisplay() {
    const timerEl = document.getElementById('timer');
    if (!timerEl) return;
    const min = String(Math.floor(timer / 60)).padStart(2,'0');
    const sec = String(timer % 60).padStart(2,'0');
    timerEl.textContent = `${min}:${sec}`;
}

function updateTimerBar() {
    const fill = document.getElementById('timer-bar-fill');
    if (!fill) return;
    const pct = Math.max(0, Math.min(100, Math.round((timer / TIMER_SECONDS) * 100)));
    fill.style.width = `${pct}%`;
}

function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
        timer--;
        updateTimerDisplay();
        updateTimerBar();
        if (timer <= 0) { stopTimer(); handleTimeUp(); }
    }, 1000);
}

function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval=null; } }

function handleTimeUp() {
    const correctIndex = quizData[currentQuestion].correct;
    document.querySelectorAll('.choice-container').forEach((c, idx)=>{ if(idx===correctIndex)c.classList.add('correct'); });
    perQuestionResults.push({ question: quizData[currentQuestion].question, chosenIndex: undefined, chosenText: undefined, correctIndex: correctIndex, correctText: quizData[currentQuestion].choices[correctIndex], correct: false, timeLeft: 0 });
    const feedbackEl = document.getElementById('feedback'); if(feedbackEl){ feedbackEl.textContent = `Tempo esgotado. A resposta certa é: ${quizData[currentQuestion].choices[correctIndex]}`; feedbackEl.classList.remove('hide'); }
    choicesElement.classList.add('choices-disabled');
    setTimeout(() => { choicesElement.classList.remove('choices-disabled'); document.querySelectorAll('.choice-container').forEach(c => c.classList.remove('correct','incorrect')); selectedAnswer=undefined; currentQuestion++; if(currentQuestion<quizData.length) loadQuestion(); else showResults(); }, 1500);
}

restartButton.addEventListener("click", () => {
    currentQuestion=0; score=0; perQuestionResults=[];
    quizElement.classList.remove("hide"); resultsElement.classList.add("hide");
    document.getElementById('progress-fill').style.width='0%';
    document.getElementById('timer-bar-fill').style.width='100%';
    loadQuestion();
});

loadQuestion();
