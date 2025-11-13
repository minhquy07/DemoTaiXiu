(function() {
    const diceContainer = document.getElementById('diceContainer');
    const rollBtn = document.getElementById('rollBtn');
    const resultArea = document.getElementById('resultArea');
    const sumArea = document.getElementById('sumArea');
    const historyList = document.getElementById('historyList');
    const autoBtn = document.getElementById('autoBtn');
    const resetBtn = document.getElementById('resetBtn');

    let history = [];

    function createDice() {
        diceContainer.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const d = document.createElement('div');
            d.className = 'die';
            d.textContent = '-';
            diceContainer.appendChild(d);
        }
    }

    function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }

    function rollOnce() {
        const diceEls = Array.from(document.querySelectorAll('.die'));
        diceEls.forEach(el => {
            el.classList.remove('shake');
            void el.offsetWidth;
            el.classList.add('shake');
            el.textContent = '-';
        });

        return new Promise(resolve => {
            const start = performance.now();
            const duration = 700 + randInt(0, 300);

            function frame(now) {
                const t = now - start;
                if (t < duration) {
                    diceEls.forEach(el => el.textContent = randInt(1, 6));
                    requestAnimationFrame(frame);
                } else {
                    const values = diceEls.map(() => randInt(1, 6));
                    diceEls.forEach((el, i) => el.textContent = values[i]);
                    resolve(values);
                }
            }
            requestAnimationFrame(frame);
        });
    }

    function evaluate(values) {
        const sum = values.reduce((a, b) => a + b, 0);
        const bet = document.querySelector('input[name="bet"]:checked').value;
        let outcome = '';
        if (sum > 11) outcome = 'tai';
        else if (sum < 11) outcome = 'xiu';
        else outcome = 'hoa';

        let message = '';
        if (outcome === 'hoa') message = `Hòa — tổng = ${sum}`;
        else if (outcome === bet) message = `Bạn thắng! (${outcome === 'tai' ? 'Tài' : 'Xỉu'} — tổng = ${sum})`;
        else message = `Bạn thua — (kết quả: ${outcome === 'tai' ? 'Tài' : 'Xỉu'} — tổng = ${sum})`;

        return { sum, outcome, message };
    }

    function addHistory(values, evalRes) {
        const rec = { time: new Date().toLocaleString(), values, sum: evalRes.sum, outcome: evalRes.outcome };
        history.unshift(rec);
        if (history.length > 50) history.pop();
        renderHistory();
    }

    function renderHistory() {
        if (history.length === 0) {
            historyList.textContent = 'Chưa có lượt nào';
            return;
        }
        historyList.innerHTML = '';
        history.forEach(h => {
            const div = document.createElement('div');
            div.className = 'hist-item';
            div.innerHTML = `<div><strong>${h.values.join(' • ')}</strong><div class="muted">${h.time}</div></div><div class="muted">Tổng: ${h.sum} — ${h.outcome === 'tai' ? 'Tài' : h.outcome === 'xiu' ? 'Xỉu' : 'Hòa'}</div>`;
            historyList.appendChild(div);
        });
    }

    rollBtn.addEventListener('click', async() => {
        rollBtn.disabled = true;
        rollBtn.textContent = 'Đang lắc...';
        const values = await rollOnce();
        const res = evaluate(values);
        resultArea.textContent = res.message;
        sumArea.textContent = 'Tổng: ' + res.sum;
        addHistory(values, res);
        rollBtn.disabled = false;
        rollBtn.textContent = 'Lắc 3 xúc xắc';
    });

    autoBtn.addEventListener('click', async() => {
        autoBtn.disabled = true;
        autoBtn.textContent = 'Chạy...';
        for (let i = 0; i < 10; i++) {
            await new Promise(r => setTimeout(r, 250));
            const values = await rollOnce();
            const res = evaluate(values);
            resultArea.textContent = res.message;
            sumArea.textContent = 'Tổng: ' + res.sum;
            addHistory(values, res);
            await new Promise(r => setTimeout(r, 180));
        }
        autoBtn.disabled = false;
        autoBtn.textContent = 'Tự động 10 lần';
    });

    resetBtn.addEventListener('click', () => {
        history = [];
        renderHistory();
        resultArea.textContent = 'Chưa có kết quả';
        sumArea.textContent = 'Tổng: —';
        createDice();
    });

    createDice();
    renderHistory();
})();