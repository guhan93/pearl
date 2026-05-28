document.addEventListener('DOMContentLoaded', () => {

    // ===== CUSTOM CURSOR =====
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX; mouseY = e.clientY;
        dot.style.left = mouseX - 3 + 'px';
        dot.style.top = mouseY - 3 + 'px';
    });

    // Smooth follow for ring
    function animateCursor() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        ring.style.left = ringX - 18 + 'px';
        ring.style.top = ringY - 18 + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover grow on interactive elements (delegated for dynamic/hidden elements)
    document.addEventListener('mouseover', e => {
        const target = e.target.closest('a, button, .service-card, .grid-item, .swiper-slide, input[type="checkbox"], select, label.booking-service-item, .gender-tab, .brochure-gender-btn, .nav-arrow, .lightbox-arrow, .lightbox-thumbnail, .lightbox-close');
        if (target) {
            ring.classList.add('hover');
        }
    });
    document.addEventListener('mouseout', e => {
        const target = e.target.closest('a, button, .service-card, .grid-item, .swiper-slide, input[type="checkbox"], select, label.booking-service-item, .gender-tab, .brochure-gender-btn, .nav-arrow, .lightbox-arrow, .lightbox-thumbnail, .lightbox-close');
        if (target) {
            ring.classList.remove('hover');
        }
    });

    // ===== CINEMATIC INTRO =====
    const overlay = document.getElementById('intro-overlay');
    const heroVideo = document.getElementById('hero-video-wrap');
    const heroContent = document.getElementById('hero-content');
    const scrollInd = document.getElementById('scroll-indicator');
    const mainNavbar = document.getElementById('main-navbar');

    // Intro holds for ~4.5s, then transitions
    setTimeout(() => overlay.classList.add('fade-out'), 4200);

    setTimeout(() => {
        heroContent.style.opacity = '1';
        heroContent.style.transform = 'translateY(0)';
    }, 4600);

    setTimeout(() => { heroVideo.style.opacity = '1'; }, 5200);

    setTimeout(() => {
        mainNavbar.style.opacity = '1';
        mainNavbar.style.pointerEvents = 'auto';
        mainNavbar.style.transition = 'opacity 1s ease, background 0.5s ease, padding 0.5s ease';
    }, 5800);

    setTimeout(() => {
        scrollInd.style.opacity = '1';
        overlay.style.display = 'none';
    }, 6400);

    // ===== NAVBAR SCROLL =====
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 80);
    });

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

    // ===== PARALLAX (subtle) =====
    const parallaxImgs = document.querySelectorAll('.parallax-img');
    window.addEventListener('scroll', () => {
        parallaxImgs.forEach(img => {
            const rect = img.getBoundingClientRect();
            const speed = 0.05;
            const yPos = -(rect.top * speed);
            img.style.transform = `translateY(${yPos}px)`;
        });
    });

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
        const imgAttr = tab.dataset.img;
        const match = imgAttr.match(/(gents|ladies)_page_(\d+)\.png/);
        if (match) {
            const gender = match[1];
            const pageNum = match[2];
            const label = gender === 'gents' ? 'Gentlemen' : 'Ladies';
            
            // Update the launch brochure button text dynamically to highlight synchronization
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

    // Initialize brochure tab alerts on page load
    const initialActiveSubTabs = document.querySelectorAll('.service-category .sub-tab.active');
    initialActiveSubTabs.forEach(tab => {
        updateTabBrochureSyncText(tab);
    });

    // ===== SWIPER =====
    new Swiper('.portfolio-swiper', {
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

    // ===== BOOKING DRAWER CONTROLLER =====
    const bookingDrawer = document.getElementById('booking-drawer');
    const bookingTriggers = document.querySelectorAll('.book-trigger');
    const drawerCloseBtn = document.getElementById('drawer-close');
    const drawerOverlay = document.getElementById('drawer-overlay');

    if (bookingDrawer) {
        const openDrawer = () => {
            bookingDrawer.classList.add('active');
            renderBookingFilters();
        };
        const closeDrawer = () => bookingDrawer.classList.remove('active');

        bookingTriggers.forEach(btn => btn.addEventListener('click', openDrawer));
        if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
        if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

        // Restrict date input to today and future dates only and pre-fill today's date
        const dateInputInit = document.getElementById('booking-date');
        if (dateInputInit) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            dateInputInit.min = formattedDate;
            dateInputInit.value = formattedDate;
        }

        // Category Tab Toggle inside Booking Drawer
        const genderTabs = bookingDrawer.querySelectorAll('.booking-gender-tabs .gender-tab');
        const bookingLists = bookingDrawer.querySelectorAll('.booking-services-list');
        const bookingCheckboxes = bookingDrawer.querySelectorAll('.booking-services-list input[type="checkbox"]');

        genderTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                genderTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const activeGender = tab.dataset.gender;
                bookingLists.forEach(list => {
                    if (list.id === `booking-services-${activeGender}`) {
                        list.classList.add('active');
                    } else {
                        list.classList.remove('active');
                        // Clean up cross-category checkbox selection to prevent total calculations clash
                        list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
                            cb.checked = false;
                        });
                    }
                });
                renderBookingFilters();
                updateBookingSummary();
            });
        });

        // Dynamic filters and selection badges updater
        function renderBookingFilters() {
            const filtersContainer = document.getElementById('booking-category-filters');
            if (!filtersContainer) return;
            
            const activeGenderTab = bookingDrawer.querySelector('.booking-gender-tabs .gender-tab.active');
            const activeGender = activeGenderTab ? activeGenderTab.dataset.gender : 'gentlemen';
            const activeList = document.getElementById(`booking-services-${activeGender}`);
            if (!activeList) return;
            
            const groups = activeList.querySelectorAll('.booking-service-group');
            filtersContainer.innerHTML = '';
            
            groups.forEach((group, index) => {
                const h4 = group.querySelector('h4');
                if (!h4) return;
                const categoryName = h4.textContent;
                
                const pill = document.createElement('button');
                pill.className = `booking-filter-pill ${index === 0 ? 'active' : ''}`;
                pill.dataset.index = index;
                pill.innerHTML = `<span>${categoryName}</span><span class="selection-badge" style="display:none;">0</span>`;
                
                if (index === 0) {
                    group.style.display = 'block';
                } else {
                    group.style.display = 'none';
                }
                
                pill.addEventListener('click', () => {
                    filtersContainer.querySelectorAll('.booking-filter-pill').forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');
                    
                    groups.forEach((g, idx) => {
                        if (idx === index) {
                            g.style.display = 'block';
                            g.style.animation = 'fadeSlideUp 0.3s ease forwards';
                        } else {
                            g.style.display = 'none';
                        }
                    });
                });
                
                filtersContainer.appendChild(pill);
            });
            
            updateFilterBadges();
        }

        function updateFilterBadges() {
            const filtersContainer = document.getElementById('booking-category-filters');
            if (!filtersContainer) return;
            
            const activeGenderTab = bookingDrawer.querySelector('.booking-gender-tabs .gender-tab.active');
            const activeGender = activeGenderTab ? activeGenderTab.dataset.gender : 'gentlemen';
            const activeList = document.getElementById(`booking-services-${activeGender}`);
            if (!activeList) return;
            
            const groups = activeList.querySelectorAll('.booking-service-group');
            const pills = filtersContainer.querySelectorAll('.booking-filter-pill');
            
            groups.forEach((group, index) => {
                const checkedCheckboxes = group.querySelectorAll('input[type="checkbox"]:checked');
                const pill = pills[index];
                if (!pill) return;
                
                const badge = pill.querySelector('.selection-badge');
                if (badge) {
                    if (checkedCheckboxes.length > 0) {
                        badge.textContent = checkedCheckboxes.length;
                        badge.style.display = 'flex';
                    } else {
                        badge.style.display = 'none';
                    }
                }
            });
        }

        // Summation details and tick counter
        function updateBookingSummary() {
            const countSpan = document.getElementById('selected-count');
            const totalSpan = document.getElementById('booking-total-price');
            let count = 0;
            let total = 0;

            bookingCheckboxes.forEach(cb => {
                if (cb.checked) {
                    count++;
                    total += parseInt(cb.dataset.price, 10) || 0;
                }
            });

            if (countSpan) countSpan.textContent = count;
            if (totalSpan) totalSpan.textContent = `₹${total.toLocaleString('en-IN')}`;

            updateFilterBadges();
        }

        // Attach change triggers to checkboxes
        bookingCheckboxes.forEach(cb => {
            cb.addEventListener('change', updateBookingSummary);
        });

        // Initialize Booking Summary
        updateBookingSummary();

        // Confirm Reservation via WhatsApp redirect API
        const confirmBtn = document.getElementById('confirm-booking-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const nameInput = document.getElementById('booking-name');
                const phoneInput = document.getElementById('booking-phone');
                const dateInput = document.getElementById('booking-date');
                const timeSelect = document.getElementById('booking-time');

                const name = nameInput ? nameInput.value.trim() : '';
                const phone = phoneInput ? phoneInput.value.trim() : '';
                const date = dateInput ? dateInput.value : '';
                const time = timeSelect ? timeSelect.value : '';

                // Get selected services
                const selectedServices = [];
                let totalAmount = 0;

                bookingCheckboxes.forEach(cb => {
                    if (cb.checked) {
                        selectedServices.push({
                            name: cb.dataset.name,
                            price: parseInt(cb.dataset.price, 10) || 0
                        });
                        totalAmount += parseInt(cb.dataset.price, 10) || 0;
                    }
                });

                // Standard Form Field Validation
                if (!name) {
                    alert('Please enter your name.');
                    if (nameInput) nameInput.focus();
                    return;
                }
                if (!phone) {
                    alert('Please enter your phone number.');
                    if (phoneInput) phoneInput.focus();
                    return;
                }
                // Phone number basic check (must have digits, at least 10 numbers)
                const cleanPhone = phone.replace(/\D/g, '');
                if (cleanPhone.length < 10) {
                    alert('Please enter a valid phone number (at least 10 digits).');
                    if (phoneInput) phoneInput.focus();
                    return;
                }
                if (!date) {
                    alert('Please select your preferred appointment date.');
                    if (dateInput) dateInput.focus();
                    return;
                }

                // Verify that the date is not in the past (using local midnight comparison)
                const selectedDate = new Date(date);
                selectedDate.setHours(0, 0, 0, 0);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) {
                    alert('Please select a current or future date for your appointment.');
                    if (dateInput) dateInput.focus();
                    return;
                }

                if (!time) {
                    alert('Please select your preferred time slot.');
                    if (timeSelect) timeSelect.focus();
                    return;
                }
                if (selectedServices.length === 0) {
                    alert('Please select at least one premium service to proceed.');
                    return;
                }

                // Format the chosen reservation date beautifully
                let formattedDate = date;
                try {
                    const parsedDate = new Date(date);
                    if (!isNaN(parsedDate.getTime())) {
                        const d = String(parsedDate.getDate()).padStart(2, '0');
                        const m = String(parsedDate.getMonth() + 1).padStart(2, '0');
                        const y = parsedDate.getFullYear();
                        formattedDate = `${d}/${m}/${y}`;
                    }
                } catch (e) {}

                // Build active category gender indicator
                const activeGenderTab = bookingDrawer.querySelector('.booking-gender-tabs .gender-tab.active');
                const genderLabel = activeGenderTab && activeGenderTab.dataset.gender === 'ladies' ? 'Ladies' : 'Gentlemen';

                // Emojis and spacing for luxurious WhatsApp confirmation card
                let msg = `✨ *NEW RESERVATION - PEARL SALON* ✨\n`;
                msg += `----------------------------------\n`;
                msg += `👤 *Name:* ${name}\n`;
                msg += `📞 *Phone:* ${phone}\n`;
                msg += `📅 *Date:* ${formattedDate}\n`;
                msg += `⏰ *Time:* ${time}\n\n`;
                msg += `💇‍♀️ *Services Selected (${genderLabel}):*\n`;
                selectedServices.forEach(srv => {
                    msg += `- ${srv.name} (₹${srv.price.toLocaleString('en-IN')})\n`;
                });
                msg += `\n💰 *Total Amount:* ₹${totalAmount.toLocaleString('en-IN')}\n`;
                msg += `----------------------------------\n`;
                msg += `Please confirm my slot. Thank you!`;

                const urlEncodedText = encodeURIComponent(msg);
                const redirectUrl = `https://api.whatsapp.com/send?phone=919894222089&text=${urlEncodedText}`;
                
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
                    brochureImg.src = `assets/img/${currentGender}/${currentGender}_page_${currentPage}.png`;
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
                        const pageMatch = activeSubTab.dataset.img.match(/_page_(\d+)\.png/);
                        currentPage = pageMatch ? parseInt(pageMatch[1], 10) : 1;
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
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.49.jpeg', caption: 'Luxurious Styling Stations & Premium Interiors' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.50.jpeg', caption: 'Warm Elegance & Bespoke Lighting Design' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.48%20(1).jpeg', caption: 'Chic Vanity Mirror & Cozy Lounge Styling' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.49%20(1).jpeg', caption: 'Grand Open-Concept Salon Space & Atmosphere' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.48%20(2).jpeg', caption: 'Premium Hair Washing & Rejuvenation Area' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.50%20(1).jpeg', caption: 'Elegant Product Presentation & Shelving' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.49%20(2).jpeg', caption: 'Polished Grooming Stations & Custom Seating' },
        { src: 'assets/our_space/WhatsApp%20Image%202026-05-23%20at%2015.05.51.jpeg', caption: 'Immersive Aesthetic Therapy & Treatment Rooms' }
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

        // Generate thumbnails dynamically
        if (lightboxThumbs) {
            spaceImages.forEach((imgData, i) => {
                const thumb = document.createElement('div');
                thumb.className = 'lightbox-thumbnail';
                thumb.dataset.index = i;
                thumb.innerHTML = `<img src="${imgData.src}" alt="${imgData.caption}">`;
                thumb.addEventListener('click', () => {
                    setActiveSlide(i);
                });
                lightboxThumbs.appendChild(thumb);
            });
        }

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
