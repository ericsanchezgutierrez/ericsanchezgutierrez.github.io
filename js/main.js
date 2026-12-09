// Animacions i petits detalls del portafoli.
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Capçalera amb ombra, barra de progrés i botó per tornar a dalt
    var header = document.querySelector(".site-header");
    var progress = document.createElement("div");
    progress.className = "progress-bar";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    var toTop = document.createElement("button");
    toTop.className = "to-top";
    toTop.type = "button";
    toTop.setAttribute("aria-label", "Torna a dalt");
    toTop.textContent = "↑";
    toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    document.body.appendChild(toTop);

    function onScroll() {
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (header) header.classList.toggle("is-scrolled", y > 10);
        progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
        toTop.classList.toggle("is-visible", y > 400);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Els blocs apareixen suaument en fer scroll
    var targets = document.querySelectorAll(".content-section > h2, .content-section > p, .card, .gallery figure, .table-wrap, .social-links li, .contact-form");
    if ("IntersectionObserver" in window && !reduceMotion) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        targets.forEach(function (el, i) {
            el.classList.add("reveal");
            el.style.transitionDelay = (i % 3) * 90 + "ms";
            observer.observe(el);
        });
    }

    // Paraula que canvia a la portada
    var word = document.querySelector(".rotator-word");
    if (word && !reduceMotion) {
        var words = word.dataset.words.split("|");
        var w = 0, c = words[0].length, deleting = true;
        setTimeout(function tick() {
            var current = words[w];
            if (deleting) {
                c--;
                if (c === 0) { deleting = false; w = (w + 1) % words.length; }
            } else {
                c++;
                if (c === words[w].length) { deleting = true; word.textContent = words[w]; return setTimeout(tick, 1800); }
            }
            word.textContent = (deleting ? current : words[w]).slice(0, c);
            setTimeout(tick, deleting ? 45 : 85);
        }, 1800);
    }

    // Visor d'imatges: clic per veure les captures en gran
    var images = document.querySelectorAll(".gallery img, .project-image img");
    if (images.length) {
        var box = document.createElement("div");
        box.className = "lightbox";
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-label", "Imatge ampliada");
        var big = document.createElement("img");
        var caption = document.createElement("p");
        var close = document.createElement("button");
        close.className = "lightbox-close";
        close.type = "button";
        close.setAttribute("aria-label", "Tanca");
        close.textContent = "×";
        box.append(close, big, caption);
        document.body.appendChild(box);

        var lastFocus = null;
        function open(img) {
            lastFocus = document.activeElement;
            big.src = img.src;
            big.alt = img.alt;
            var fig = img.closest("figure");
            var cap = fig && fig.querySelector("figcaption");
            caption.textContent = cap ? cap.textContent : img.alt;
            box.classList.add("is-open");
            close.focus();
        }
        function hide() {
            box.classList.remove("is-open");
            if (lastFocus) lastFocus.focus();
        }
        images.forEach(function (img) {
            img.classList.add("zoomable");
            img.tabIndex = 0;
            img.addEventListener("click", function () { open(img); });
            img.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
            });
        });
        box.addEventListener("click", hide);
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && box.classList.contains("is-open")) hide();
        });
    }
})();
