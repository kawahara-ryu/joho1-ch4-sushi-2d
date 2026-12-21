(function () {
    document.body.classList.add('legend-fm-on');
    const bar = document.createElement('div');
    bar.className = 'legend-fm-hud';
    bar.innerHTML =
        '<div class="legend-fm-plate">' +
        '<span>UNIT <strong>SUSHI-2D</strong></span>' +
        '<span>MODE <strong>FRONT-TACTICS</strong></span>' +
        '<span>GUIDE <strong>外ループ=行i / 内ループ=列j</strong></span>' +
        '</div>' +
        '<button type="button" class="legend-fm-toggle" id="btn-legend-fm">🪖 戦術UI: ON</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    const btn = document.getElementById('btn-legend-fm');
    if (btn) {
        btn.addEventListener('click', function () {
            const on = document.body.classList.toggle('legend-fm-on');
            btn.textContent = on ? '🪖 戦術UI: ON' : '🪖 戦術UI: OFF';
        });
    }
})();
