// Brochure calculator: same inputs and formula as the homepage, richer result panel.
(function () {
  var L = document.getElementById('sumLeads'), R = document.getElementById('sumRate'), S = document.getElementById('sumSale'), out = document.getElementById('sumOut');
  if (!L || !R || !S || !out) return;
  var idle = '<p class="br-calc-idle">Fill in all three to see what slow follow-up may have cost you last month.</p>';
  function money(n) { return '$' + Math.round(n).toLocaleString(); }
  function calc() {
    var l = parseFloat(L.value), r = parseFloat(R.value), s = parseFloat(S.value);
    if ([l, r, s].some(function (v) { return isNaN(v) || v < 0; }) || r > 100) { out.innerHTML = idle; return; }
    var lost = l * (r / 100) * s, sales = l * (r / 100);
    out.innerHTML =
      '<p class="br-calc-month"><b>' + money(lost) + '</b>last month, from your numbers</p>' +
      '<p class="br-calc-year"><b>' + money(lost * 12) + '</b>if last month happened twelve times</p>' +
      '<p class="br-calc-sales">That\'s about ' + (Math.round(sales * 10) / 10) + ' sales that may have gone to whoever called first.</p>';
  }
  [L, R, S].forEach(function (i) { i.addEventListener('input', calc); });
})();
