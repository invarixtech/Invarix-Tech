document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 0. AMBIENT CURSOR GLOW TRACKING
    // ==========================================
    window.addEventListener('mousemove', (e) => {
        document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
    });

    // ==========================================
    // 1. STICKY NAV HEADER & MOBILE MENU
    // ==========================================
    const header = document.getElementById('header');
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll listener for sticky header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Close mobile menu when nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    });

    // ==========================================
    // 2. SCROLL SPY - ACTIVE NAVIGATION LINK
    // ==========================================
    const sections = document.querySelectorAll('section[id]');
    
    function scrollSpy() {
        const scrollPosition = window.scrollY + 120; // offset for nav header

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
        
        // Handle home active state if scrolled to top
        if (window.scrollY < 100) {
            navLinks.forEach(link => link.classList.remove('active'));
            navLinks[0].classList.add('active');
        }
    }

    window.addEventListener('scroll', scrollSpy);

    // ==========================================
    // 3. INTERSECTION OBSERVER FOR SCROLL REVEAL
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add stagger delays based on index of children if needed
                entry.target.classList.add('revealed');
                // Unobserve once animated to prevent repeating
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // ==========================================
    // 4. MOUSE PARALLAX ON HERO AUTOMATION PANEL
    // ==========================================
    const automationPanel = document.querySelector('.automation-panel');
    const heroSection = document.querySelector('.hero-section');

    if (automationPanel && heroSection && window.innerWidth > 768) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Calculate tilt angle (max 8 degrees)
            const tiltX = (y / (rect.height / 2)) * -8;
            const tiltY = (x / (rect.width / 2)) * 8;

            automationPanel.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
        });

        heroSection.addEventListener('mouseleave', () => {
            automationPanel.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
            automationPanel.style.transition = 'transform 0.5s ease';
        });
        
        heroSection.addEventListener('mouseenter', () => {
            automationPanel.style.transition = 'none';
        });
    }

    // ==========================================
    // 5. CONTACT FORM VALIDATION & SUBMISSION
    // ==========================================
    const contactForm = document.getElementById('contactForm');
    const successState = document.getElementById('successState');
    const submitBtn = document.getElementById('submitBtn');
    const resetFormBtn = document.getElementById('resetFormBtn');

    // Validation Regex Patterns
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9\s\-()]{10,15}$/; // Checks for 10-15 digits, spaces, hyphens, parentheses

    // Mark field as valid/invalid
    function setValidity(input, isValid) {
        const inputGroup = input.closest('.input-group');
        if (isValid) {
            inputGroup.classList.remove('invalid');
            inputGroup.classList.add('valid');
        } else {
            inputGroup.classList.remove('valid');
            inputGroup.classList.add('invalid');
        }
    }

    // Individual Input Validation
    function validateInput(input) {
        const val = input.value.trim();
        
        // Skip validation if empty and not required (though all are required in our form)
        if (val === '') {
            setValidity(input, false);
            return false;
        }

        if (input.type === 'email') {
            const isValid = emailRegex.test(val);
            setValidity(input, isValid);
            return isValid;
        }

        if (input.type === 'tel') {
            const isValid = phoneRegex.test(val.replace(/\s+/g, '')); // Strip spaces for evaluation
            setValidity(input, isValid);
            return isValid;
        }

        // Generic length check for text & textarea
        const isValid = val.length >= 2;
        setValidity(input, isValid);
        return isValid;
    }

    // Live validation event listeners
    if (contactForm) {
        const formInputs = contactForm.querySelectorAll('input, textarea');
        
        formInputs.forEach(input => {
            input.addEventListener('blur', () => validateInput(input));
            input.addEventListener('input', () => {
                // Clear invalid styling on typing
                const inputGroup = input.closest('.input-group');
                if (inputGroup.classList.contains('invalid')) {
                    inputGroup.classList.remove('invalid');
                }
            });
        });

        // Form Submit handler
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            let isFormValid = true;
            
            // Validate all inputs before submission
            formInputs.forEach(input => {
                const isInputValid = validateInput(input);
                if (!isInputValid) {
                    isFormValid = false;
                }
            });

            if (isFormValid) {
                // Change CTA to loading state
                const originalBtnContent = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = `<span>Sending Inquiry...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
                
                // Simulate Ajax call
                setTimeout(() => {
                    // Reset Button State
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnContent;
                    
                    // Show success screen
                    successState.classList.add('active');
                    
                    // Clear values & validation classes
                    contactForm.reset();
                    formInputs.forEach(input => {
                        const inputGroup = input.closest('.input-group');
                        inputGroup.classList.remove('valid', 'invalid');
                    });
                }, 1500);
            }
        });
    }

    // Reset Form Success View
    if (resetFormBtn && successState) {
        resetFormBtn.addEventListener('click', () => {
            successState.classList.remove('active');
        });
    }
});
