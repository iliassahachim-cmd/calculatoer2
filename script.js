/* =========================
   SELECT HTML ELEMENTS
========================= */

const display = document.getElementById("display");

const previousDisplay = document.getElementById("previous-display");

const buttons = document.querySelectorAll("button");

/* =========================
   VARIABLES
========================= */

let expression = "";

let finished = false;

/* =========================
   UPDATE DISPLAY
========================= */

function updateDisplay() {
  display.value = expression || "0";
}

/* =========================
   ADD NUMBER OR OPERATOR
========================= */

function addValue(value) {
  // Start a new calculation after result
  if (finished) {
    if (!"+-*/".includes(value)) {
      expression = "";

      previousDisplay.textContent = "";
    }

    finished = false;
  }

  // Handle operators
  if ("+-*/".includes(value)) {
    if (expression === "" && value !== "-") {
      return;
    }

    const lastCharacter = expression.slice(-1);

    if ("+-*/".includes(lastCharacter)) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;

  updateDisplay();
}

/* =========================
   DECIMAL
========================= */

function addDecimal() {
  if (finished) {
    expression = "";

    previousDisplay.textContent = "";

    finished = false;
  }

  const numbers = expression.split(/[+\-*/]/);

  const currentNumber = numbers[numbers.length - 1];

  // Prevent multiple decimals
  if (currentNumber.includes(".")) {
    return;
  }

  // Add zero before decimal
  if (expression === "" || "+-*/".includes(expression.slice(-1))) {
    expression += "0";
  }

  expression += ".";

  updateDisplay();
}

/* =========================
   CLEAR
========================= */

function clearCalculator() {
  expression = "";

  finished = false;

  display.value = "0";

  previousDisplay.textContent = "";
}

/* =========================
   DELETE LAST CHARACTER
========================= */

function deleteLast() {
  if (finished) {
    expression = "";

    finished = false;
  } else {
    expression = expression.slice(0, -1);
  }

  updateDisplay();
}

/* =========================
   POSITIVE / NEGATIVE
========================= */

function changeSign() {
  if (expression === "" || finished) {
    expression = "-";

    finished = false;

    updateDisplay();

    return;
  }

  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) {
    return;
  }

  const number = match[0];

  const start = match.index;

  // Check existing minus sign
  if (start > 0 && expression[start - 1] === "-") {
    const beforeMinus = expression[start - 2];

    if (beforeMinus === undefined || "+-*/".includes(beforeMinus)) {
      expression = expression.slice(0, start - 1) + number;
    } else {
      expression = expression.slice(0, start) + "-" + number;
    }
  } else {
    expression = expression.slice(0, start) + "-" + number;
  }

  updateDisplay();
}

/* =========================
   PERCENTAGE
========================= */

function calculatePercent() {
  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) {
    return;
  }

  const number = parseFloat(match[0]);

  const percentage = number / 100;

  expression = expression.slice(0, match.index) + percentage.toString();

  updateDisplay();
}

/* =========================
   CALCULATE RESULT
========================= */

function calculate() {
  if (expression === "") {
    return;
  }

  try {
    // Allow only mathematical characters
    if (!/^[0-9+\-*/.() ]+$/.test(expression)) {
      throw new Error("Invalid expression");
    }

    // Do not calculate unfinished expressions
    if ("+-*/".includes(expression.slice(-1))) {
      return;
    }

    previousDisplay.textContent = expression + " =";

    // Calculate mathematical expression
    const result = Function('"use strict"; return (' + expression + ")")();

    // Check valid result
    if (!Number.isFinite(result)) {
      throw new Error("Invalid calculation");
    }

    // Remove unnecessary decimal digits
    expression = Number(result.toPrecision(12)).toString();

    display.value = expression;

    finished = true;
  } catch (error) {
    display.value = "Error";

    expression = "";

    finished = false;
  }
}

/* =========================
   BUTTON EVENTS
========================= */

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;

    const action = button.dataset.action;

    // Number and operator buttons
    if (value !== undefined) {
      addValue(value);
    }

    // Clear
    if (action === "clear") {
      clearCalculator();
    }

    // Delete
    if (action === "delete") {
      deleteLast();
    }

    // Decimal
    if (action === "decimal") {
      addDecimal();
    }

    // Sign
    if (action === "sign") {
      changeSign();
    }

    // Percentage
    if (action === "percent") {
      calculatePercent();
    }

    // Equal
    if (action === "calculate") {
      calculate();
    }
  });
});

/* =========================
   KEYBOARD SUPPORT
========================= */

document.addEventListener("keydown", (event) => {
  const key = event.key;

  // Numbers
  if (/^[0-9]$/.test(key)) {
    addValue(key);
  }

  // Operators
  if (["+", "-", "*", "/"].includes(key)) {
    addValue(key);
  }

  // Decimal
  if (key === ".") {
    addDecimal();
  }

  // Calculate
  if (key === "Enter" || key === "=") {
    event.preventDefault();

    calculate();
  }

  // Delete
  if (key === "Backspace") {
    deleteLast();
  }

  // Clear
  if (key === "Escape") {
    clearCalculator();
  }
});
