import React, { useEffect, useState } from "react";
import { create, all } from "mathjs";

const math = create(all);

function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");

  const [angleMode, setAngleMode] = useState("DEG");
  const [secondMode, setSecondMode] = useState(false);

  const [memory, setMemory] = useState(0);
  const [ans, setAns] = useState(0);

  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // ==============================
  // DISPLAY
  // ==============================

  const append = (value) => {
    setExpression((prev) => prev + value);
  };

  const clear = () => {
    setExpression("");
    setResult("0");
  };

  const deleteLast = () => {
    setExpression((prev) => prev.slice(0, -1));
  };

  // ==============================
  // ANGLE FUNCTIONS
  // ==============================

  const toRadians = (value) => {
    if (angleMode === "DEG") {
      return (value * Math.PI) / 180;
    }

    if (angleMode === "GRAD") {
      return (value * Math.PI) / 200;
    }

    return value;
  };

  const fromRadians = (value) => {
    if (angleMode === "DEG") {
      return (value * 180) / Math.PI;
    }

    if (angleMode === "GRAD") {
      return (value * 200) / Math.PI;
    }

    return value;
  };

  // ==============================
  // MATH SCOPE
  // ==============================

  const getScope = (extraScope = {}) => {
    return {
      Ans: ans,
      ans: ans,

      sin: (x) => Math.sin(toRadians(Number(x))),
      cos: (x) => Math.cos(toRadians(Number(x))),
      tan: (x) => Math.tan(toRadians(Number(x))),

      asin: (x) => fromRadians(Math.asin(Number(x))),
      acos: (x) => fromRadians(Math.acos(Number(x))),
      atan: (x) => fromRadians(Math.atan(Number(x))),

      sec: (x) => 1 / Math.cos(toRadians(Number(x))),
      csc: (x) => 1 / Math.sin(toRadians(Number(x))),
      cot: (x) => 1 / Math.tan(toRadians(Number(x))),

      ...extraScope,
    };
  };

  // ==============================
  // FORMAT RESULT
  // ==============================

  const formatResult = (value) => {
    try {
      return math.format(value, {
        precision: 14,
        lowerExp: -10,
        upperExp: 14,
      });
    } catch {
      return String(value);
    }
  };

  // ==============================
  // CALCULATE
  // ==============================

  const evaluateExpression = (
    exp = expression,
    extraScope = {}
  ) => {
    if (!exp.trim()) {
      return null;
    }

    return math.evaluate(
      exp,
      getScope(extraScope)
    );
  };

  const calculate = () => {
    if (!expression.trim()) {
      return;
    }

    try {
      const value = evaluateExpression();

      const formatted = formatResult(value);

      setResult(formatted);

      setAns(value);

      setHistory((prev) => [
        {
          expression,
          result: formatted,
        },
        ...prev,
      ].slice(0, 30));
    } catch (error) {
      console.error(error);
      setResult("Math Error");
    }
  };

  // ==============================
  // PERCENTAGE
  // ==============================

  const percentage = () => {
    try {
      const value = evaluateExpression();

      const answer = math.divide(value, 100);

      const formatted = formatResult(answer);

      setResult(formatted);
      setAns(answer);
    } catch {
      setResult("Math Error");
    }
  };

  // ==============================
  // SIGN CHANGE
  // ==============================

  const changeSign = () => {
    if (!expression) {
      setExpression("-");
      return;
    }

    setExpression(`-(${expression})`);
  };

  // ==============================
  // MEMORY
  // ==============================

  const getCurrentNumber = () => {
    try {
      const value = evaluateExpression();

      const numberValue = Number(value);

      if (Number.isNaN(numberValue)) {
        throw new Error();
      }

      return numberValue;
    } catch {
      const value = Number(result);

      return Number.isNaN(value)
        ? 0
        : value;
    }
  };

  const memoryClear = () => {
    setMemory(0);
  };

  const memoryRecall = () => {
    append(String(memory));
  };

  const memoryAdd = () => {
    setMemory(
      (prev) => prev + getCurrentNumber()
    );
  };

  const memorySubtract = () => {
    setMemory(
      (prev) => prev - getCurrentNumber()
    );
  };

  // ==============================
  // NUMERICAL DERIVATIVE
  // ==============================

  const numericalDerivative = () => {
    if (!expression.trim()) {
      setResult("Enter f(x)");
      return;
    }

    const input = window.prompt(
      "Enter value of x:"
    );

    if (input === null) return;

    const x = Number(input);

    if (Number.isNaN(x)) {
      setResult("Invalid x");
      return;
    }

    try {
      const h = 0.000001;

      const fxPlus = evaluateExpression(
        expression,
        { x: x + h }
      );

      const fxMinus = evaluateExpression(
        expression,
        { x: x - h }
      );

      const derivative =
        (Number(fxPlus) - Number(fxMinus)) /
        (2 * h);

      const formatted =
        formatResult(derivative);

      setResult(formatted);
      setAns(derivative);

      setHistory((prev) => [
        {
          expression:
            `d/dx (${expression}) at x=${x}`,
          result: formatted,
        },
        ...prev,
      ].slice(0, 30));
    } catch {
      setResult("Derivative Error");
    }
  };

  // ==============================
  // NUMERICAL INTEGRATION
  // Simpson's Rule
  // ==============================

  const numericalIntegral = () => {
    if (!expression.trim()) {
      setResult("Enter f(x)");
      return;
    }

    const lowerInput = window.prompt(
      "Enter lower limit a:"
    );

    if (lowerInput === null) return;

    const upperInput = window.prompt(
      "Enter upper limit b:"
    );

    if (upperInput === null) return;

    const a = Number(lowerInput);
    const b = Number(upperInput);

    if (
      Number.isNaN(a) ||
      Number.isNaN(b)
    ) {
      setResult("Invalid Limits");
      return;
    }

    try {
      let n = 1000;

      if (n % 2 !== 0) n++;

      const h = (b - a) / n;

      const f = (x) =>
        Number(
          evaluateExpression(
            expression,
            { x }
          )
        );

      let sum = f(a) + f(b);

      for (let i = 1; i < n; i++) {
        const x = a + i * h;

        sum +=
          (i % 2 === 0 ? 2 : 4) *
          f(x);
      }

      const integral = (h / 3) * sum;

      const formatted =
        formatResult(integral);

      setResult(formatted);
      setAns(integral);

      setHistory((prev) => [
        {
          expression:
            `∫(${expression}) dx [${a}, ${b}]`,
          result: formatted,
        },
        ...prev,
      ].slice(0, 30));
    } catch {
      setResult("Integral Error");
    }
  };

  // ==============================
  // SOLVE f(x) = 0
  // Newton-Raphson
  // ==============================

  const solveEquation = () => {
    if (!expression.trim()) {
      setResult("Enter f(x)");
      return;
    }

    const guessInput = window.prompt(
      "Enter initial guess for x:"
    );

    if (guessInput === null) return;

    let x = Number(guessInput);

    if (Number.isNaN(x)) {
      setResult("Invalid Guess");
      return;
    }

    try {
      const h = 0.000001;

      for (let iteration = 0; iteration < 50; iteration++) {
        const fx = Number(
          evaluateExpression(
            expression,
            { x }
          )
        );

        const fxPlus = Number(
          evaluateExpression(
            expression,
            { x: x + h }
          )
        );

        const fxMinus = Number(
          evaluateExpression(
            expression,
            { x: x - h }
          )
        );

        const derivative =
          (fxPlus - fxMinus) /
          (2 * h);

        if (
          !Number.isFinite(derivative) ||
          Math.abs(derivative) < 1e-12
        ) {
          throw new Error();
        }

        const newX =
          x - fx / derivative;

        if (
          Math.abs(newX - x) <
          1e-12
        ) {
          x = newX;
          break;
        }

        x = newX;
      }

      const formatted =
        formatResult(x);

      setResult(`x = ${formatted}`);
      setAns(x);

      setHistory((prev) => [
        {
          expression:
            `Solve ${expression} = 0`,
          result: `x = ${formatted}`,
        },
        ...prev,
      ].slice(0, 30));
    } catch {
      setResult("No Solution");
    }
  };

  // ==============================
  // HISTORY
  // ==============================

  const handleHistoryItem = (item) => {
    setExpression(item.expression);
    setResult(item.result);
    setShowHistory(false);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  // ==============================
  // KEYBOARD
  // ==============================

  useEffect(() => {
    const handleKey = (event) => {
      const key = event.key;

      if (key === "Enter") {
        event.preventDefault();
        calculate();
        return;
      }

      if (key === "Escape") {
        clear();
        return;
      }

      if (key === "Backspace") {
        deleteLast();
        return;
      }

      if (
        /^[0-9+\-*/().,^]$/.test(key)
      ) {
        append(key);
      }
    };

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKey
      );
    };
  });

  // ==============================
  // UI
  // ==============================

  return (
    <div className="calculator-wrapper">

      <div className="calculator">

        {/* HEADER */}

        <div className="calculator-header">

          <div>
            <span className="brand">
              SAIF
            </span>

            <h1>
              Advanced Scientific Calculator
            </h1>
          </div>

          <button
            className="history-toggle"
            onClick={() =>
              setShowHistory(
                !showHistory
              )
            }
          >
            History
          </button>

        </div>

        {/* MODE BAR */}

        <div className="mode-bar">

          <button
            className={
              angleMode === "DEG"
                ? "active-mode"
                : ""
            }
            onClick={() =>
              setAngleMode("DEG")
            }
          >
            DEG
          </button>

          <button
            className={
              angleMode === "RAD"
                ? "active-mode"
                : ""
            }
            onClick={() =>
              setAngleMode("RAD")
            }
          >
            RAD
          </button>

          <button
            className={
              angleMode === "GRAD"
                ? "active-mode"
                : ""
            }
            onClick={() =>
              setAngleMode("GRAD")
            }
          >
            GRAD
          </button>

          <button
            className={
              secondMode
                ? "active-second"
                : ""
            }
            onClick={() =>
              setSecondMode(
                !secondMode
              )
            }
          >
            2nd
          </button>

        </div>

        {/* DISPLAY */}

        <div className="display">

          <div className="display-status">

            <span>
              {angleMode}
            </span>

            <span>
              M: {formatResult(memory)}
            </span>

          </div>

          <div className="expression">

            {expression || "0"}

          </div>

          <div className="result">

            {result}

          </div>

        </div>

        {/* MEMORY */}

        <div className="memory-row">

          <button onClick={memoryClear}>
            MC
          </button>

          <button onClick={memoryRecall}>
            MR
          </button>

          <button onClick={memoryAdd}>
            M+
          </button>

          <button onClick={memorySubtract}>
            M−
          </button>

          <button
            onClick={() =>
              append("Ans")
            }
          >
            ANS
          </button>

        </div>

        {/* CALCULUS */}

        <div className="section-title">
          Calculus & Equation
        </div>

        <div className="advanced-row">

          <button
            onClick={
              numericalDerivative
            }
          >
            d/dx
          </button>

          <button
            onClick={
              numericalIntegral
            }
          >
            ∫ dx
          </button>

          <button
            onClick={
              solveEquation
            }
          >
            Solve x
          </button>

          <button
            onClick={() =>
              append("x")
            }
          >
            x
          </button>

          <button
            onClick={() =>
              append("=")
            }
          >
            =
          </button>

        </div>

        {/* TRIGONOMETRY */}

        <div className="section-title">
          Trigonometry
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append(
                secondMode
                  ? "asin("
                  : "sin("
              )
            }
          >
            {secondMode
              ? "sin⁻¹"
              : "sin"}
          </button>

          <button
            onClick={() =>
              append(
                secondMode
                  ? "acos("
                  : "cos("
              )
            }
          >
            {secondMode
              ? "cos⁻¹"
              : "cos"}
          </button>

          <button
            onClick={() =>
              append(
                secondMode
                  ? "atan("
                  : "tan("
              )
            }
          >
            {secondMode
              ? "tan⁻¹"
              : "tan"}
          </button>

          <button
            onClick={() =>
              append("sec(")
            }
          >
            sec
          </button>

          <button
            onClick={() =>
              append("csc(")
            }
          >
            csc
          </button>

          <button
            onClick={() =>
              append("cot(")
            }
          >
            cot
          </button>

          <button
            onClick={() =>
              append("sinh(")
            }
          >
            sinh
          </button>

          <button
            onClick={() =>
              append("cosh(")
            }
          >
            cosh
          </button>

          <button
            onClick={() =>
              append("tanh(")
            }
          >
            tanh
          </button>

          <button
            onClick={() =>
              append("asinh(")
            }
          >
            sinh⁻¹
          </button>

        </div>

        {/* POWERS */}

        <div className="section-title">
          Powers, Roots & Logs
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append("^2")
            }
          >
            x²
          </button>

          <button
            onClick={() =>
              append("^3")
            }
          >
            x³
          </button>

          <button
            onClick={() =>
              append("^")
            }
          >
            xʸ
          </button>

          <button
            onClick={() =>
              append("sqrt(")
            }
          >
            √x
          </button>

          <button
            onClick={() =>
              append("cbrt(")
            }
          >
            ∛x
          </button>

          <button
            onClick={() =>
              append("nthRoot(")
            }
          >
            ⁿ√x
          </button>

          <button
            onClick={() =>
              append("10^")
            }
          >
            10ˣ
          </button>

          <button
            onClick={() =>
              append("e^")
            }
          >
            eˣ
          </button>

          <button
            onClick={() =>
              append("log10(")
            }
          >
            log
          </button>

          <button
            onClick={() =>
              append("log(")
            }
          >
            ln
          </button>

          <button
            onClick={() =>
              append("log2(")
            }
          >
            log₂
          </button>

          <button
            onClick={() =>
              append("1/(")
            }
          >
            1/x
          </button>

        </div>

        {/* COMBINATORICS */}

        <div className="section-title">
          Probability & Number Theory
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append("factorial(")
            }
          >
            x!
          </button>

          <button
            onClick={() =>
              append(
                "permutations("
              )
            }
          >
            nPr
          </button>

          <button
            onClick={() =>
              append(
                "combinations("
              )
            }
          >
            nCr
          </button>

          <button
            onClick={() =>
              append("gamma(")
            }
          >
            Γ(x)
          </button>

          <button
            onClick={() =>
              append("gcd(")
            }
          >
            GCD
          </button>

          <button
            onClick={() =>
              append("lcm(")
            }
          >
            LCM
          </button>

          <button
            onClick={() =>
              append("abs(")
            }
          >
            |x|
          </button>

          <button
            onClick={() =>
              append("mod(")
            }
          >
            mod
          </button>

        </div>

        {/* STATISTICS */}

        <div className="section-title">
          Statistics
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append("mean([")
            }
          >
            Mean
          </button>

          <button
            onClick={() =>
              append("median([")
            }
          >
            Median
          </button>

          <button
            onClick={() =>
              append("std([")
            }
          >
            SD
          </button>

          <button
            onClick={() =>
              append("variance([")
            }
          >
            Variance
          </button>

          <button
            onClick={() =>
              append("min([")
            }
          >
            Min
          </button>

          <button
            onClick={() =>
              append("max([")
            }
          >
            Max
          </button>

          <button
            onClick={() =>
              append("sum([")
            }
          >
            Σ
          </button>

          <button
            onClick={() =>
              append("random()")
            }
          >
            Ran#
          </button>

        </div>

        {/* MATRIX & COMPLEX */}

        <div className="section-title">
          Matrix & Complex Numbers
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append("[")
            }
          >
            [
          </button>

          <button
            onClick={() =>
              append("]")
            }
          >
            ]
          </button>

          <button
            onClick={() =>
              append(",")
            }
          >
            ,
          </button>

          <button
            onClick={() =>
              append(";")
            }
          >
            ;
          </button>

          <button
            onClick={() =>
              append("det(")
            }
          >
            det
          </button>

          <button
            onClick={() =>
              append("inv(")
            }
          >
            A⁻¹
          </button>

          <button
            onClick={() =>
              append("transpose(")
            }
          >
            Aᵀ
          </button>

          <button
            onClick={() =>
              append("i")
            }
          >
            i
          </button>

          <button
            onClick={() =>
              append("re(")
            }
          >
            Re
          </button>

          <button
            onClick={() =>
              append("im(")
            }
          >
            Im
          </button>

          <button
            onClick={() =>
              append("conj(")
            }
          >
            Conj
          </button>

          <button
            onClick={() =>
              append("sqrt(-1)")
            }
          >
            √−1
          </button>

        </div>

        {/* ROUNDING */}

        <div className="section-title">
          Other Functions
        </div>

        <div className="scientific-grid">

          <button
            onClick={() =>
              append("floor(")
            }
          >
            Floor
          </button>

          <button
            onClick={() =>
              append("ceil(")
            }
          >
            Ceil
          </button>

          <button
            onClick={() =>
              append("round(")
            }
          >
            Round
          </button>

          <button
            onClick={() =>
              append("exp(")
            }
          >
            exp
          </button>

          <button
            onClick={() =>
              append("pi")
            }
          >
            π
          </button>

          <button
            onClick={() =>
              append("e")
            }
          >
            e
          </button>

          <button
            onClick={() =>
              append("Infinity")
            }
          >
            ∞
          </button>

          <button
            onClick={percentage}
          >
            %
          </button>

        </div>

        {/* MAIN KEYPAD */}

        <div className="main-keypad">

          <button
            className="danger"
            onClick={clear}
          >
            AC
          </button>

          <button
            className="danger"
            onClick={deleteLast}
          >
            DEL
          </button>

          <button
            onClick={() =>
              append("(")
            }
          >
            (
          </button>

          <button
            onClick={() =>
              append(")")
            }
          >
            )
          </button>

          <button
            className="operator"
            onClick={() =>
              append("/")
            }
          >
            ÷
          </button>

          <button
            onClick={() =>
              append("7")
            }
          >
            7
          </button>

          <button
            onClick={() =>
              append("8")
            }
          >
            8
          </button>

          <button
            onClick={() =>
              append("9")
            }
          >
            9
          </button>

          <button
            onClick={() =>
              append(",")
            }
          >
            ,
          </button>

          <button
            className="operator"
            onClick={() =>
              append("*")
            }
          >
            ×
          </button>

          <button
            onClick={() =>
              append("4")
            }
          >
            4
          </button>

          <button
            onClick={() =>
              append("5")
            }
          >
            5
          </button>

          <button
            onClick={() =>
              append("6")
            }
          >
            6
          </button>

          <button
            onClick={() =>
              append("^")
            }
          >
            ^
          </button>

          <button
            className="operator"
            onClick={() =>
              append("-")
            }
          >
            −
          </button>

          <button
            onClick={() =>
              append("1")
            }
          >
            1
          </button>

          <button
            onClick={() =>
              append("2")
            }
          >
            2
          </button>

          <button
            onClick={() =>
              append("3")
            }
          >
            3
          </button>

          <button
            onClick={changeSign}
          >
            ±
          </button>

          <button
            className="operator-1"
            onClick={() =>
              append("+")
            }
          >
            +
          </button>

          <button
            className="zero"
            onClick={() =>
              append("0")
            }
          >
            0
          </button>

          <button
            onClick={() =>
              append(".")
            }
          >
            .
          </button>

          <button
            className="equals"
            onClick={calculate}
          >
            =
          </button>

        </div>

      </div>

      {/* HISTORY PANEL */}

      {showHistory && (

        <div className="history-panel">

          <div className="history-header">

            <h2>
              Calculation History
            </h2>

            <button
              onClick={clearHistory}
            >
              Clear
            </button>

          </div>

          {history.length === 0 ? (

            <p className="no-history">
              No calculations yet.
            </p>

          ) : (

            history.map(
              (item, index) => (

                <div
                  className="history-item"
                  key={index}
                  onClick={() =>
                    handleHistoryItem(item)
                  }
                >

                  <div>
                    {item.expression}
                  </div>

                  <strong>
                    = {item.result}
                  </strong>

                </div>

              )
            )

          )}

        </div>

      )}

    </div>
  );
}

export default Calculator;