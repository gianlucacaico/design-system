/*
  GC kit, version 1: interactions for gianlucacaico.com/design-system/v1/gc.css.
  Segmented controls (.seg with buttons): tapping a button presses it and slides the glass lens under it.
  Each tap sends a "gc:change" event from the .seg, with the button's data-value (or its text) as detail.value.
  Call GC.refresh() after adding controls to the page or changing their size.
  Case study boards (.cs-board with data-anim): play once when they scroll into view, again from .cs-replay.
  Case study embeds (.cs-embed): [data-embed-open] opens the frame full screen; [data-embed-close] or Esc closes it.
*/
(function(){
  function place(seg){
    var lens = seg.querySelector(':scope > .lens');
    var on = seg.querySelector('button[aria-pressed="true"]');
    if (!lens) return;
    if (!on || !seg.getClientRects().length){ lens.style.opacity = '0'; return; }
    lens.style.opacity = '1';
    lens.style.width = on.offsetWidth + 'px';
    lens.style.transform = 'translateX(' + on.offsetLeft + 'px)';
  }

  function refresh(){
    document.querySelectorAll('.seg').forEach(function(seg){
      if (!seg.querySelector(':scope > .lens')){
        var lens = document.createElement('span');
        lens.className = 'lens';
        lens.setAttribute('aria-hidden', 'true');
        seg.insertBefore(lens, seg.firstChild);
      }
      seg.classList.add('has-lens');
      place(seg);
    });
  }

  document.addEventListener('click', function(e){
    var btn = e.target.closest('.seg button');
    if (!btn) return;
    var seg = btn.closest('.seg');
    seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    place(seg);
    seg.dispatchEvent(new CustomEvent('gc:change', {bubbles: true, detail: {value: btn.getAttribute('data-value') || btn.textContent.trim()}}));
  });

  window.addEventListener('resize', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();

  window.GC = {refresh: refresh};
})();

/* Case study boards: play once when they scroll into view, and again from the Replay button. */
(function(){
  function start(){
    var boards = document.querySelectorAll('.cs-board[data-anim]');
    if (!boards.length) return;
    function play(b){ b.classList.remove('is-on'); void b.offsetWidth; b.classList.add('is-on'); }
    boards.forEach(function(b){
      b.classList.add('cs-armed'); // hide the steps only now the script can play them
      var btn = b.querySelector('.cs-replay');
      if (btn) btn.addEventListener('click', function(){ play(b); });
    });
    if (!('IntersectionObserver' in window)){ boards.forEach(play); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting){ play(e.target); io.unobserve(e.target); } });
    }, {threshold: 0.25});
    boards.forEach(function(b){ io.observe(b); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Case study embeds: open the live artefact full screen, and close it with the button or Esc. */
(function(){
  function start(){
    document.querySelectorAll('.cs-embed').forEach(function(fig){
      var opens = fig.querySelectorAll('[data-embed-open]');
      var close = fig.querySelector('[data-embed-close]');
      var last = null;
      if (!close) return;
      function set(on){
        fig.classList.toggle('is-full', on);
        document.documentElement.classList.toggle('cs-embed-lock', on);
        opens.forEach(function(b){ b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
        if (on) close.focus(); else if (last) last.focus();
      }
      opens.forEach(function(b){ b.addEventListener('click', function(){ last = b; set(true); }); });
      close.addEventListener('click', function(){ set(false); });
      document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && fig.classList.contains('is-full')) set(false); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
