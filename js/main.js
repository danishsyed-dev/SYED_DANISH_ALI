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
    initCertificateSlider();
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

/* ============================================
   CERTIFICATES DATA & VERIFICATION LINKS
   ============================================ */

const CERTIFICATES_DATA = [
    {
        id: 1,
        title: "Becoming an SAP Data Architect - Course Completion",
        issuer: "SAP Learning",
        badge: "SAP LEARNING",
        date: "June 2026",
        url: "https://badger.learning.sap.com/verify/xokek-comov-didum-mefub-hanag",
        description: "Database Architecture, Applications Architecture, Business Architecture.",
        image: "certificates/1.pdf"
    },
    {
        id: 2,
        title: "Google AI Professional Certificate",
        issuer: "Google AI, Coursera",
        badge: "GOOGLE AI",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/specialization/certificate/VGX3W6HNDYT4",
        description: "Visual Storytelling, Business Communication, AI literacy, Prompt Patterns, Data Visualization, Research, Machine Learning, Brainstorming, Responsible AI, Data Wrangling, Artificial Intelligence, Presentations.",
        image: "certificates/2.pdf"
    },
    {
        id: 3,
        title: "AI Fundamentals",
        issuer: "Google AI & Coursera",
        badge: "GOOGLE AI",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/certificate/WHNXD0SJMWAI",
        description: "Google Workspace, Prompt Patterns, Model Evaluation, Generative AI, Artificial Intelligence.",
        image:"certificates/3.pdf"
    },
    {
        id: 4,
        title: "Mathematics for Machine Learning",
        issuer: "Imperial College London & Coursera",
        badge: "IMPERIAL COLLEGE",
        date: "2023",
        url: "https://www.coursera.org/account/accomplishments/certificate/SF8H32HC9W7L",
        description: "Linear Algebra, Multivariate Calculus, PCA, and Dimensionality Reduction for ML Algorithms.",
        image: "certificates/4.png"
    },
    {
        id: 5,
        title: "AI for App Building",
        issuer: "Google AI & Coursera",
        badge: "GOOGLE AI",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/certificate/DXGELBCPOGYD",
        description: "Applying ML to product strategies, technical feasibility, AI ethics, and data pipeline scoping.",
        image: "certificates/5.png"
    },
    {
        id: 6,
        title: "AI for Brainstorming and Planning",
        issuer: "Google AI & Coursera",
        badge: "GOOGLE VERIFIED",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/certificate/NSIUNQRUGD7K",
        description: "Building computer vision models, NLP tokenization, and time series forecasting with TensorFlow 2.x.",
        image: "certificates/6.png"
    },
    {
        id: 7,
        title: "AI for Research and Insights",
        issuer: "Google AI & Coursera",
        badge: "GOOGLE VERIFIED",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/certificate/3EHLQ0YKEPGN",
        description: "Prompt Engineering, Transformer models, Fine-tuning, RAG architectures, and AI API deployment.",
        image: "certificates/7.png"
    },
    {
        id: 8,
        title: "Google AI Writting and Communication",
        issuer: "Google & Coursera",
        badge: "GOOGLE VERIFIED",
        date: "May 2026",
        url: "https://www.coursera.org/account/accomplishments/certificate/14Q873RG459I",
        description: "Data cleansing, R programming, Tableau visualization, SQL database querying, and data storytelling.",
        image: "certificates/8.png"
    },
    {
        id: 9,
        title: "AI Essentials",
        issuer: "Google AI & Coursera",
        badge: "GOOGLE VERIFIED",
        date: "August 2025",
        url: "https://www.coursera.org/account/accomplishments/verify/4YJH8EI16MBX",
        description: "Applying ML to clinical patient data, diagnostic risk modeling, and electronic health record evaluation.",
        image: "certificates/9.png"
    },
];

/* ============================================
   CERTIFICATE SLIDER (Link & File Dual Support)
   ============================================ */

