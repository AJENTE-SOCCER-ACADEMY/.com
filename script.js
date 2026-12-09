(function () {
    "use strict";

    var header = document.getElementById("siteHeader");

    if (header) {
        var onScroll = function () {
            window.scrollY > 24
                ? header.classList.add("is-scrolled")
                : header.classList.remove("is-scrolled");
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    var burger = document.getElementById("burger");
    var nav = document.getElementById("primaryNav");

    function closeNav() {
        !nav || !burger || (
            nav.classList.remove("is-open"),
            burger.setAttribute("aria-expanded", "false"),
            burger.setAttribute("aria-label", "Open menu")
        );
    }

    burger && nav && (
        burger.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");

            burger.setAttribute("aria-expanded", open ? "true" : "false");
            burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        }),

        nav.addEventListener("click", function (e) {
            e.target.closest("a") && closeNav();
        }),

        document.addEventListener("keydown", function (e) {
            e.key === "Escape" && closeNav();
        }),

        window.addEventListener("resize", function () {
            window.innerWidth > 860 && closeNav();
        })
    );

    var grid = document.getElementById("gallery-grid");
    var lightbox = document.getElementById("lightbox");
    var lbImage = document.getElementById("lbImage");
    var lbCaption = document.getElementById("lbCaption");
    var lbClose = document.getElementById("lbClose");
    var lbPrev = document.getElementById("lbPrev");
    var lbNext = document.getElementById("lbNext");

    if (grid && lightbox && lbImage) {
        let render = function (i) {
            if (shots.length) {
                index = (i + shots.length) % shots.length;

                var btn = shots[index];
                var full = btn.getAttribute("data-full");
                var cap = btn.getAttribute("data-caption") || "";

                lbImage.src = full;
                lbImage.alt = cap;

                lbCaption && (lbCaption.textContent = cap);
            }
        };

        var openAt = function (i) {
            lastFocused = document.activeElement;
            render(i);
            lightbox.hidden = false;
            document.body.style.overflow = "hidden";
            lbClose && lbClose.focus();
        };

        var closeLb = function () {
            lightbox.hidden = true;
            document.body.style.overflow = "";
            lbImage.src = "";

            lastFocused &&
                typeof lastFocused.focus == "function" &&
                lastFocused.focus();
        };

        var shots = Array.prototype.slice.call(
            grid.querySelectorAll(".shot")
        );

        var index = 0;
        var lastFocused = null;

        shots.forEach(function (btn, i) {
            btn.addEventListener("click", function () {
                openAt(i);
            });
        });

        lbClose && lbClose.addEventListener("click", closeLb);

        lbPrev && lbPrev.addEventListener("click", function () {
            render(index - 1);
        });

        lbNext && lbNext.addEventListener("click", function () {
            render(index + 1);
        });

        lightbox.addEventListener("click", function (e) {
            e.target === lightbox && closeLb();
        });

        document.addEventListener("keydown", function (e) {
            if (!lightbox.hidden) {
                if (e.key === "Escape") {
                    closeLb();
                    return;
                }

                if (e.key === "ArrowLeft") {
                    render(index - 1);
                    return;
                }

                if (e.key === "ArrowRight") {
                    render(index + 1);
                    return;
                }

                if (e.key === "Tab") {
                    var focusables = [lbClose, lbPrev, lbNext].filter(Boolean);

                    if (!focusables.length) return;

                    var first = focusables[0];
                    var last = focusables[focusables.length - 1];

                    e.shiftKey && document.activeElement === first
                        ? (e.preventDefault(), last.focus())
                        : !e.shiftKey && document.activeElement === last &&
                          (e.preventDefault(), first.focus());
                }
            }
        });

        var touchX = null;

        lightbox.addEventListener("touchstart", function (e) {
            e.touches.length === 1 &&
                (touchX = e.touches[0].clientX);
        }, { passive: true });

        lightbox.addEventListener("touchend", function (e) {
            if (touchX !== null) {
                var dx = e.changedTouches[0].clientX - touchX;

                Math.abs(dx) > 50 && render(index + (dx < 0 ? 1 : -1));

                touchX = null;
            }
        }, { passive: true });
    }

    var form = document.getElementById("applyForm");
    var status = document.getElementById("formStatus");
    var WHATSAPP_NUMBER = "256742777374";

    function setError(field, message) {
        var wrap = field.closest(".field");
        var err = wrap ? wrap.querySelector(".err") : null;

        wrap && wrap.classList.toggle("has-error", !!message);

        err && (err.textContent = message || "");

        field.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validate() {
        var ok = true;
        var firstBad = null;

        var name = document.getElementById("playerName");
        var age = document.getElementById("playerAge");
        var loc = document.getElementById("location");
        var guardian = document.getElementById("guardian");
        var phone = document.getElementById("phone");

        !name.value.trim() || name.value.trim().length < 2
            ? (
                setError(name, "Please enter the player’s full name."),
                ok = false,
                firstBad = firstBad || name
            )
            : setError(name, "");

        var ageNum = parseInt(age.value, 10);

        !age.value.trim() || isNaN(ageNum) || ageNum < 4 || ageNum > 15
            ? (
                setError(age, "Please enter an age between 4 and 15."),
                ok = false,
                firstBad = firstBad || age
            )
            : setError(age, "");

        loc.value
            ? setError(loc, "")
            : (
                setError(loc, "Please choose an academy."),
                ok = false,
                firstBad = firstBad || loc
            );

        !guardian.value.trim() || guardian.value.trim().length < 2
            ? (
                setError(guardian, "Please enter the parent or guardian’s name."),
                ok = false,
                firstBad = firstBad || guardian
            )
            : setError(guardian, "");

        var digits = phone.value.replace(/[^\d]/g, "");

        return digits.length < 7
            ? (
                setError(phone, "Please enter a contact phone number."),
                ok = false,
                firstBad = firstBad || phone
            )
            : setError(phone, ""),
            firstBad && firstBad.focus(),
            ok;
    }

    form && (
        form.addEventListener("input", function (e) {
            var t = e.target;

            t && t.closest &&
                t.closest(".field") &&
                t.closest(".field").classList.contains("has-error") &&
                setError(t, "");
        }),

        form.addEventListener("submit", function (e) {
            if (
                e.preventDefault(),
                status && (status.textContent = ""),
                !validate()
            ) {
                status && (
                    status.style.color = "#C0392B",
                    status.textContent = "Please check the highlighted fields."
                );

                return;
            }

            var get = function (id) {
                var el = document.getElementById(id);
                return el ? el.value.trim() : "";
            };

            var lines = [
                "AJENTE SOCCER ACADEMY — APPLICATION",
                "",
                "Player: " + get("playerName"),
                "Age: " + get("playerAge"),
                "Academy: " + get("location"),
                "Position: " + (get("position") || "Not sure yet"),
                "Experience: " + (get("experience") || "Not specified"),
                "",
                "Parent / guardian: " + get("guardian"),
                "Phone: " + get("phone")
            ];

            var notes = get("notes");

            notes && lines.push("", "Notes: " + notes);

            var text = lines.join(`
`);

            var url = "https://wa.me/" + WHATSAPP_NUMBER +
                "?text=" + encodeURIComponent(text);

            window.open(url, "_blank", "noopener");

            status && (
                status.style.color = "#1E7A46",
                status.textContent =
                    "WhatsApp is opening with your application ready to send. Press send there to reach the academy."
            );
        })
    );

    var yearEl = document.getElementById("year");

    yearEl && (
        yearEl.textContent = String(new Date().getFullYear())
    );

})();