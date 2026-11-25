/*
	Language switcher (shared by English and /es/ pages)
	- Closes the dropdown on outside click or Escape.
	- Keeps the current section (#hash) when switching language,
	  so a visitor on #register lands on the Spanish #register.
*/
(function () {

	var switchers = document.querySelectorAll('.gc-lang');

	document.addEventListener('click', function (event) {
		switchers.forEach(function (el) {
			if (el.open && !el.contains(event.target)) {
				el.removeAttribute('open');
			}
		});
	});

	document.addEventListener('keydown', function (event) {
		if (event.key !== 'Escape') return;
		switchers.forEach(function (el) {
			if (el.open) {
				el.removeAttribute('open');
				el.querySelector('summary').focus();
			}
		});
	});

	document.querySelectorAll('a.gc-lang-link').forEach(function (link) {
		link.addEventListener('click', function () {
			var base = link.getAttribute('href').split('#')[0];
			if (window.location.hash) {
				link.setAttribute('href', base + window.location.hash);
			}
		});
	});

})();
