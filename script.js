document.addEventListener('DOMContentLoaded', () => {
    const currentOperandEl = document.getElementById('current-operand');
    const previousOperandEl = document.getElementById('previous-operand');
    const degRadBtn = document.getElementById('deg-rad-btn');
    const invBtn = document.getElementById('inv-btn');
    const btnSin = document.getElementById('btn-sin');
    const btnCos = document.getElementById('btn-cos');
    const btnTan = document.getElementById('btn-tan');

    let currentExpression = '';
    let isDegree = true;
    let isInv = false;
    let resultDisplayed = false;
    let lastAnswer = '0';

    // Initialize math.js instance
    const m = math.create(math.all);
    
    // Override trig functions for DEG/RAD support
    const trigFunctions = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'];
    trigFunctions.forEach(name => {
        const fn = m[name];
        m.import({
            [name]: function(x) {
                if (isDegree) {
                    if (name.startsWith('a')) {
                        // Inverse trig: result in rad, convert to deg
                        return (fn(x) * 180) / Math.PI;
                    } else {
                        // Regular trig: input in deg, convert to rad
                        return fn((x * Math.PI) / 180);
                    }
                }
                return fn(x);
            }
        }, { override: true });
    });

    const formatDisplay = (expr) => {
        return expr
            .replace(/\*/g, '×')
            .replace(/\//g, '÷')
            .replace(/pi/g, 'π')
            .replace(/sqrt\(/g, '√(');
    };

    const updateDisplay = () => {
        let displayStr = formatDisplay(currentExpression);
        if (displayStr === '') displayStr = '0';
        currentOperandEl.innerText = displayStr;
        currentOperandEl.scrollLeft = currentOperandEl.scrollWidth;
    };

    const appendToExpression = (str) => {
        if (resultDisplayed) {
            if (['+', '-', '*', '/', '^'].includes(str)) {
                // Continue with previous result
                resultDisplayed = false;
            } else {
                // Start fresh
                currentExpression = '';
                resultDisplayed = false;
            }
        }
        currentExpression += str;
        updateDisplay();
    };

    const calculate = () => {
        if (!currentExpression) return;
        
        try {
            // Replace our local display variables to math.js format if needed
            let exprToEval = currentExpression;
            const scope = { ans: parseFloat(lastAnswer) || 0 };
            
            let result = m.evaluate(exprToEval, scope);
            
            // Format result (prevent floating point visual bugs)
            result = m.format(result, { precision: 14 });
            
            // Update UI
            previousOperandEl.innerText = formatDisplay(currentExpression) + ' =';
            currentExpression = result.toString();
            lastAnswer = currentExpression;
            resultDisplayed = true;
            updateDisplay();
        } catch (error) {
            currentOperandEl.innerText = 'Erreur';
            setTimeout(() => {
                updateDisplay();
            }, 1000);
        }
    };

    const toggleDegRad = () => {
        isDegree = !isDegree;
        degRadBtn.innerText = isDegree ? 'DEG' : 'RAD';
        degRadBtn.classList.toggle('active', !isDegree); // active state if RAD
    };

    const toggleInverse = () => {
        isInv = !isInv;
        invBtn.classList.toggle('active', isInv);
        btnSin.innerHTML = isInv ? 'sin⁻¹' : 'sin';
        btnCos.innerHTML = isInv ? 'cos⁻¹' : 'cos';
        btnTan.innerHTML = isInv ? 'tan⁻¹' : 'tan';
    };

    const handleAction = (action, value) => {
        switch (action) {
            case 'clear':
                currentExpression = '';
                previousOperandEl.innerText = '';
                updateDisplay();
                break;
            case 'delete':
                if (resultDisplayed) {
                    currentExpression = '';
                    resultDisplayed = false;
                } else {
                    currentExpression = currentExpression.slice(0, -1);
                }
                updateDisplay();
                break;
            case 'calculate':
                calculate();
                break;
            case 'deg-rad':
                toggleDegRad();
                break;
            case 'inv':
                toggleInverse();
                break;
            case 'sin':
                appendToExpression(isInv ? 'asin(' : 'sin(');
                break;
            case 'cos':
                appendToExpression(isInv ? 'acos(' : 'cos(');
                break;
            case 'tan':
                appendToExpression(isInv ? 'atan(' : 'tan(');
                break;
            case 'sqrt':
                appendToExpression('sqrt(');
                break;
            case 'square':
                appendToExpression('^2');
                break;
            case 'power':
                appendToExpression('^');
                break;
            case 'ln':
                appendToExpression('log(');
                break;
            case 'log':
                appendToExpression('log10(');
                break;
            case 'factorial':
                appendToExpression('!');
                break;
            case 'pi':
                appendToExpression('pi');
                break;
            case 'e':
                appendToExpression('e');
                break;
            case 'ans':
                appendToExpression('ans');
                break;
            case 'open-paren':
                appendToExpression('(');
                break;
            case 'close-paren':
                appendToExpression(')');
                break;
            case 'decimal':
                appendToExpression('.');
                break;
            default:
                if (value !== undefined) {
                    appendToExpression(value);
                }
                break;
        }
    };

    // Attach click listeners
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            let value = btn.innerText;
            
            // Normalize values for operator/number
            if (action === 'divide') value = '/';
            if (action === 'multiply') value = '*';
            if (action === 'subtract') value = '-';
            if (action === 'add') value = '+';
            if (action === 'decimal') value = '.';
            
            handleAction(action, value);
        });
    });

    // Handle keyboard input
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        if (/[0-9.]/.test(key)) handleAction(key === '.' ? 'decimal' : 'number', key);
        else if (key === '+') handleAction('add', '+');
        else if (key === '-') handleAction('subtract', '-');
        else if (key === '*') handleAction('multiply', '*');
        else if (key === '/') handleAction('divide', '/');
        else if (key === '^') handleAction('power', '^');
        else if (key === '(') handleAction('open-paren');
        else if (key === ')') handleAction('close-paren');
        else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            handleAction('calculate');
        }
        else if (key === 'Backspace') handleAction('delete');
        else if (key === 'Escape') handleAction('clear');
    });
});
