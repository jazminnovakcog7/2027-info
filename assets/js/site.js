/*
	GC Convention 2027 – shared site behaviour
	Used by both index.html and es/index.html, so any fix here applies to both languages.

	1. Header shadow once the page is scrolled
	2. Active-section highlighting in the navigation (scroll-spy)
	3. Back-to-top button
	4. Mobile menu accessibility (aria-expanded)
	5. Speaker pop-up (modal)
*/
(function () {

	'use strict';

	var header = document.getElementById('header');
	var backToTop = document.querySelector('.gc-back-to-top');

	/* ---------------------------------------------------------
	   0. Alternate section backgrounds (white / light gray)
	   Only counts sections that are visible, so switching a
	   section on or off in main.css never leaves two
	   same-coloured sections touching.
	   --------------------------------------------------------- */
	function stripeSections() {
		var i = 0;
		document.querySelectorAll('main > section').forEach(function (section) {
			section.classList.remove('gc-band-white', 'gc-band-gray');
			if (section.offsetParent === null) return; // hidden
			section.classList.add(i % 2 === 0 ? 'gc-band-white' : 'gc-band-gray');
			i++;
		});
	}

	stripeSections();


	/* ---------------------------------------------------------
	   1 + 3. Header state and back-to-top button
	   --------------------------------------------------------- */
	function updateScrollState() {
		var y = window.pageYOffset || document.documentElement.scrollTop;
		if (header) header.classList.toggle('is-scrolled', y > 10);
		if (backToTop) backToTop.classList.toggle('is-visible', y > 600);
	}


	/* ---------------------------------------------------------
	   2. Scroll-spy: highlight the link for the section in view
	   --------------------------------------------------------- */
	var navLinks = Array.prototype.slice.call(
		document.querySelectorAll('#header .desktop-links a[href^="#"], #menu a[href^="#"], .gc-footer-nav a[href^="#"]')
	);

	// Unique section ids referenced by the navigation, in page order
	var sectionIds = [];
	navLinks.forEach(function (link) {
		var id = link.getAttribute('href').slice(1);
		if (id && id !== 'menu' && sectionIds.indexOf(id) === -1) sectionIds.push(id);
	});

	function visibleSections() {
		return sectionIds
			.map(function (id) { return document.getElementById(id); })
			.filter(function (el) { return el && el.offsetParent !== null; }); // skip hidden sections
	}

	var currentId = null;

	function updateActiveLink() {
		var offset = (header ? header.offsetHeight : 0) + 40;
		var sections = visibleSections();
		var active = null;

		sections.forEach(function (section) {
			if (section.getBoundingClientRect().top - offset <= 0) active = section.id;
		});

		// At the very bottom of the page, the last section is active
		// (short pages can't scroll far enough to reach it otherwise)
		var pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
		if ((window.innerHeight + window.pageYOffset) >= pageHeight - 2 && sections.length) {
			active = sections[sections.length - 1].id;
		}

		// A link that was just clicked wins while the page scrolls to it
		if (clickedId && Date.now() < clickedUntil) {
			active = clickedId;
		}

		setActive(active);
	}

	var clickedId = null;
	var clickedUntil = 0;

	navLinks.forEach(function (link) {
		link.addEventListener('click', function () {
			clickedId = link.getAttribute('href').slice(1);
			clickedUntil = Date.now() + 1200;
			setActive(clickedId);
		});
	});

	function setActive(active) {
		if (active === currentId) return;
		currentId = active;

		navLinks.forEach(function (link) {
			var isActive = active && link.getAttribute('href') === '#' + active;
			link.classList.toggle('is-active', !!isActive);
			if (link.parentElement && link.parentElement.tagName === 'LI') {
				link.parentElement.classList.toggle('is-active', !!isActive);
			}
			if (isActive) link.setAttribute('aria-current', 'location');
			else link.removeAttribute('aria-current');
		});
	}


	var ticking = false;
	function onScroll() {
		// Keep a clicked link highlighted for as long as the smooth scroll is still moving
		if (clickedId && Date.now() < clickedUntil) {
			clickedUntil = Math.max(clickedUntil, Date.now() + 200);
		}
		if (ticking) return;
		ticking = true;
		window.requestAnimationFrame(function () {
			updateScrollState();
			updateActiveLink();
			ticking = false;
		});
	}

	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll);
	window.addEventListener('load', onScroll);
	onScroll();


	/* ---------------------------------------------------------
	   Back to top: move keyboard focus to the top as well
	   --------------------------------------------------------- */
	if (backToTop) {
		backToTop.addEventListener('click', function (event) {
			event.preventDefault();
			var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
			var logo = document.querySelector('#header .logo a');
			if (logo) logo.focus({ preventScroll: true });
		});
	}


	/* ---------------------------------------------------------
	   4. Mobile menu: keep aria-expanded in sync with the panel
	   --------------------------------------------------------- */
	var menu = document.getElementById('menu');
	var menuToggle = document.querySelector('.mobile-menu-toggle');

	if (menu && menuToggle && 'MutationObserver' in window) {
		new MutationObserver(function () {
			menuToggle.setAttribute('aria-expanded', menu.classList.contains('visible') ? 'true' : 'false');
		}).observe(menu, { attributes: true, attributeFilter: ['class'] });
	}


	/* ---------------------------------------------------------
	   5. Speaker pop-up
	   --------------------------------------------------------- */
	var modal = document.getElementById('gc-speaker-modal');

	if (modal) {

		var overlay = modal.querySelector('.gc-speaker-modal-overlay');
		var dialog = modal.querySelector('.gc-speaker-modal-dialog');
		var closeButton = modal.querySelector('.gc-speaker-modal-close');

		var modalImage = document.getElementById('gc-modal-image');
		var modalName = document.getElementById('gc-modal-name');
		var modalTitle = document.getElementById('gc-modal-title');
		var modalSubtitle = document.getElementById('gc-modal-subtitle');
		var modalBio = document.getElementById('gc-modal-bio');

		var lastTrigger = null;

		function openSpeakerModal(speakerId, trigger) {
			var speaker = document.getElementById(speakerId);
			if (!speaker) return;

			lastTrigger = trigger || null;

			modalImage.src = speaker.dataset.image;
			modalImage.alt = speaker.dataset.name;
			modalName.textContent = speaker.dataset.name;
			modalTitle.textContent = speaker.dataset.title;
			modalSubtitle.textContent = speaker.dataset.subtitle;
			modalBio.textContent = speaker.dataset.bio;

			modal.classList.add('is-open');
			modal.setAttribute('aria-hidden', 'false');
			document.body.style.overflow = 'hidden';
			closeButton.focus();
		}

		function closeSpeakerModal() {
			modal.classList.remove('is-open');
			modal.setAttribute('aria-hidden', 'true');
			document.body.style.overflow = '';
			if (lastTrigger) lastTrigger.focus(); // return focus to the card that opened it
		}

		document.querySelectorAll('.gc-speaker-card').forEach(function (card) {
			card.addEventListener('click', function () {
				openSpeakerModal(card.dataset.speaker, card);
			});
		});

		closeButton.addEventListener('click', closeSpeakerModal);
		overlay.addEventListener('click', closeSpeakerModal);

		document.addEventListener('keydown', function (event) {
			if (!modal.classList.contains('is-open')) return;

			if (event.key === 'Escape') {
				closeSpeakerModal();
				return;
			}

			// Keep Tab focus inside the dialog while it is open
			if (event.key === 'Tab') {
				var focusable = dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
				if (!focusable.length) return;
				var first = focusable[0];
				var last = focusable[focusable.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		});
	}

})();
