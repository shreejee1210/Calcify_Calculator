// ─── STATE ───────────────────────────────────────────────
var current   = '0';
var previous  = '';
var operator  = '';
var justCalc  = false;
var historyArr = [];
var currentMode = 'basic';

// ─── DOM READY ───────────────────────────────────────────
window.onload = function() {
  updateDisplay('0', '');
};

// ─── DISPLAY ─────────────────────────────────────────────
function updateDisplay(val, expr) {
  var mainEl = document.getElementById('main-display');
  var exprEl = document.getElementById('expr-line');

  mainEl.classList.remove('shrink', 'smaller', 'error');
  if (val.length > 14) mainEl.classList.add('smaller');
  else if (val.length > 9) mainEl.classList.add('shrink');

  mainEl.textContent = val;
  if (expr !== undefined) exprEl.textContent = expr;
}

function showError(msg) {
  var mainEl = document.getElementById('main-display');
  var exprEl = document.getElementById('expr-line');
  mainEl.classList.add('error');
  mainEl.textContent = msg;
  exprEl.textContent = '';
  current = '0'; previous = ''; operator = ''; justCalc = true;
  highlightOp(null);
}

// ─── NUMBER INPUT ─────────────────────────────────────────
function pressNum(digit) {
  if (digit === 'π') {
    current = String(Math.PI);
    justCalc = false;
    updateDisplay(current);
    return;
  }
  if (justCalc) { current = digit; justCalc = false; }
  else if (current === '0' && digit !== '.') current = digit;
  else if (current.replace('-','').replace('.','').length >= 13) return;
  else current += digit;
  updateDisplay(current);
}

function pressDot() {
  if (justCalc) { current = '0.'; justCalc = false; }
  else if (!current.includes('.')) current += '.';
  updateDisplay(current);
}

function pressBack() {
  if (justCalc || current.length <= 1) { current = '0'; }
  else current = current.slice(0, -1);
  updateDisplay(current);
}

// ─── OPERATORS ────────────────────────────────────────────
function pressOp(op) {
  if (operator && !justCalc && previous !== '') {
    doCalc(true);
  }
  justCalc = false;
  previous = current;
  operator = op;
  current  = '0';
  document.getElementById('expr-line').textContent = previous + ' ' + operator;
  highlightOp(op);
}

function highlightOp(activeOp) {
  var btns = document.querySelectorAll('.btn-op');
  for (var i = 0; i < btns.length; i++) {
    if (btns[i].textContent.trim() === activeOp) {
      btns[i].classList.add('active-op');
    } else {
      btns[i].classList.remove('active-op');
    }
  }
}

// ─── CALCULATE ───────────────────────────────────────────
function doCalc(silent) {
  if (!operator || previous === '') return;

  var a = parseFloat(previous);
  var b = parseFloat(current);
  var result;

  if (operator === '+') result = a + b;
  else if (operator === '−') result = a - b;
  else if (operator === '×') result = a * b;
  else if (operator === '÷') {
    if (b === 0) { showError('Cannot ÷ 0'); return; }
    result = a / b;
  } else return;

  result = parseFloat(result.toPrecision(12));

  var exprStr = previous + ' ' + operator + ' ' + current;

  if (!silent) {
    var fullExpr = exprStr + ' =';
    addToHistory(exprStr, result);
    updateDisplay(String(result), fullExpr);
    document.getElementById('history-tape').textContent = fullExpr;
    operator = '';
    previous = '';
    justCalc = true;
    highlightOp(null);
  }

  current = String(result);
}

// ─── UTILITY ─────────────────────────────────────────────
function pressClear() {
  current = '0'; previous = ''; operator = ''; justCalc = false;
  updateDisplay('0', '');
  document.getElementById('history-tape').textContent = '';
  highlightOp(null);
}

function pressSign() {
  if (current === '0') return;
  current = String(parseFloat(current) * -1);
  updateDisplay(current);
}

function pressPercent() {
  current = String(parseFloat(current) / 100);
  updateDisplay(current);
}

// ─── SCIENTIFIC ───────────────────────────────────────────
function pressSci(fn) {
  var val = parseFloat(current);
  var result, label;

  if (fn === 'sin')  { result = Math.sin(val * Math.PI / 180); label = 'sin(' + val + '°)'; }
  else if (fn === 'cos')  { result = Math.cos(val * Math.PI / 180); label = 'cos(' + val + '°)'; }
  else if (fn === 'tan')  {
    if (val % 180 === 90) { showError('Undefined'); return; }
    result = Math.tan(val * Math.PI / 180); label = 'tan(' + val + '°)';
  }
  else if (fn === 'log')  {
    if (val <= 0) { showError('Invalid'); return; }
    result = Math.log10(val); label = 'log(' + val + ')';
  }
  else if (fn === 'sqrt') {
    if (val < 0) { showError('Invalid'); return; }
    result = Math.sqrt(val); label = '√(' + val + ')';
  }
  else if (fn === 'sq')   { result = val * val; label = '(' + val + ')²'; }
  else if (fn === 'inv')  {
    if (val === 0) { showError('Cannot ÷ 0'); return; }
    result = 1 / val; label = '1/(' + val + ')';
  }
  else return;

  result = parseFloat(result.toPrecision(10));
  addToHistory(label, result);
  current  = String(result);
  justCalc = true;
  updateDisplay(current, label + ' =');
}

// ─── MODE ────────────────────────────────────────────────
function setMode(m) {
  currentMode = m;
  document.getElementById('mode-basic').classList.toggle('active', m === 'basic');
  document.getElementById('mode-sci').classList.toggle('active', m === 'sci');
  document.getElementById('sci-row').classList.toggle('visible', m === 'sci');
}

// ─── HISTORY ─────────────────────────────────────────────
function addToHistory(expr, result) {
  historyArr.unshift({ expr: expr, result: result });
  if (historyArr.length > 30) historyArr.pop();
  renderHistory();
}

function clearHistory() {
  historyArr = [];
  renderHistory();
  document.getElementById('history-tape').textContent = '';
}

function recallHistory(index) {
  var item = historyArr[index];
  if (!item) return;
  current  = String(item.result);
  justCalc = true;
  updateDisplay(current, item.expr + ' =');
}

function renderHistory() {
  var histList = document.getElementById('history-list');
  if (!historyArr.length) {
    histList.innerHTML = '<div class="hist-empty">No calculations yet</div>';
    return;
  }
  var html = '';
  for (var i = 0; i < historyArr.length; i++) {
    html += '<div class="hist-item" onclick="recallHistory(' + i + ')">' +
            '<span class="hist-expr">' + historyArr[i].expr + '</span>' +
            '<span class="hist-result">= ' + historyArr[i].result + '</span>' +
            '</div>';
  }
  histList.innerHTML = html;
}

// ─── KEYBOARD ────────────────────────────────────────────
document.addEventListener('keydown', function(e) {
  var key = e.key;
  if (key >= '0' && key <= '9') pressNum(key);
  else if (key === '.') pressDot();
  else if (key === '+') pressOp('+');
  else if (key === '-') pressOp('−');
  else if (key === '*') pressOp('×');
  else if (key === '/') { e.preventDefault(); pressOp('÷'); }
  else if (key === 'Enter' || key === '=') doCalc(false);
  else if (key === 'Backspace') pressBack();
  else if (key === 'Escape') pressClear();
  else if (key === '%') pressPercent();
});