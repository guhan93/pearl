document.addEventListener('DOMContentLoaded', () => {

    // ===== CUSTOM CURSOR =====
    // The gold dot is a real CSS cursor (see --cursor in style.css), so it never lags.
    // Only the decorative ring is animated here, and it sleeps when the mouse is still.
    const ring = document.getElementById('cursor-ring');
    const interactiveSelector = 'a, button, .service-card, .grid-item, .swiper-slide, input, textarea, select, label.booking-service-item, .service-list li, .lightbox-thumbnail';

    if (ring && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
        let lastFrame = 0, ringRunning = false, ringShown = false;

        const moveRing = (now) => {
            // Time-based easing: same feel on 60Hz and 144Hz, and catches up after a slow frame
            const ease = 1 - Math.exp(-Math.max(now - lastFrame, 1) / 45);
            lastFrame = now;
            ringX += (mouseX - ringX) * ease;
            ringY += (mouseY - ringY) * ease;
            const settled = Math.abs(mouseX - ringX) < 0.1 && Math.abs(mouseY - ringY) < 0.1;
            if (settled) { ringX = mouseX; ringY = mouseY; }
            ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
            ringRunning = !settled;
            if (ringRunning) requestAnimationFrame(moveRing);
        };

        document.addEventListener('mousemove', e => {
            mouseX = e.clientX; mouseY = e.clientY;
            if (!ringShown) {
                ringShown = true;
                ringX = mouseX; ringY = mouseY;
                ring.classList.add('shown');
            }
            if (!ringRunning) {
                ringRunning = true;
                lastFrame = performance.now();
                requestAnimationFrame(moveRing);
            }
        }, { passive: true });

        document.addEventListener('mouseover', e => {
            ring.classList.toggle('hover', Boolean(e.target.closest(interactiveSelector)));
        }, { passive: true });
        document.documentElement.addEventListener('mouseleave', () => {
            ring.classList.remove('shown');
            ringShown = false;
        });
    }

    // ===== CINEMATIC INTRO =====
    // Leaves as soon as the hero video can play, but never before the logo
    // animation has finished and never later than INTRO_MAX on a slow connection
    // (the video's poster image is shown until the video is ready).
    const INTRO_MIN = 2600;
    const INTRO_MAX = 5000;
    const overlay = document.getElementById('intro-overlay');
    const heroVideo = document.getElementById('hero-video-wrap');
    const heroVideoEl = document.getElementById('hero-video');
    const heroContent = document.getElementById('hero-content');
    const scrollInd = document.getElementById('scroll-indicator');
    const mainNavbar = document.getElementById('main-navbar');

    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const heroReady = new Promise(resolve => {
        if (!heroVideoEl || heroVideoEl.readyState >= 3) return resolve();
        heroVideoEl.addEventListener('canplay', resolve, { once: true });
    });

    Promise.all([wait(INTRO_MIN), Promise.race([heroReady, wait(INTRO_MAX)])]).then(() => {
        overlay.classList.add('fade-out');
        document.body.classList.add('intro-done');
        heroVideo.style.opacity = '1';

        setTimeout(() => {
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 400);
        setTimeout(() => {
            mainNavbar.style.opacity = '1';
            mainNavbar.style.pointerEvents = 'auto';
            mainNavbar.style.transition = 'opacity 1s ease, background 0.5s ease, padding 0.5s ease';
        }, 1000);
        setTimeout(() => {
            scrollInd.style.opacity = '1';
            overlay.style.display = 'none';
        }, 1600);
    });

    // ===== LOAD / PLAY MEDIA ONLY WHEN NEEDED =====
    // Background images: fetched shortly before they scroll into view
    const bgObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.style.backgroundImage = `url('${entry.target.dataset.bg}')`;
            obs.unobserve(entry.target);
        });
    }, { rootMargin: '800px 0px' });
    document.querySelectorAll('[data-bg]').forEach(el => bgObs.observe(el));

    // Videos: paused while off screen
    const videoObs = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) target.play().catch(() => {});
            else target.pause();
        });
    });
    document.querySelectorAll('#hero-video, .portfolio-video').forEach(v => videoObs.observe(v));

    // ===== NAVBAR SCROLL + PARALLAX (at most once per frame) =====
    const navbar = document.querySelector('.navbar');
    const parallaxImgs = document.querySelectorAll('.parallax-img');
    let scrollQueued = false;
    window.addEventListener('scroll', () => {
        if (scrollQueued) return;
        scrollQueued = true;
        requestAnimationFrame(() => {
            scrollQueued = false;
            navbar.classList.toggle('scrolled', window.scrollY > 80);
            parallaxImgs.forEach(img => {
                const rect = img.parentElement.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > window.innerHeight) return;
                img.style.transform = `translateY(${-(rect.top * 0.05)}px)`;
            });
        });
    }, { passive: true });

    // ===== SCROLL ANIMATIONS =====
    const animEls = document.querySelectorAll('.fade-up, .fade-left, .fade-right, .scale-in, .stagger-children');
    const scrollObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    animEls.forEach(el => scrollObs.observe(el));

    // ===== SERVICES TOGGLE =====
    const viewGrid = document.getElementById('view-services-btn');
    const exploreBtn = document.getElementById('explore-services-btn');
    const backBtn = document.getElementById('back-to-preview-btn');
    const sPreview = document.getElementById('services-preview');
    const sDynamic = document.getElementById('services');

    const showServices = () => {
        sPreview.classList.add('hidden');
        sDynamic.classList.remove('hidden');
        setTimeout(() => {
            sDynamic.classList.add('visible');
            sDynamic.scrollIntoView({ behavior: 'smooth' });
        }, 50);
    };

    if (viewGrid) viewGrid.addEventListener('click', showServices);
    if (exploreBtn) exploreBtn.addEventListener('click', showServices);

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            sDynamic.classList.add('hidden');
            sDynamic.classList.remove('visible');
            sPreview.classList.remove('hidden');
            setTimeout(() => {
                sPreview.classList.add('visible');
                sPreview.scrollIntoView({ behavior: 'smooth' });
            }, 50);
        });
    }

    // ===== BROCHURE SYNC ENGINE =====
    function updateTabBrochureSyncText(tab) {
        if (!tab) return;
        const p = tab.closest('.service-category');
        if (!p) return;
        const gender = p.id === 'men-services' ? 'gents' : 'ladies';
        let pageNum = tab.dataset.brochurePage;
        if (!pageNum && tab.dataset.img) {
            const match = tab.dataset.img.match(/(gents|ladies)_page_(\d+)\.webp/);
            if (match) pageNum = match[2];
        }
        if (pageNum) {
            const label = gender === 'gents' ? 'Gentlemen' : 'Ladies';
            const launchBtn = document.getElementById('launch-brochure-btn');
            if (launchBtn) {
                launchBtn.innerHTML = `📖 View Printed Brochure (Page ${pageNum} of ${label})`;
            }
        }
    }

    // ===== MAIN TABS =====
    document.querySelectorAll('.main-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.main-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.service-category').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            const targetId = tab.dataset.target;
            const categoryEl = document.getElementById(targetId);
            if (categoryEl) {
                categoryEl.classList.add('active');
                // Sync brochure alert to the newly activated category's active sub-tab
                const activeSubTab = categoryEl.querySelector('.sub-tab.active');
                if (activeSubTab) {
                    updateTabBrochureSyncText(activeSubTab);
                }
            }
        });
    });

    // ===== SUB TABS =====
    document.querySelectorAll('.sub-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const p = tab.closest('.service-category');
            p.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
            p.querySelectorAll('.service-list').forEach(l => l.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.target).classList.add('active');
            
            // Image fade effect
            const img = p.querySelector('.service-image-display img');
            if (img) {
                img.style.opacity = '0';
                setTimeout(() => {
                    img.src = 'assets/img/' + (p.id === 'men-services' ? 'gents/' : 'ladies/') + tab.dataset.img;
                    img.style.opacity = '1';
                }, 300);
            }
            
            // Trigger interactive brochure reader synchronization
            updateTabBrochureSyncText(tab);
        });
    });

    // Initialize brochure tab alert on page load for the active category only
    const initialActiveMainCat = document.querySelector('.service-category.active');
    const initialActiveSubTab = initialActiveMainCat ? initialActiveMainCat.querySelector('.sub-tab.active') : null;
    if (initialActiveSubTab) {
        updateTabBrochureSyncText(initialActiveSubTab);
    }

    // ===== SWIPER =====
    // Guarded: if the CDN script fails, booking and the rest of the page still work
    const portfolioEl = document.querySelector('.portfolio-swiper');
    if (window.Swiper && portfolioEl) {
        const portfolioSwiper = new Swiper(portfolioEl, {
            effect: 'coverflow',
            grabCursor: false,
            centeredSlides: true,
            slidesPerView: 'auto',
            coverflowEffect: { rotate: 12, stretch: 0, depth: 300, modifier: 1, slideShadows: true },
            pagination: { el: '.swiper-pagination', clickable: true },
            loop: true,
            speed: 800,
            autoplay: { delay: 3500, disableOnInteraction: false },
        });
        portfolioSwiper.autoplay.stop();

        // Fetch every slide just before the section is reached, so none appear blank
        new IntersectionObserver((entries, obs) => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            portfolioEl.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
            obs.disconnect();
        }, { rootMargin: '800px 0px' }).observe(portfolioEl);

        // Only animate the slider while it is on screen
        new IntersectionObserver(entries => {
            if (entries[entries.length - 1].isIntersecting) portfolioSwiper.autoplay.start();
            else portfolioSwiper.autoplay.stop();
        }).observe(portfolioEl);
    }

    // ===== BOOKING DRAWER CONTROLLER =====
    const bookingDrawer = document.getElementById('booking-drawer');
    const bookingTriggers = document.querySelectorAll('.book-trigger');
    const drawerCloseBtn = document.getElementById('drawer-close');
    const drawerOverlay = document.getElementById('drawer-overlay');

    if (bookingDrawer) {
        let currentStep = 1;
        let toastTimer = null;

        const panelServices = document.getElementById('booking-panel-services');
        const panelDetails = document.getElementById('booking-panel-details');
        const stepPills = bookingDrawer.querySelectorAll('.drawer-step-pill');
        const nextStepBtn = document.getElementById('booking-next-btn');
        const backStepBtn = document.getElementById('booking-back-btn');
        const confirmBtn = document.getElementById('confirm-booking-btn');
        const editServicesBtn = document.getElementById('edit-services-btn');
        const errorBox = document.getElementById('booking-error');
        const searchInput = document.getElementById('booking-service-search');
        const searchClearBtn = document.getElementById('booking-search-clear');
        const noResultsEl = document.getElementById('booking-no-results');
        const navReserveBtn = document.getElementById('nav-reserve-btn');
        const footerChips = document.getElementById('booking-selected-chips');
        const reviewChips = document.getElementById('booking-review-chips');
        const totalLabelEl = document.getElementById('booking-total-label');
        const slotHintEl = document.getElementById('booking-slot-hint');
        const bookingToast = document.getElementById('booking-toast');
        const toastText = document.getElementById('booking-toast-text');
        const toastViewBtn = document.getElementById('booking-toast-view');

        const genderTabs = bookingDrawer.querySelectorAll('.booking-gender-tabs .gender-tab');
        const bookingLists = bookingDrawer.querySelectorAll('.booking-services-list');
        const bookingCheckboxes = Array.from(bookingDrawer.querySelectorAll('.booking-services-list input[type="checkbox"]'));
        const dateInput = document.getElementById('booking-date');
        const timeSelect = document.getElementById('booking-time');
        const quickDateBtns = bookingDrawer.querySelectorAll('.quick-date-btn');

        // Helper: local YYYY-MM-DD formatting (avoids UTC offset bugs)
        const formatLocalYMD = (d) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };

        const parseLocalYMD = (str) => {
            if (!str) return null;
            const parts = str.split('-').map(Number);
            if (parts.length !== 3 || parts.some(isNaN)) return null;
            return new Date(parts[0], parts[1] - 1, parts[2]);
        };

        const showError = (msg, inputEl) => {
            if (errorBox) {
                errorBox.textContent = msg;
                errorBox.style.display = 'block';
            }
            if (inputEl) {
                inputEl.classList.add('input-invalid');
                inputEl.focus();
            }
        };

        const clearError = () => {
            if (errorBox) {
                errorBox.textContent = '';
                errorBox.style.display = 'none';
            }
            bookingDrawer.querySelectorAll('.input-invalid').forEach(el => el.classList.remove('input-invalid'));
        };

        const showToast = (message) => {
            if (!bookingToast) return;
            if (toastText) toastText.textContent = message;
            bookingToast.classList.add('show');
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(() => bookingToast.classList.remove('show'), 3200);
        };

        const goToStep = (step) => {
            currentStep = step;
            clearError();
            const drawerBody = bookingDrawer.querySelector('.drawer-body');
            if (drawerBody) drawerBody.scrollTop = 0;

            if (step === 1) {
                if (panelServices) panelServices.classList.add('active');
                if (panelDetails) panelDetails.classList.remove('active');
                if (nextStepBtn) nextStepBtn.style.display = 'block';
                if (backStepBtn) backStepBtn.style.display = 'none';
                if (confirmBtn) confirmBtn.style.display = 'none';
                if (footerChips) footerChips.style.display = '';
            } else {
                if (panelServices) panelServices.classList.remove('active');
                if (panelDetails) panelDetails.classList.add('active');
                if (nextStepBtn) nextStepBtn.style.display = 'none';
                if (backStepBtn) backStepBtn.style.display = 'inline-flex';
                if (confirmBtn) confirmBtn.style.display = 'block';
                if (footerChips) footerChips.style.display = 'none';
                updateTimeSlots();
            }

            stepPills.forEach(pill => {
                pill.classList.toggle('active', parseInt(pill.dataset.step, 10) === step);
            });
        };

        const openDrawer = () => {
            bookingDrawer.classList.add('active');
            renderBookingFilters();
            updateBookingSummary();
            goToStep(currentStep);
        };
        const closeDrawer = () => {
            bookingDrawer.classList.remove('active');
            clearError();
        };

        bookingTriggers.forEach(btn => btn.addEventListener('click', openDrawer));
        if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
        if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
        if (toastViewBtn) {
            toastViewBtn.addEventListener('click', () => {
                if (bookingToast) bookingToast.classList.remove('show');
                currentStep = 1;
                openDrawer();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && bookingDrawer.classList.contains('active')) {
                closeDrawer();
            }
        });

        stepPills.forEach(pill => {
            pill.addEventListener('click', () => {
                const targetStep = parseInt(pill.dataset.step, 10);
                if (targetStep === 2 && getSelectedCheckboxes().length === 0) {
                    showError('Please select at least one service before continuing.');
                    return;
                }
                goToStep(targetStep);
            });
        });

        if (nextStepBtn) {
            nextStepBtn.addEventListener('click', () => {
                if (getSelectedCheckboxes().length === 0) {
                    showError('Please select at least one service to continue.');
                    return;
                }
                goToStep(2);
            });
        }
        if (backStepBtn) backStepBtn.addEventListener('click', () => goToStep(1));
        if (editServicesBtn) editServicesBtn.addEventListener('click', () => goToStep(1));

        // Clear inline errors on typing/changing fields
        bookingDrawer.querySelectorAll('#booking-name, #booking-phone, #booking-date, #booking-time').forEach(el => {
            el.addEventListener('input', () => el.classList.remove('input-invalid'));
            el.addEventListener('change', () => {
                el.classList.remove('input-invalid');
                clearError();
            });
        });

        // Smart date initialization + quick picks + smart time slot disabling
        const getTodayYMD = () => formatLocalYMD(new Date());
        const getTomorrowYMD = () => {
            const t = new Date();
            t.setDate(t.getDate() + 1);
            return formatLocalYMD(t);
        };

        const syncQuickDateButtons = () => {
            if (!dateInput) return;
            const val = dateInput.value;
            quickDateBtns.forEach(btn => {
                const target = btn.dataset.offset === '0' ? getTodayYMD() : getTomorrowYMD();
                btn.classList.toggle('active', val === target);
            });
        };

        const updateTimeSlots = () => {
            if (!timeSelect || !dateInput) return;
            const isToday = dateInput.value === getTodayYMD();
            const currentHour = new Date().getHours();
            let availableCount = 0;

            Array.from(timeSelect.options).forEach(opt => {
                if (!opt.value) return;
                const slotHour = parseInt(opt.dataset.hour, 10);
                const isPast = isToday && slotHour <= currentHour;
                opt.disabled = isPast;
                if (!isPast) availableCount++;
            });

            // Reset selected option if it just became disabled
            const selectedOpt = timeSelect.options[timeSelect.selectedIndex];
            if (selectedOpt && selectedOpt.disabled) {
                timeSelect.value = '';
            }

            if (slotHintEl) {
                if (isToday && availableCount === 0) {
                    slotHintEl.textContent = 'Closed for today — pick Tomorrow';
                } else if (isToday) {
                    slotHintEl.textContent = `${availableCount} slot${availableCount === 1 ? '' : 's'} left today`;
                } else {
                    slotHintEl.textContent = 'Open 10 AM – 8 PM';
                }
            }
        };

        if (dateInput) {
            dateInput.min = getTodayYMD();
            dateInput.value = getTodayYMD();
            dateInput.addEventListener('change', () => {
                syncQuickDateButtons();
                updateTimeSlots();
            });
            quickDateBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    dateInput.value = btn.dataset.offset === '0' ? getTodayYMD() : getTomorrowYMD();
                    syncQuickDateButtons();
                    updateTimeSlots();
                    clearError();
                });
            });
            updateTimeSlots();
        }

        // Gender tabs — PRESERVE selections across Gentlemen & Ladies!
        genderTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                genderTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const activeGender = tab.dataset.gender;
                bookingLists.forEach(list => {
                    list.classList.toggle('active', list.id === `booking-services-${activeGender}`);
                });

                renderBookingFilters();
                applyServiceSearch();
                updateFilterBadges();
            });
        });

        // Helper: get active list & selected checkboxes
        const getActiveGender = () => {
            const tab = bookingDrawer.querySelector('.booking-gender-tabs .gender-tab.active');
            return tab ? tab.dataset.gender : 'gentlemen';
        };
        const getActiveList = () => document.getElementById(`booking-services-${getActiveGender()}`);
        const getSelectedCheckboxes = () => bookingCheckboxes.filter(cb => cb.checked);

        // Live search filtering
        const applyServiceSearch = () => {
            const activeList = getActiveList();
            const filtersContainer = document.getElementById('booking-category-filters');
            if (!activeList) return;

            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            if (searchClearBtn) searchClearBtn.style.display = query ? 'block' : 'none';

            const groups = activeList.querySelectorAll('.booking-service-group');

            if (!query) {
                if (filtersContainer) filtersContainer.style.display = 'flex';
                if (noResultsEl) noResultsEl.style.display = 'none';

                const activePill = filtersContainer ? filtersContainer.querySelector('.booking-filter-pill.active') : null;
                const activeIdx = activePill ? parseInt(activePill.dataset.index, 10) : 0;

                groups.forEach((group, idx) => {
                    group.style.display = idx === activeIdx ? 'block' : 'none';
                    group.querySelectorAll('.booking-service-item').forEach(item => {
                        item.style.display = 'flex';
                    });
                });
                return;
            }

            if (filtersContainer) filtersContainer.style.display = 'none';
            let totalMatches = 0;

            groups.forEach(group => {
                let groupMatches = 0;
                const items = group.querySelectorAll('.booking-service-item');
                items.forEach(item => {
                    const text = item.textContent.toLowerCase();
                    const matches = text.includes(query);
                    item.style.display = matches ? 'flex' : 'none';
                    if (matches) {
                        groupMatches++;
                        totalMatches++;
                    }
                });
                group.style.display = groupMatches > 0 ? 'block' : 'none';
            });

            if (noResultsEl) noResultsEl.style.display = totalMatches === 0 ? 'block' : 'none';
        };

        if (searchInput) {
            searchInput.addEventListener('input', applyServiceSearch);
        }
        if (searchClearBtn) {
            searchClearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                applyServiceSearch();
            });
        }

        // Dynamic category filter pills
        function renderBookingFilters() {
            const filtersContainer = document.getElementById('booking-category-filters');
            const activeList = getActiveList();
            if (!filtersContainer || !activeList) return;

            const groups = activeList.querySelectorAll('.booking-service-group');
            filtersContainer.innerHTML = '';

            groups.forEach((group, index) => {
                const h4 = group.querySelector('h4');
                if (!h4) return;
                const pill = document.createElement('button');
                pill.type = 'button';
                pill.className = `booking-filter-pill ${index === 0 ? 'active' : ''}`;
                pill.dataset.index = index;
                pill.innerHTML = `<span>${h4.textContent}</span><span class="selection-badge" style="display:none;">0</span>`;

                pill.addEventListener('click', () => {
                    filtersContainer.querySelectorAll('.booking-filter-pill').forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');
                    activeList.scrollTop = 0;

                    groups.forEach((g, idx) => {
                        g.style.display = idx === index ? 'block' : 'none';
                        if (idx === index) g.style.animation = 'fadeSlideUp 0.3s ease forwards';
                    });
                });

                filtersContainer.appendChild(pill);
            });

            applyServiceSearch();
            updateFilterBadges();
        }

        function updateFilterBadges() {
            const filtersContainer = document.getElementById('booking-category-filters');
            const activeList = getActiveList();
            if (filtersContainer && activeList) {
                const groups = activeList.querySelectorAll('.booking-service-group');
                const pills = filtersContainer.querySelectorAll('.booking-filter-pill');
                groups.forEach((group, index) => {
                    const count = group.querySelectorAll('input[type="checkbox"]:checked').length;
                    const badge = pills[index] ? pills[index].querySelector('.selection-badge') : null;
                    if (badge) {
                        badge.textContent = count;
                        badge.style.display = count > 0 ? 'flex' : 'none';
                    }
                });
            }

            // Update gender tab badges
            ['gentlemen', 'ladies'].forEach(g => {
                const listEl = document.getElementById(`booking-services-${g}`);
                const badgeEl = document.getElementById(`gender-badge-${g}`);
                if (!listEl || !badgeEl) return;
                const count = listEl.querySelectorAll('input[type="checkbox"]:checked').length;
                badgeEl.textContent = count;
                badgeEl.style.display = count > 0 ? 'inline-flex' : 'none';
            });
        }

        // Render removable chips for selected services
        const renderChipsInto = (container, selected, showGenderTag) => {
            if (!container) return;
            container.innerHTML = '';
            selected.forEach(cb => {
                const isLadies = Boolean(cb.closest('#booking-services-ladies'));
                const chip = document.createElement('span');
                chip.className = 'service-chip';
                const tag = showGenderTag ? `<span class="chip-gender">${isLadies ? 'L' : 'G'}</span>` : '';
                chip.innerHTML = `${tag}<span>${cb.dataset.name}</span><button type="button" class="chip-remove" aria-label="Remove ${cb.dataset.name}">&times;</button>`;
                chip.querySelector('.chip-remove').addEventListener('click', () => {
                    cb.checked = false;
                    updateBookingSummary();
                });
                container.appendChild(chip);
            });
        };

        // Click-to-book sync map for Services Menu
        const normalizeServiceName = (str) => (str || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();

        const findMatchingCheckbox = (gender, name, price) => {
            const listEl = document.getElementById(`booking-services-${gender}`);
            if (!listEl) return null;
            const cbs = Array.from(listEl.querySelectorAll('input[type="checkbox"]'));
            const exact = cbs.find(cb => cb.dataset.name.toLowerCase() === name.toLowerCase() && parseInt(cb.dataset.price, 10) === price);
            if (exact) return exact;

            const targetNorm = normalizeServiceName(name);
            const samePrice = cbs.filter(cb => parseInt(cb.dataset.price, 10) === price);
            let best = null;
            let bestScore = -1;
            samePrice.forEach(cb => {
                const cbNorm = normalizeServiceName(cb.dataset.name);
                if (cbNorm === targetNorm) {
                    best = cb;
                    bestScore = 999;
                } else {
                    const targetWords = targetNorm.split(' ').filter(Boolean);
                    const overlap = targetWords.filter(w => cbNorm.includes(w)).length;
                    if (overlap > bestScore) {
                        best = cb;
                        bestScore = overlap;
                    }
                }
            });
            return best || (samePrice.length === 1 ? samePrice[0] : null);
        };

        const menuPairs = [];
        document.querySelectorAll('#men-services .service-list li, #women-services .service-list li').forEach(li => {
            const spans = li.querySelectorAll('span');
            if (spans.length < 2) return;
            const nameText = spans[0].textContent.trim();
            const priceText = spans[1].textContent.trim();
            const priceMatch = priceText.match(/₹([\d,]+)/);
            if (!priceMatch) return;
            const priceNum = parseInt(priceMatch[1].replace(/,/g, ''), 10);
            const gender = li.closest('#men-services') ? 'gentlemen' : 'ladies';
            const matchedCb = findMatchingCheckbox(gender, nameText, priceNum);
            if (!matchedCb) return;

            spans[0].classList.add('service-item-name');
            const rightWrap = document.createElement('div');
            rightWrap.className = 'service-item-right';
            const priceSpan = spans[1];
            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'service-add-btn';
            addBtn.textContent = '+';
            addBtn.title = `Add ${nameText} to reservation`;
            addBtn.setAttribute('aria-label', `Add ${nameText} to reservation`);

            rightWrap.appendChild(priceSpan);
            rightWrap.appendChild(addBtn);
            li.appendChild(rightWrap);

            const toggleService = () => {
                matchedCb.checked = !matchedCb.checked;
                updateBookingSummary();
                if (matchedCb.checked) {
                    showToast(`Added "${matchedCb.dataset.name}"`);
                } else {
                    showToast(`Removed "${matchedCb.dataset.name}"`);
                }
            };

            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleService();
            });
            li.addEventListener('click', toggleService);

            menuPairs.push({ cb: matchedCb, btn: addBtn });
        });

        const syncMenuButtons = () => {
            menuPairs.forEach(({ cb, btn }) => {
                if (cb.checked) {
                    btn.classList.add('added');
                    btn.textContent = '✓';
                } else {
                    btn.classList.remove('added');
                    btn.textContent = '+';
                }
            });
        };

        // Summation, chips, badges, navbar count & menu button sync
        function updateBookingSummary() {
            const countSpan = document.getElementById('selected-count');
            const totalSpan = document.getElementById('booking-total-price');
            const selected = getSelectedCheckboxes();
            let total = 0;
            let hasRange = false;
            let hasMen = false;
            let hasWomen = false;

            selected.forEach(cb => {
                total += parseInt(cb.dataset.price, 10) || 0;
                if (cb.dataset.range) hasRange = true;
                if (cb.closest('#booking-services-ladies')) hasWomen = true;
                else hasMen = true;
            });

            if (countSpan) countSpan.textContent = selected.length;
            if (totalLabelEl) totalLabelEl.textContent = hasRange ? 'Estimated Starting Total:' : 'Estimated Total:';
            if (totalSpan) totalSpan.textContent = `₹${total.toLocaleString('en-IN')}${hasRange ? '+' : ''}`;
            if (navReserveBtn) navReserveBtn.textContent = selected.length > 0 ? `Reserve (${selected.length})` : 'Reserve';

            const showGenderTag = hasMen && hasWomen;
            renderChipsInto(footerChips, selected, showGenderTag);
            renderChipsInto(reviewChips, selected, showGenderTag);

            updateFilterBadges();
            syncMenuButtons();
            if (selected.length > 0) clearError();
        }

        bookingCheckboxes.forEach(cb => {
            cb.addEventListener('change', updateBookingSummary);
        });

        updateBookingSummary();

        // Confirm Reservation via WhatsApp (inline validation, multi-gender aware, notes)
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                clearError();
                const nameInput = document.getElementById('booking-name');
                const phoneInput = document.getElementById('booking-phone');
                const notesInput = document.getElementById('booking-notes');

                const name = nameInput ? nameInput.value.trim() : '';
                const phone = phoneInput ? phoneInput.value.trim() : '';
                const date = dateInput ? dateInput.value : '';
                const time = timeSelect ? timeSelect.value : '';
                const notes = notesInput ? notesInput.value.trim() : '';

                const selected = getSelectedCheckboxes();
                if (selected.length === 0) {
                    goToStep(1);
                    showError('Please select at least one service to proceed.');
                    return;
                }
                if (!name) {
                    showError('Please enter your full name.', nameInput);
                    return;
                }
                const cleanPhone = phone.replace(/\D/g, '');
                if (cleanPhone.length < 10) {
                    showError('Please enter a valid 10-digit phone number.', phoneInput);
                    return;
                }
                if (!date) {
                    showError('Please select your preferred appointment date.', dateInput);
                    return;
                }

                const selectedDate = parseLocalYMD(date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (!selectedDate || selectedDate < today) {
                    showError('Please select today or a future date.', dateInput);
                    return;
                }

                if (!time) {
                    showError('Please select your preferred time slot.', timeSelect);
                    return;
                }

                const d = String(selectedDate.getDate()).padStart(2, '0');
                const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const y = selectedDate.getFullYear();
                const formattedDate = `${d}/${m}/${y}`;

                const menSelected = [];
                const womenSelected = [];
                let totalAmount = 0;
                let hasRange = false;

                selected.forEach(cb => {
                    const price = parseInt(cb.dataset.price, 10) || 0;
                    const priceLabel = cb.dataset.range ? cb.dataset.range : `₹${price.toLocaleString('en-IN')}`;
                    if (cb.dataset.range) hasRange = true;
                    totalAmount += price;
                    const entry = { name: cb.dataset.name, priceLabel };
                    if (cb.closest('#booking-services-ladies')) womenSelected.push(entry);
                    else menSelected.push(entry);
                });

                let msg = `✨ *NEW RESERVATION - PEARL SALON* ✨\n`;
                msg += `----------------------------------\n`;
                msg += `👤 *Name:* ${name}\n`;
                msg += `📞 *Phone:* ${phone}\n`;
                msg += `📅 *Date:* ${formattedDate}\n`;
                msg += `⏰ *Time:* ${time}\n\n`;

                if (menSelected.length > 0 && womenSelected.length > 0) {
                    msg += `💇 *Gentlemen Services:*\n`;
                    menSelected.forEach(srv => { msg += `- ${srv.name} (${srv.priceLabel})\n`; });
                    msg += `\n💇‍♀️ *Ladies Services:*\n`;
                    womenSelected.forEach(srv => { msg += `- ${srv.name} (${srv.priceLabel})\n`; });
                } else if (womenSelected.length > 0) {
                    msg += `💇‍♀️ *Services Selected (Ladies):*\n`;
                    womenSelected.forEach(srv => { msg += `- ${srv.name} (${srv.priceLabel})\n`; });
                } else {
                    msg += `💇 *Services Selected (Gentlemen):*\n`;
                    menSelected.forEach(srv => { msg += `- ${srv.name} (${srv.priceLabel})\n`; });
                }

                if (notes) {
                    msg += `\n📝 *Notes:* ${notes}\n`;
                }

                msg += `\n💰 *${hasRange ? 'Estimated Starting Total' : 'Total Amount'}:* ₹${totalAmount.toLocaleString('en-IN')}${hasRange ? '+' : ''}\n`;
                msg += `----------------------------------\n`;
                msg += `Please confirm my slot. Thank you!`;

                const redirectUrl = `https://api.whatsapp.com/send?phone=919894222089&text=${encodeURIComponent(msg)}`;
                window.open(redirectUrl, '_blank');
            });
        }
    }

    // ===== INTERACTIVE PRINTED BROCHURE VIEWER =====
    const brochureModal = document.getElementById('brochure-modal');
    const launchBrochureBtn = document.getElementById('launch-brochure-btn');
    const brochureCloseBtn = document.getElementById('brochure-close');
    const brochureOverlay = document.getElementById('brochure-overlay');
    const brochureGenderBtns = document.querySelectorAll('.brochure-gender-btn');
    const brochurePrevBtn = document.getElementById('brochure-prev-btn');
    const brochureNextBtn = document.getElementById('brochure-next-btn');
    const brochurePageSlider = document.getElementById('brochure-page-slider');

    if (brochureModal) {
        let currentGender = 'gents'; // 'gents' or 'ladies'
        let currentPage = 1;
        const pageLimits = { gents: 16, ladies: 24 };

        const updateBrochureViewer = () => {
            const brochureImg = document.getElementById('brochure-current-page');
            const pageIndicator = document.getElementById('brochure-page-indicator');
            const max = pageLimits[currentGender];

            // Smooth image transition
            if (brochureImg) {
                brochureImg.style.opacity = '0';
                setTimeout(() => {
                    brochureImg.src = `assets/img/${currentGender}/${currentGender}_page_${currentPage}.webp`;
                    brochureImg.style.opacity = '1';
                }, 150);
            }

            // Sync active gender tabs in header
            brochureGenderBtns.forEach(btn => {
                if (btn.dataset.gender === currentGender) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            // Update page display indicators
            if (pageIndicator) {
                pageIndicator.textContent = `Page ${currentPage} / ${max}`;
            }

            // Update slider value and ceiling bounds
            if (brochurePageSlider) {
                brochurePageSlider.max = max;
                brochurePageSlider.value = currentPage;
            }
        };

        // Open brochure reader centered on active sub-category page automatically
        if (launchBrochureBtn) {
            launchBrochureBtn.addEventListener('click', () => {
                const activeMainTab = document.querySelector('.main-tab.active');
                if (activeMainTab) {
                    const isMen = activeMainTab.dataset.target === 'men-services';
                    currentGender = isMen ? 'gents' : 'ladies';

                    const activeCat = document.getElementById(activeMainTab.dataset.target);
                    const activeSubTab = activeCat ? activeCat.querySelector('.sub-tab.active') : null;
                    if (activeSubTab) {
                        if (activeSubTab.dataset.brochurePage) {
                            currentPage = parseInt(activeSubTab.dataset.brochurePage, 10) || 1;
                        } else {
                            const pageMatch = activeSubTab.dataset.img.match(/_page_(\d+)\.webp/);
                            currentPage = pageMatch ? parseInt(pageMatch[1], 10) : 1;
                        }
                    }
                }
                brochureModal.classList.add('active');
                updateBrochureViewer();
            });
        }

        // Close brochure reader
        const closeBrochureReader = () => brochureModal.classList.remove('active');
        if (brochureCloseBtn) brochureCloseBtn.addEventListener('click', closeBrochureReader);
        if (brochureOverlay) brochureOverlay.addEventListener('click', closeBrochureReader);

        // Header gender tab switching
        brochureGenderBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                currentGender = btn.dataset.gender;
                const limit = pageLimits[currentGender];
                if (currentPage > limit) {
                    currentPage = limit;
                }
                updateBrochureViewer();
            });
        });

        // Navigation controls
        if (brochurePrevBtn) {
            brochurePrevBtn.addEventListener('click', () => {
                currentPage = Math.max(1, currentPage - 1);
                updateBrochureViewer();
            });
        }

        if (brochureNextBtn) {
            brochureNextBtn.addEventListener('click', () => {
                const limit = pageLimits[currentGender];
                currentPage = Math.min(limit, currentPage + 1);
                updateBrochureViewer();
            });
        }

        // Slider control paging
        if (brochurePageSlider) {
            brochurePageSlider.addEventListener('input', (e) => {
                currentPage = parseInt(e.target.value, 10) || 1;
                updateBrochureViewer();
            });
        }
    }

    // ===== IMMERSIVE SPACE GALLERY LIGHTBOX ENGINE =====
    const spaceImages = [
        { src: 'assets/our_space/space_1.webp', thumb: 'assets/our_space/space_1_small.webp', caption: 'Luxurious Styling Stations & Premium Interiors' },
        { src: 'assets/our_space/space_2.webp', thumb: 'assets/our_space/space_2_small.webp', caption: 'Warm Elegance & Bespoke Lighting Design' },
        { src: 'assets/our_space/space_3.webp', thumb: 'assets/our_space/space_3_small.webp', caption: 'Chic Vanity Mirror & Cozy Lounge Styling' },
        { src: 'assets/our_space/space_4.webp', thumb: 'assets/our_space/space_4_small.webp', caption: 'Grand Open-Concept Salon Space & Atmosphere' },
        { src: 'assets/our_space/space_5.webp', thumb: 'assets/our_space/space_5_small.webp', caption: 'Premium Hair Washing & Rejuvenation Area' },
        { src: 'assets/our_space/space_6.webp', thumb: 'assets/our_space/space_6_small.webp', caption: 'Elegant Product Presentation & Shelving' },
        { src: 'assets/our_space/space_7.webp', thumb: 'assets/our_space/space_7_small.webp', caption: 'Polished Grooming Stations & Custom Seating' },
        { src: 'assets/our_space/space_8.webp', thumb: 'assets/our_space/space_8_small.webp', caption: 'Immersive Aesthetic Therapy & Treatment Rooms' }
    ];

    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-current-image');
    const lightboxCap = document.getElementById('lightbox-caption');
    const lightboxIdx = document.getElementById('lightbox-current-index');
    const lightboxTotal = document.getElementById('lightbox-total-count');
    const lightboxThumbs = document.getElementById('lightbox-thumbnails');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxOverlay = document.getElementById('lightbox-overlay');
    const lightboxPrev = document.getElementById('lightbox-prev-btn');
    const lightboxNext = document.getElementById('lightbox-next-btn');

    if (lightbox) {
        let activeIdx = 0;

        // Initialize total count
        if (lightboxTotal) lightboxTotal.textContent = spaceImages.length;

        // Thumbnails are created the first time the lightbox opens
        const buildThumbnails = () => {
            if (!lightboxThumbs || lightboxThumbs.querySelector('.lightbox-thumbnail')) return;
            spaceImages.forEach((imgData, i) => {
                const thumb = document.createElement('div');
                thumb.className = 'lightbox-thumbnail';
                thumb.dataset.index = i;
                thumb.innerHTML = `<img src="${imgData.thumb}" alt="${imgData.caption}">`;
                thumb.addEventListener('click', () => setActiveSlide(i));
                lightboxThumbs.appendChild(thumb);
            });
        };

        const setActiveSlide = (index) => {
            activeIdx = (index + spaceImages.length) % spaceImages.length;

            if (lightboxImg) {
                lightboxImg.classList.remove('loaded');
                setTimeout(() => {
                    lightboxImg.src = spaceImages[activeIdx].src;
                    lightboxImg.alt = spaceImages[activeIdx].caption;
                    lightboxImg.classList.add('loaded');
                }, 150);
            }

            if (lightboxCap) {
                lightboxCap.textContent = spaceImages[activeIdx].caption;
            }

            if (lightboxIdx) {
                lightboxIdx.textContent = activeIdx + 1;
            }

            // Highlight active thumbnail
            if (lightboxThumbs) {
                lightboxThumbs.querySelectorAll('.lightbox-thumbnail').forEach((t, i) => {
                    if (i === activeIdx) {
                        t.classList.add('active');
                        // Center thumbnail in horizontal view
                        t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                    } else {
                        t.classList.remove('active');
                    }
                });
            }
        };

        const openLightbox = (index) => {
            buildThumbnails();
            lightbox.classList.add('active');
            setActiveSlide(index);
        };

        const closeLightbox = () => {
            lightbox.classList.remove('active');
        };

        // Attach clicks to our grid elements
        document.querySelectorAll('.editorial-grid .grid-item').forEach(item => {
            item.addEventListener('click', () => {
                const idx = parseInt(item.dataset.index, 10) || 0;
                openLightbox(idx);
            });
        });

        // Close triggers
        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxOverlay) lightboxOverlay.addEventListener('click', closeLightbox);

        // Arrows navigation
        if (lightboxPrev) {
            lightboxPrev.addEventListener('click', () => setActiveSlide(activeIdx - 1));
        }
        if (lightboxNext) {
            lightboxNext.addEventListener('click', () => setActiveSlide(activeIdx + 1));
        }

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'ArrowRight') {
                setActiveSlide(activeIdx + 1);
            } else if (e.key === 'ArrowLeft') {
                setActiveSlide(activeIdx - 1);
            } else if (e.key === 'Escape') {
                closeLightbox();
            }
        });
    }
});
