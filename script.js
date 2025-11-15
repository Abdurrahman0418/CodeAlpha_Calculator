(function(){
      const exprEl = document.getElementById('expr');
      const resEl = document.getElementById('res');
      const buttons = document.getElementById('buttons');

      let expression = '';

      
      function sanitizeForEval(s){
        const allowed = /^[0-9+\-*/().\s]*$/;
        return allowed.test(s);
      }

      function computeResult(s){
        if(!s || s.trim()==='') return '';
        let jsExpr = s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
        if(!sanitizeForEval(jsExpr)) return 'ERR';
        try{
          if(/\*\*|\/\//.test(jsExpr)) return 'ERR';
          const fn = new Function('return ('+jsExpr+')');
          const out = fn();
          if(typeof out === 'number' && isFinite(out)){
            const formatted = +parseFloat(out.toFixed(12));
            return String(formatted);
          }
          return 'ERR';
        }catch(e){
          return '';
        }
      }

      function updateDisplay(){
        exprEl.textContent = expression || '0';
        const live = expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
        const r = computeResult(live);
        resEl.textContent = r === '' ? '0' : r === 'ERR' ? 'Error' : r;
      }

      function appendValue(v){
        const last = expression.slice(-1);
        const operators = ['+','-','*','/','.'];
        if(v === '.'){
          const parts = expression.split(/[^0-9.]/);
          const cur = parts[parts.length-1] || '';
          if(cur.includes('.')) return;
        }
        if(operators.includes(v)){
          if(expression==='' && v !== '-') return;
          if(operators.includes(last)){
            if(last === '.' || v === '.') return;
            expression = expression.slice(0,-1) + v;
            updateDisplay();
            return;
          }
        }
        expression += v;
        updateDisplay();
      }

      function doDel(){
        expression = expression.slice(0,-1);
        updateDisplay();
      }

      function doAC(){
        expression = '';
        updateDisplay();
      }

      function doEquals(){
        const r = computeResult(expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-'));
        if(r === 'ERR' || r === ''){
          resEl.textContent = 'Error';
        } else {
          expression = r;
          updateDisplay();
        }
      }

    
      buttons.addEventListener('click', (e)=>{
        const btn = e.target.closest('button');
        if(!btn) return;
        const action = btn.dataset.action;
        const value = btn.dataset.value;
        if(action === 'ac') return doAC();
        if(action === 'del') return doDel();
        if(action === 'equals') return doEquals();
        if(typeof value !== 'undefined') return appendValue(value);
      });


      window.addEventListener('keydown',(e)=>{
        const key = e.key;
        if(/^[0-9]$/.test(key)) { appendValue(key); e.preventDefault(); return; }
        if(key === '.') { appendValue('.'); e.preventDefault(); return; }
        if(key === '+' || key === '-' || key === '*' || key === '/') { appendValue(key); e.preventDefault(); return; }
        if(key === 'Enter' || key === '='){ doEquals(); e.preventDefault(); return; }
        if(key === 'Backspace'){ doDel(); e.preventDefault(); return; }
        if(key === 'Escape'){ doAC(); e.preventDefault(); return; }
        if(key === '(' || key === ')'){ appendValue(key); e.preventDefault(); return; }
      });

      updateDisplay();
    })();