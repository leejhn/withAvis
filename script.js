document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ── 1. Auto-Rolling 1280x800 Product Screenshot Carousel (glean-bot pattern + Topic Tabs + Lightbox) ──
    const carousel = document.getElementById('screenshotCarousel');
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsWrap = document.getElementById('carouselDots');
    const topicsWrap = document.getElementById('carouselTopics');
    const counter = document.getElementById('carouselCounter');
    const caption = document.getElementById('carouselCaption');

    const lightbox = document.getElementById('carouselLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    if (carousel && track) {
        const slides = Array.from(track.querySelectorAll('.screenshot-slide'));
        const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.carousel-dot')) : [];
        const topicBtns = topicsWrap ? Array.from(topicsWrap.querySelectorAll('.carousel-topic-btn')) : [];
        const total = slides.length;

        if (total > 0) {
            const AUTO_INTERVAL_MS = 4500;
            const reduceMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
            let currentIndex = 0;
            let timerId = null;
            let touchStartX = null;
            let touchStartY = null;

            const render = () => {
                track.style.transform = `translateX(-${currentIndex * 100}%)`;

                dots.forEach((dot, idx) => {
                    const isActive = idx === currentIndex;
                    dot.classList.toggle('active', isActive);
                    if (isActive) {
                        dot.setAttribute('aria-current', 'true');
                    } else {
                        dot.removeAttribute('aria-current');
                    }
                });

                topicBtns.forEach((btn, idx) => {
                    const isActive = idx === currentIndex;
                    btn.classList.toggle('active', isActive);
                    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
                });

                if (counter) {
                    counter.textContent = `${currentIndex + 1} / ${total}`;
                }
                if (caption) {
                    const text = slides[currentIndex]?.getAttribute('data-caption') ?? '';
                    caption.textContent = text;
                }
            };

            const goTo = (index = 0) => {
                currentIndex = ((index % total) + total) % total;
                render();
            };

            const stopAuto = () => {
                if (timerId !== null) {
                    clearInterval(timerId);
                    timerId = null;
                }
            };

            const startAuto = () => {
                if (reduceMotion || document.hidden || total <= 1 || lightbox?.classList.contains('open')) return;
                stopAuto();
                timerId = setInterval(() => goTo(currentIndex + 1), AUTO_INTERVAL_MS);
            };

            const resetAuto = () => {
                stopAuto();
                startAuto();
            };

            prevBtn?.addEventListener('click', () => {
                goTo(currentIndex - 1);
                resetAuto();
            });

            nextBtn?.addEventListener('click', () => {
                goTo(currentIndex + 1);
                resetAuto();
            });

            dots.forEach((dot) => {
                dot.addEventListener('click', () => {
                    const idx = Number(dot.getAttribute('data-index') ?? 0);
                    if (!Number.isNaN(idx)) {
                        goTo(idx);
                        resetAuto();
                    }
                });
            });

            topicBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.getAttribute('data-index') ?? 0);
                    if (!Number.isNaN(idx)) {
                        goTo(idx);
                        resetAuto();
                    }
                });
            });

            carousel.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    goTo(currentIndex - 1);
                    resetAuto();
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    goTo(currentIndex + 1);
                    resetAuto();
                }
            });

            carousel.addEventListener('mouseenter', stopAuto);
            carousel.addEventListener('mouseleave', startAuto);
            carousel.addEventListener('focusin', stopAuto);
            carousel.addEventListener('focusout', (e) => {
                if (!carousel.contains(e.relatedTarget)) startAuto();
            });

            carousel.addEventListener('touchstart', (e) => {
                if (e.touches.length !== 1) return;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                stopAuto();
            }, { passive: true });

            carousel.addEventListener('touchend', (e) => {
                if (touchStartX === null || touchStartY === null || e.changedTouches.length === 0) {
                    startAuto();
                    return;
                }
                const dx = e.changedTouches[0].clientX - touchStartX;
                const dy = e.changedTouches[0].clientY - touchStartY;
                touchStartX = null;
                touchStartY = null;
                if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
                    goTo(dx < 0 ? currentIndex + 1 : currentIndex - 1);
                }
                startAuto();
            }, { passive: true });

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    stopAuto();
                } else {
                    startAuto();
                }
            });

            // Click slide image to inspect full 1280x800 resolution in Water Glass Lightbox
            if (lightbox && lightboxImg) {
                const openLightbox = (slideEl) => {
                    const imgEl = slideEl?.querySelector('img');
                    if (!imgEl) return;
                    lightboxImg.src = imgEl.getAttribute('src') ?? '';
                    lightboxImg.alt = imgEl.getAttribute('alt') ?? '';
                    if (lightboxCaption) {
                        lightboxCaption.textContent = slideEl?.getAttribute('data-caption') ?? '';
                    }
                    lightbox.classList.add('open');
                    lightbox.setAttribute('aria-hidden', 'false');
                    stopAuto();
                };

                const closeLightbox = () => {
                    lightbox.classList.remove('open');
                    lightbox.setAttribute('aria-hidden', 'true');
                    startAuto();
                };

                slides.forEach((slideEl) => {
                    const imgEl = slideEl.querySelector('.screenshot-slide-img');
                    imgEl?.addEventListener('click', () => openLightbox(slideEl));
                });

                lightboxClose?.addEventListener('click', closeLightbox);
                lightbox.addEventListener('click', (e) => {
                    if (e.target === lightbox) closeLightbox();
                });
                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
                        closeLightbox();
                    }
                });
            }

            render();
            startAuto();
        }
    }

    // ── 2. API Key Maker Selector Tabs ──
    const makerTabs = document.querySelectorAll('.maker-tab-btn');
    const makerPanels = document.querySelectorAll('.maker-panel');
    makerTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const maker = tab.getAttribute('data-maker') ?? '';
            makerTabs.forEach((t) => t.classList.remove('active'));
            makerPanels.forEach((p) => p.classList.remove('active'));

            tab.classList.add('active');
            const targetPanel = document.getElementById(`panel-${maker}`);
            targetPanel?.classList.add('active');
        });
    });

    // ── 3. Smooth Scroll for In-Page Hash Links ──
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href') ?? '';
            if (!targetId || targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});
