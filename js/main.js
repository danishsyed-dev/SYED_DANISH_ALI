/* ============================================
   PORTFOLIO WEBSITE - MAIN JAVASCRIPT
   Author: Syed Danish Ali
   Description: Interactive functionality for portfolio
   ============================================ */

/**
 * Initialize all functionality when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initResumeModal();
    initMobileMenu();
    initProjectFilters();
    initViewToggle();
    initProjectCarousel();
});

/* ============================================
   SMOOTH SCROLL NAVIGATION
   ============================================ */

function initSmoothScroll() {
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/* ============================================
   RESUME MODAL
   ============================================ */

function initResumeModal() {
    const resumeModal = document.getElementById('resumeModal');
    const openModalBtn = document.getElementById('openResumeModal');
    const closeModalBtn = document.getElementById('closeResumeModal');

    if (!resumeModal || !openModalBtn || !closeModalBtn) {
        console.warn('Resume modal elements not found');
        return;
    }

    openModalBtn.addEventListener('click', () => openModal(resumeModal));
    closeModalBtn.addEventListener('click', () => closeModal(resumeModal));

    resumeModal.addEventListener('click', (e) => {
        if (e.target === resumeModal) closeModal(resumeModal);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && resumeModal.classList.contains('active')) {
            closeModal(resumeModal);
        }
    });
}

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

/* ============================================
   PAGE LOAD
   ============================================ */

window.onload = () => {
    window.scrollTo(0, 0);
};

/* ============================================
   PROJECT CATEGORY FILTERS
   ============================================ */

function initProjectFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterTabs.length || !projectCards.length) return;

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Active tab state
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filterValue = tab.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('is-hidden');
                } else {
                    card.classList.add('is-hidden');
                }
            });

            // Trigger carousel recalculation
            if (typeof window.updateProjectCarousel === 'function') {
                window.updateProjectCarousel();
            }
        });
    });
}

/* ============================================
   VIEW MODE TOGGLE (Grid vs Carousel)
   ============================================ */

function initViewToggle() {
    const viewGridBtn = document.getElementById('viewGridBtn');
    const viewCarouselBtn = document.getElementById('viewCarouselBtn');
    const showcaseContainer = document.getElementById('projectsShowcaseContainer');

    if (!viewGridBtn || !viewCarouselBtn || !showcaseContainer) return;

    viewGridBtn.addEventListener('click', () => {
        viewGridBtn.classList.add('active-view');
        viewCarouselBtn.classList.remove('active-view');
        showcaseContainer.classList.add('grid-view-mode');
    });

    viewCarouselBtn.addEventListener('click', () => {
        viewCarouselBtn.classList.add('active-view');
        viewGridBtn.classList.remove('active-view');
        showcaseContainer.classList.remove('grid-view-mode');

        if (typeof window.updateProjectCarousel === 'function') {
            window.updateProjectCarousel();
        }
    });
}

/* ============================================
   PROJECT CAROUSEL
   Shows 3 cards/page (desktop), 2 (tablet), 1 (mobile)
   Supports filtering, arrows, dots, keyboard, touch
   ============================================ */

function initProjectCarousel() {
    const viewport = document.getElementById('carouselViewport');
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevProject');
    const nextBtn = document.getElementById('nextProject');
    const pageCurrentEl = document.getElementById('carouselPageCurrent');
    const pageTotalEl = document.getElementById('carouselPageTotal');
    const dotsContainer = document.getElementById('carouselDots');

    if (!viewport || !track) return;

    let currentPage = 0;

    function getVisibleCards() {
        return Array.from(track.querySelectorAll('.project-card:not(.is-hidden)'));
    }

    function getPerPage() {
        if (window.innerWidth >= 1280) return 3;
        if (window.innerWidth >= 768) return 2;
        return 1;
    }

    function getGap() {
        const computed = window.getComputedStyle(track);
        const gap = parseFloat(computed.columnGap || computed.gap || '40');
        return Number.isFinite(gap) ? gap : 40;
    }

    function getTotalPages() {
        const visible = getVisibleCards();
        if (visible.length === 0) return 1;
        return Math.ceil(visible.length / getPerPage());
    }

    function getCardWidth() {
        const perPage = getPerPage();
        const gap = getGap();
        return (viewport.offsetWidth - gap * (perPage - 1)) / perPage;
    }

    function buildDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        const total = getTotalPages();

        if (total <= 1) {
            dotsContainer.style.display = 'none';
            return;
        } else {
            dotsContainer.style.display = 'flex';
        }

        for (let i = 0; i < total; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot' + (i === currentPage ? ' active' : '');
            dot.setAttribute('aria-label', 'Go to page ' + (i + 1));
            dot.addEventListener('click', () => {
                currentPage = i;
                render();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function render() {
        const visibleCards = getVisibleCards();
        const cardWidth = getCardWidth();
        const perPage = getPerPage();
        const gap = getGap();
        const totalPages = getTotalPages();

        // Clamp page
        currentPage = Math.max(0, Math.min(currentPage, totalPages - 1));

        // Size all cards to fit viewport
        const allCards = Array.from(track.querySelectorAll('.project-card'));
        allCards.forEach(card => {
            card.style.width = cardWidth + 'px';
            card.style.minWidth = cardWidth + 'px';
        });

        // Slide track via transform (GPU-accelerated)
        const firstCardIndex = currentPage * perPage;
        const offset = firstCardIndex * (cardWidth + gap);
        track.style.transform = 'translateX(-' + offset + 'px)';

        // Update counter
        if (pageCurrentEl) pageCurrentEl.textContent = visibleCards.length > 0 ? currentPage + 1 : 0;
        if (pageTotalEl) pageTotalEl.textContent = totalPages;

        // Update arrow states
        if (prevBtn) prevBtn.disabled = currentPage === 0;
        if (nextBtn) nextBtn.disabled = currentPage === totalPages - 1 || visibleCards.length === 0;

        // Update dots
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.carousel-dot');
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentPage);
            });
        }
    }

    // Export update function for filter tab events
    window.updateProjectCarousel = () => {
        currentPage = 0;
        buildDots();
        render();
    };

    // Arrow handlers
    if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; render(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; render(); });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        const section = document.getElementById('projects');
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (!inView) return;

        if (e.key === 'ArrowLeft') {
            currentPage = Math.max(0, currentPage - 1);
            render();
        }
        if (e.key === 'ArrowRight') {
            currentPage = Math.min(getTotalPages() - 1, currentPage + 1);
            render();
        }
    });

    // Touch swipe support
    let touchStartX = 0;
    viewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                currentPage = Math.min(getTotalPages() - 1, currentPage + 1);
            } else {
                currentPage = Math.max(0, currentPage - 1);
            }
            render();
        }
    }, { passive: true });

    // Resize handler (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            buildDots();
            render();
        }, 150);
    });

    // Initial render
    buildDots();
    render();
}

/* ============================================
   MOBILE MENU
   ============================================ */

function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const menuIcon = document.getElementById('mobileMenuIcon');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    const resumeBtnMobile = document.getElementById('openResumeModalMobile');
    const resumeModal = document.getElementById('resumeModal');

    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        menuIcon.textContent = mobileMenu.classList.contains('hidden') ? 'menu' : 'close';
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            menuIcon.textContent = 'menu';
        });
    });

    if (resumeBtnMobile && resumeModal) {
        resumeBtnMobile.addEventListener('click', () => {
            openModal(resumeModal);
            mobileMenu.classList.add('hidden');
            menuIcon.textContent = 'menu';
        });
    }
}

