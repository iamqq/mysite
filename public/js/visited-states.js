(function () {
    'use strict';

    var map = document.querySelector('.visited-states');
    if (!map || map.dataset.tooltipReady === 'true') {
        return;
    }
    map.dataset.tooltipReady = 'true';

    var buttons = map.querySelectorAll('.us-state');
    var tip = map.querySelector('.us-state-tooltip');
    if (!buttons.length || !tip) {
        return;
    }

    var tipName = tip.querySelector('.us-state-tooltip__name');
    var tipCode = tip.querySelector('.us-state-tooltip__code');
    var tipStatus = tip.querySelector('.us-state-tooltip__status');

    // Move the tooltip to <body>: fixed positioning then cannot be affected
    // by transformed ancestors or the horizontally scrolling map container.
    document.body.appendChild(tip);

    var activeButton = null;
    var pinned = false;

    function fill(button) {
        var visited = button.dataset.visited === 'true';

        tipName.textContent = button.dataset.name || '';
        tipCode.textContent = button.dataset.code || '';
        tipStatus.textContent = visited ? 'Посещён' : 'Не посещён';
        tip.classList.toggle('is-visited', visited);
    }

    function position(button) {
        var rect = button.getBoundingClientRect();
        var gap = 8;
        var margin = 8;

        // Measure the tooltip while it is still invisible.
        tip.style.visibility = 'hidden';
        tip.classList.add('is-visible');

        var width = tip.offsetWidth;
        var height = tip.offsetHeight;
        var left = rect.left + rect.width / 2 - width / 2;
        var top = rect.top - height - gap;

        left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
        if (top < margin) {
            // Not enough room above: show below the tile instead.
            top = rect.bottom + gap;
        }

        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
        tip.style.visibility = '';
    }

    function show(button, isPinned) {
        activeButton = button;
        pinned = isPinned;

        fill(button);
        position(button);
        tip.classList.add('is-visible');
        tip.setAttribute('aria-hidden', 'false');
        button.classList.add('is-active');
    }

    function hide() {
        if (activeButton) {
            activeButton.classList.remove('is-active');
        }
        activeButton = null;
        pinned = false;
        tip.classList.remove('is-visible');
        tip.setAttribute('aria-hidden', 'true');
    }

    function reposition() {
        if (activeButton) {
            position(activeButton);
        }
    }

    Array.prototype.forEach.call(buttons, function (button) {
        button.addEventListener('mouseenter', function () {
            if (!pinned) {
                show(button, false);
            }
        });

        button.addEventListener('mouseleave', function () {
            if (!pinned && activeButton === button) {
                hide();
            }
        });

        button.addEventListener('focus', function () {
            if (!pinned) {
                show(button, false);
            }
        });

        button.addEventListener('blur', function () {
            if (!pinned && activeButton === button) {
                hide();
            }
        });

        // Click / tap pins the tooltip so it stays visible on touch devices,
        // where there is no hover. A second tap on the same tile closes it.
        button.addEventListener('click', function (event) {
            event.stopPropagation();
            if (pinned && activeButton === button) {
                hide();
            } else {
                show(button, true);
            }
        });
    });

    document.addEventListener('click', function (event) {
        if (pinned && !event.target.closest('.us-state')) {
            hide();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && activeButton) {
            hide();
        }
    });

    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
})();
