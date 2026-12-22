
const display = document.getElementById("display");
const previousDisplay = document.getElementById("previousDisplay");
const historyList = document.getElementById("historyList");
const themeToggle = document.getElementById("themeToggle");
const clearHistoryBtn = document.getElementById("clearHistory");

let expression = "";
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];

// ===== UPDATE DISPLAY =====

function updateDisplay() {
    display.value = expression || "";
}

// ===== ADD VALUE =====

function appendValue(value) {
    if (expression === "Error") {
        expression = "";
    }

    const last = expression.slice(-1);

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/%()]/).pop();

        if (currentNumber.includes(".")) return;

        if (currentNumber === "") {
            expression += "0";
        }
    }

    if (["+", "*", "/"].includes(value) &&
        (expression === "" || /[+\-*/]$/.test(expression))) {
        return;
    }

    if (value === "-" && expression === "") {
        expression = "-";
    } else if (["+", "-", "*", "/"].includes(value) &&
        ["+", "-", "*", "/"].includes(last)) {
        expression = expression.slice(0, -1) + value;
    } else {
        expression += value;
    }

    updateDisplay();
}

// ===== CLEAR DISPLAY =====

function clearDisplay() {
    expression = "";
    previousDisplay.textContent = "";
    updateDisplay();
}

// ===== DELETE LAST CHARACTER =====

function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

// ===== SAFE CALCULATION =====

function calculateExpression(input) {
    if (!/^[0-9+\-*/%.() ]+$/.test(input)) {
        throw new Error("Invalid expression");
    }

    const result = Function(
        '"use strict"; return (' + input + ')'
    )();

    if (typeof result !== "number" || !Number.isFinite(result)) {
        throw new Error("Invalid result");
    }

    return Number(result.toPrecision(12));
}

// ===== CALCULATE RESULT =====

function calculate() {
    if (!expression.trim()) return;

    try {
        const originalExpression = expression;
        const result = calculateExpression(expression);

        previousDisplay.textContent = originalExpression + " =";
        expression = String(result);

        updateDisplay();

        addHistory(originalExpression, result);

    } catch (error) {
        expression = "Error";
        updateDisplay();
    }
}

// ===== HISTORY =====

function addHistory(exp, result) {
    history.unshift({
        expression: exp,
        result: result
    });

    history = history.slice(0, 20);

    localStorage.setItem("calcHistory", JSON.stringify(history));

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">No calculations yet.</p>';
        return;
    }

    history.forEach((item) => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const exp = document.createElement("p");
        exp.className = "history-expression";
        exp.textContent = item.expression + " =";

        const result = document.createElement("p");
        result.className = "history-result";
        result.textContent = item.result;

        historyItem.append(exp, result);

        historyItem.addEventListener("click", () => {
            expression = String(item.result);
            previousDisplay.textContent = item.expression + " =";
            updateDisplay();
        });

        historyList.appendChild(historyItem);
    });
}

// ===== CLEAR HISTORY =====

clearHistoryBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("calcHistory");
    renderHistory();
});

// ===== LIGHT / DARK THEME =====

const savedTheme = localStorage.getItem("calcTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "☾";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains("light-theme");

    themeToggle.textContent = isLight ? "☾" : "☀";

    localStorage.setItem(
        "calcTheme",
        isLight ? "light" : "dark"
    );
});

// ===== KEYBOARD SUPPORT =====

document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        appendValue(key);
    }
    else if (["+", "-", "*", "/", "%"].includes(key)) {
        appendValue(key);
    }
    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }
    else if (key === "Backspace") {
        deleteLast();
    }
    else if (key === "Escape") {
        clearDisplay();
    }
    else if (key === "(" || key === ")") {
        appendValue(key);
    }
});

// ===== INITIALIZE =====

renderHistory();
updateDisplay();

// Square Root
function squareRoot() {
    try {
        const number = calculateExpression(expression);

        if (number < 0) {
            throw new Error("Invalid number");
        }

        previousDisplay.textContent = "√" + number + " =";
        expression = String(Number(Math.sqrt(number).toPrecision(12)));
        updateDisplay();

    } catch (error) {
        expression = "Error";
        updateDisplay();
    }
}

// Square Number
function squareNumber() {
    try {
        const number = calculateExpression(expression);
        const result = number * number;

        previousDisplay.textContent = number + "² =";
        expression = String(Number(result.toPrecision(12)));
        updateDisplay();

    } catch (error) {
        expression = "Error";
        updateDisplay();
    }
}

// Plus Minus
function toggleSign() {
    if (!expression || expression === "Error") return;

    try {
        const number = calculateExpression(expression);
        expression = String(-number);
        updateDisplay();

    } catch (error) {
        expression = "Error";
        updateDisplay();
    }
}
