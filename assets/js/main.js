document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       1. HAMBURGER MENU & MOBILE DRAWER
       ========================================== */
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    // Create backdrop for mobile drawer if missing
    let backdrop = document.querySelector('.nav-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'nav-backdrop';
        document.body.appendChild(backdrop);
    }

    function openMobileMenu() {
        if (!navLinks || !hamburger) return;
        navLinks.classList.add('active');
        hamburger.classList.add('toggle');
        hamburger.setAttribute('aria-expanded', 'true');
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent background scrolling on mobile
    }

    function closeMobileMenu() {
        if (!navLinks || !hamburger) return;
        navLinks.classList.remove('active');
        hamburger.classList.remove('toggle');
        hamburger.setAttribute('aria-expanded', 'false');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (hamburger && navLinks) {
        hamburger.setAttribute('aria-label', 'Toggle Navigation');
        hamburger.setAttribute('aria-expanded', 'false');

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (navLinks.classList.contains('active')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        // Close when backdrop clicked
        backdrop.addEventListener('click', closeMobileMenu);

        // Close on link click
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }

    /* ==========================================
       2. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
       ========================================== */
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                obs.unobserve(entry.target); // Unobserve once shown for performance
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.hidden').forEach((el) => observer.observe(el));

    /* ==========================================
       3. LIGHTBOX WITH TOUCH SWIPE & KEYBOARD
       ========================================== */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const galleryImages = Array.from(document.querySelectorAll('.gallery-img'));
    let currentIndex = 0;
    let scrollPosition = 0;

    if (lightbox && lightboxImg) {
        function updateLightbox() {
            const img = galleryImages[currentIndex];
            if (!img) return;
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            if (lightboxCaption) {
                lightboxCaption.textContent = img.alt || `Image ${currentIndex + 1} of ${galleryImages.length}`;
            }
        }

        function openLightbox(index) {
            scrollPosition = window.scrollY;
            currentIndex = index;
            lightbox.style.display = "flex";
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollPosition}px`;
            document.body.style.width = '100%';
            updateLightbox();
        }

        function closeLightbox() {
            lightbox.style.display = "none";
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            window.scrollTo(0, scrollPosition);
        }

        function showNext() {
            if (galleryImages.length === 0) return;
            currentIndex = (currentIndex + 1) % galleryImages.length;
            updateLightbox();
        }

        function showPrev() {
            if (galleryImages.length === 0) return;
            currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
            updateLightbox();
        }

        galleryImages.forEach((img, index) => {
            img.addEventListener('click', () => openLightbox(index));
        });

        document.querySelector('.close-btn')?.addEventListener('click', closeLightbox);
        document.querySelector('.next')?.addEventListener('click', (e) => {
            e.stopPropagation();
            showNext();
        });
        document.querySelector('.prev')?.addEventListener('click', (e) => {
            e.stopPropagation();
            showPrev();
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        // Keyboard navigation
        window.addEventListener('keydown', (e) => {
            if (lightbox.style.display === "flex") {
                if (e.key === "ArrowRight") showNext();
                if (e.key === "ArrowLeft") showPrev();
                if (e.key === "Escape") closeLightbox();
            }
        });

        // Touch Swipe Navigation for Mobile
        let touchStartX = 0;
        let touchEndX = 0;
        let touchStartY = 0;
        let touchEndY = 0;

        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            // Only trigger if horizontal swipe is prominent (> 45px) and not vertical scroll
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 45) {
                if (diffX < 0) {
                    showNext(); // Swiped left -> next image
                } else {
                    showPrev(); // Swiped right -> previous image
                }
            }
        }
    }

    /* ==========================================
       4. WIKI SEARCH FILTER
       ========================================== */
    const searchInput = document.getElementById('wikiSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase().trim();
            document.querySelectorAll('tbody tr, .item-card').forEach(el => {
                const match = el.innerText.toLowerCase().includes(term);
                el.style.display = match ? '' : 'none';
            });
        });
    }

    /* ==========================================
       5. CLICK TO COPY CODE
       ========================================== */
    let toast = document.getElementById('copy-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'copy-toast';
        toast.innerText = '✅ Copied to clipboard!';
        document.body.appendChild(toast);
    }

    document.querySelectorAll('code').forEach(code => {
        code.title = "Click to copy";
        code.addEventListener('click', () => {
            const textToCopy = code.innerText.trim();
            navigator.clipboard.writeText(textToCopy).then(() => {
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 2000);
            }).catch(() => {
                // Fallback for older browsers
                const tempInput = document.createElement('textarea');
                tempInput.value = textToCopy;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 2000);
            });
        });
    });

    /* ==========================================
       6. ACTIVE NAVIGATION LINK DETECTION
       ========================================== */
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath || (currentPath === '' && linkPath === 'index.html')) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
});