function initCertificateSlider() {
    const displayContainer = document.getElementById('certDisplay');
    const prevBtn = document.querySelector('.cert-btn.prev-btn') || document.getElementById('prevCert');
    const nextBtn = document.querySelector('.cert-btn.next-btn') || document.getElementById('nextCert');
    const currentCertEl = document.getElementById('currentCert');
    const totalCertEl = document.getElementById('totalCert');
    const dotsContainer = document.getElementById('certDots');
    const openCertBtn = document.getElementById('openCertBtn');
    const activeTitleEl = document.getElementById('certActiveTitle');
    const activeBadgeEl = document.getElementById('certActiveBadge');

    if (!displayContainer) return;

    const totalCertificates = CERTIFICATES_DATA.length;
    let currentIndex = 0;

    function buildDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalCertificates; i++) {
            const dot = document.createElement('button');
            dot.className = 'certificate-dot' + (i === currentIndex ? ' active' : '');
            dot.setAttribute('aria-label', `Go to certificate ${i + 1}`);
            dot.addEventListener('click', () => {
                showSlide(i);
            });
            dotsContainer.appendChild(dot);
        }
    }

    function renderActiveSlide(index) {
        const item = CERTIFICATES_DATA[index] || {
            num: index + 1,
            title: `Professional Certificate #${index + 1}`,
            issuer: "Coursera / Verified Credential",
            badge: "COURSERA VERIFIED",
            date: "2026",
            url: "https://coursera.org",
            description: "Verified professional credential and specialized coursework completion.",
        };

        const num = index + 1;
        const certBase = `certificates/${num}`;

        // Clear previous content
        displayContainer.innerHTML = '';

        // Update external controls immediately
        if (openCertBtn) {
            openCertBtn.setAttribute('href', item.url);
            openCertBtn.innerHTML = `<span class="material-symbols-outlined text-sm">verified</span> Verify Link ↗`;
        }
        if (activeTitleEl) activeTitleEl.textContent = item.title;
        if (activeBadgeEl) activeBadgeEl.textContent = item.badge;

        // Helper: render the verification URL in an iframe (same look as local PDF)
        function renderUrlEmbed() {
            displayContainer.innerHTML = `
                <div class="w-full h-full flex flex-col" style="min-height:550px;">
                    <iframe src="${item.url}" class="w-full border-none flex-grow" style="min-height:520px;" title="${item.title}" sandbox="allow-scripts allow-same-origin allow-popups"></iframe>
                    <div class="flex justify-between items-center px-4 py-2 bg-parchment border-t-2 border-black/10">
                        <span class="font-mono text-[10px] text-black/50 font-bold uppercase">${item.badge} &bull; ${item.issuer}</span>
                        <a href="${item.url}" target="_blank" class="font-mono text-[11px] font-bold text-accent-orange hover:underline flex items-center gap-1 cursor-pointer">
                            Can't see it? Open directly ↗
                        </a>
                    </div>
                </div>
            `;
        }

        // Try files in order: PDF → PNG → JPG → embed verification URL
        const pdfUrl = `${certBase}.pdf`;
        const pngUrl = `${certBase}.png`;
        const jpgUrl = `${certBase}.jpg`;

        // Use fetch HEAD to check if local PDF exists, then render via iframe
        fetch(pdfUrl, { method: 'HEAD' })
            .then(res => {
                if (res.ok) {
                    // Local PDF exists — render with iframe, FitPage to show full document
                    displayContainer.innerHTML = `<iframe src="${pdfUrl}#toolbar=0&navpanes=0&view=FitV" class="w-full h-full border-none" style="min-height:550px;" title="${item.title}"></iframe>`;
                } else {
                    throw new Error('No PDF');
                }
            })
            .catch(() => {
                // No local PDF — try PNG
                const img = new Image();
                img.onload = () => {
                    img.className = 'w-full h-full object-contain mx-auto';
                    img.style.maxHeight = '550px';
                    img.alt = item.title;
                    displayContainer.innerHTML = '';
                    displayContainer.appendChild(img);
                };
                img.onerror = () => {
                    // No PNG — try JPG
                    const img2 = new Image();
                    img2.onload = () => {
                        img2.className = 'w-full h-full object-contain mx-auto';
                        img2.style.maxHeight = '550px';
                        img2.alt = item.title;
                        displayContainer.innerHTML = '';
                        displayContainer.appendChild(img2);
                    };
                    img2.onerror = () => {
                        // No local file — embed the verification URL directly
                        renderUrlEmbed();
                    };
                    img2.src = jpgUrl;
                };
                img.src = pngUrl;
            });
    }

    function showSlide(index) {
        if (index < 0) {
            currentIndex = totalCertificates - 1;
        } else if (index >= totalCertificates) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }

        renderActiveSlide(currentIndex);

        if (currentCertEl) currentCertEl.textContent = currentIndex + 1;
        if (totalCertEl) totalCertEl.textContent = totalCertificates;

        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.certificate-dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
            });
        }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

    // Keyboard navigation when certifications section is in viewport
    document.addEventListener('keydown', (e) => {
        const certSection = document.getElementById('certifications');
        if (!certSection) return;
        const rect = certSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
            if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
        }
    });

    // Touch swipe support
    let touchStartX = 0;
    const sliderBox = document.querySelector('.certificate-slider');
    if (sliderBox) {
        sliderBox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        sliderBox.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 40) {
                if (diff > 0) {
                    showSlide(currentIndex + 1);
                } else {
                    showSlide(currentIndex - 1);
                }
            }
        }, { passive: true });
    }

    showSlide(0);
    buildDots();
}
