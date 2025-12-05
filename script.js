// Calculadora simple: manejo de botones y teclado.
// Seguridad básica antes de evaluar la expresión.

(function(){
  const screen = document.getElementById('screen');
  const keys = document.querySelectorAll('.btn');

  let expression = ''; // expresión actual como string

  function updateScreen(){
    screen.textContent = expression === '' ? '0' : expression;
  }

  // Comprueba que la expresión sólo contiene caracteres permitidos
  function isSafe(expr){
    // permitimos dígitos, operadores + - * / . ( ) y espacios
    // no permitimos letras ni otros símbolos
    return /^[0-9+\-*/().\s]*$/.test(expr);
  }

  function evaluateExpression(expr){
    // seguridad: rechazo si contiene caracteres no permitidos
    if(!isSafe(expr)) throw new Error('Expresión inválida');
    // reemplazar multiplicación/división visual por sintaxis JS si fuese necesario
    // (aquí usamos * y / ya están en la expresión)
    // Evaluación segura básica usando Function
    try{
      // Evitar uso directo de eval en cadenas no validadas; isSafe hace la restricción.
      // Se usa new Function para evaluar en ámbito limpio.
      // Resultado limitado a 15 decimales para evitar números flotantes largos.
      const result = Function(`"use strict"; return (${expr})`)();
      if (result === Infinity || result === -Infinity) throw new Error('División por cero');
      if (Number.isNaN(result)) throw new Error('Resultado no numérico');
      // Limitar precisión
      return Math.round((result + Number.EPSILON) * 1e15) / 1e15;
    }catch(e){
      throw new Error('Error en la expresión');
    }
  }

  function press(value){
    // evitar múltiples puntos en el mismo número: simple manejo, permite "." después de operadores o inicio
    const lastChar = expression.slice(-1);
    if (value === '.' ){
      // si el último número ya tiene punto, ignorar
      // encontramos el fragmento numérico al final
      const match = expression.match(/(\d+\.?\d*)$/);
      if (match && match[0].includes('.')) return;
      if (!match && (lastChar === ')' )) return; // no permitir ".)"
    }

    // evitar operadores consecutivos (excepto "-" para números negativos)
    if (/[+\-*/]/.test(value)){
      if (expression === '' && value !== '-') return; // no empezar con +*/ (permitir -)
      if (/[+\-*/]$/.test(lastChar)) {
        // reemplazar el operador anterior por el nuevo (salvo si es - formando negativo)
        expression = expression.slice(0, -1) + value;
        updateScreen();
        return;
      }
    }

    expression += value;
    updateScreen();
  }

  function clearAll(){
    expression = '';
    updateScreen();
  }

  function backspace(){
    expression = expression.slice(0, -1);
    updateScreen();
  }

  function percent(){
    // Aplicar porcentaje al número actual: convertir último número a número/100
    // Buscamos el último número en la expresión
    const m = expression.match(/(\d+\.?\d*)$/);
    if(m){
      const number = parseFloat(m[0]);
      const replaced = (number / 100).toString();
      expression = expression.slice(0, -m[0].length) + replaced;
      updateScreen();
    }
  }

  function equals(){
    if (expression === '') return;
    try{
      const result = evaluateExpression(expression);
      expression = result.toString();
      updateScreen();
    }catch(e){
      screen.textContent = 'Error';
      setTimeout(updateScreen, 1000);
    }
  }

  // Manejador de botones
  keys.forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-value');
      const action = btn.getAttribute('data-action');
      if (action === 'clear') return clearAll();
      if (action === 'back') return backspace();
      if (action === 'percent') return percent();
      if (action === 'equals') return equals();
      if (v) return press(v);
    });
  });

  // Soporte de teclado
  window.addEventListener('keydown', (e) => {
    // permitir números y operadores básicos, Enter para =
    const key = e.key;
    if ((key >= '0' && key <= '9') || key === '.' ) {
      press(key);
      e.preventDefault();
      return;
    }
    if (key === '+' || key === '-' || key === '*' || key === '/') {
      press(key);
      e.preventDefault();
      return;
    }
    if (key === 'Enter' || key === '=') {
      equals();
      e.preventDefault();
      return;
    }
    if (key === 'Backspace') {
      backspace();
      e.preventDefault();
      return;
    }
    if (key.toLowerCase() === 'c') {
      clearAll();
      e.preventDefault();
      return;
    }
    if (key === '%') {
      percent();
      e.preventDefault();
      return;
    }
  });

  // inicializar pantalla
  updateScreen();

})();