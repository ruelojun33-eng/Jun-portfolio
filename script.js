document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    const sections = document.querySelectorAll('main[id], section[id]');
    const themeToggle = document.querySelector('.theme-toggle');
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;
    const isLowPerformance = (
        prefersReducedMotion
        || navigator.deviceMemory <= 2
        || navigator.hardwareConcurrency <= 2
        || (connection && connection.saveData === true)
    );
    const isSmallScreen = window.matchMedia('(max-width: 800px)').matches;
    const isPhoneInterface = window.matchMedia(
        '(max-width: 620px), (hover: none) and (pointer: coarse)'
    ).matches;

    if (isLowPerformance) {
        document.body.classList.add('low-performance');
    }

    const hoverSound = new Audio('assets/hover-effect.mp3');
    hoverSound.preload = isLowPerformance ? 'none' : 'auto';
    const clickSound = new Audio('assets/click-effect.mp3');
    clickSound.preload = isLowPerformance ? 'none' : 'auto';
    const clickTargetSelector = [
        'a[href]',
        'button:not(:disabled)',
        'input[type="button"]:not(:disabled)',
        'input[type="submit"]:not(:disabled)',
        'input[type="reset"]:not(:disabled)',
        'input[type="image"]:not(:disabled)',
        '[role="button"]',
        '[role="link"]',
        '[onclick]',
        'summary'
    ].join(',');
    const hoverTargetSelector = [
        clickTargetSelector,
        '.highlight',
        '.hero-visual',
        '.section-card',
        '.about-focus article',
        '.skills-grid'
    ].join(',');
    const playSound = (audio, volume) => {
        audio.volume = volume;
        audio.currentTime = 0;
        const playback = audio.play();

        if (playback) {
            playback.catch((error) => {
                if (error.name !== 'NotAllowedError') {
                    console.error('Unable to play interaction sound.', error);
                }
            });
        }
    };

    document.addEventListener('pointerover', (event) => {
        if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;

        const target = event.target.closest(hoverTargetSelector);
        if (!target || target.contains(event.relatedTarget)) return;
        playSound(hoverSound, .22);
    });

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const target = event.target.closest(clickTargetSelector);
        if (!target || target.closest('[aria-disabled="true"]')) return;
        playSound(clickSound, .32);
    });

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark');
            const nextTheme = isDark ? 'light' : 'dark';
            themeToggle.setAttribute('aria-pressed', String(isDark));
            themeToggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
            themeToggle.setAttribute('title', `Switch to ${nextTheme} theme`);
        });
    }

    if (!isLowPerformance && !isSmallScreen) {
        const cloudAssets = ['assets/clouds.webp', 'assets/clouds2.webp'];
        const cloudPositions = [
            ['-12%', '18%', '520px'], ['9%', '8%', '420px'], ['32%', '-4%', '610px'],
            ['58%', '14%', '480px'], ['76%', '2%', '550px'], ['88%', '28%', '390px'],
            ['-8%', '42%', '470px'], ['18%', '58%', '640px'], ['43%', '52%', '430px'],
            ['68%', '48%', '590px'], ['82%', '66%', '500px'], ['4%', '76%', '560px'],
            ['29%', '82%', '450px'], ['54%', '74%', '620px'], ['72%', '88%', '410px']
        ];

        cloudPositions.forEach(([left, top, width], index) => {
            const cloud = document.createElement('img');
            cloud.src = cloudAssets[index % cloudAssets.length];
            cloud.alt = '';
            cloud.setAttribute('aria-hidden', 'true');
            cloud.className = `cloud-layer cloud-duplicate cloud-duplicate-${(index % 6) + 1}`;
            cloud.style.left = left;
            cloud.style.top = top;
            cloud.style.bottom = 'auto';
            cloud.style.right = 'auto';
            cloud.style.width = width;
            cloud.style.opacity = `${0.16 + (index % 4) * 0.04}`;
            cloud.style.animationDelay = `${-index * 2.1}s`;
            document.body.appendChild(cloud);
        });
    }

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.target.id === 'about') {
                    document.body.classList.toggle('about-active', entry.isIntersecting);
                }
                if (!entry.isIntersecting) return;

                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
                });
            });
        }, { rootMargin: '-35% 0px -55%', threshold: 0 });

        sections.forEach((section) => sectionObserver.observe(section));

        const fogObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                entry.target.classList.toggle('fog-in-view', entry.isIntersecting);
            });
        }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

        document.querySelectorAll('#about, #projects').forEach((section) => fogObserver.observe(section));

        if (!isLowPerformance && !isPhoneInterface) {
            const textElements = Array.from(document.querySelectorAll('body *')).filter((element) => {
                if (element.matches('script,style,noscript,template') || element.closest('[aria-hidden="true"]')) return false;
                return Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
            });
            const textElementSet = new Set(textElements);
            const textObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const bounds = entry.target.getBoundingClientRect();
                        const entersFromLeft = bounds.left + bounds.width / 2 <= window.innerWidth / 2;
                        entry.target.classList.toggle('text-slide-in-from-left', entersFromLeft);
                        entry.target.classList.toggle('text-slide-in-from-right', !entersFromLeft);
                    }

                    entry.target.classList.toggle('text-slide-in-visible', entry.isIntersecting);
                });
            }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });

            textElements.forEach((element, index) => {
                let ancestor = element.parentElement;
                while (ancestor && ancestor !== document.body) {
                    if (textElementSet.has(ancestor)) return;
                    ancestor = ancestor.parentElement;
                }

                element.classList.add('text-slide-in');
                element.style.setProperty('--text-slide-delay', `${(index % 4) * 45}ms`);
                textObserver.observe(element);
            });
        }
    }

    const butterfly = document.querySelector('.scroll-butterfly');
    const butterflyScene = butterfly && butterfly.parentElement;
    if (butterfly && butterflyScene) {
        butterfly.classList.add('butterfly-flying');

        const cloneCount = isLowPerformance || isPhoneInterface ? 0 : 11;
        const durations = [17, 19, 15, 21, 16, 18, 22, 14, 20, 16.5, 19.5];

        Array.from({ length: cloneCount }, (_, index) => index).forEach((index) => {
            const clone = butterfly.cloneNode(true);
            clone.classList.remove('butterfly-flying');
            clone.classList.add('butterfly-clone');
            const fromRight = index >= 5;
            clone.classList.add(fromRight ? 'butterfly-from-right' : 'butterfly-from-left');
            clone.removeAttribute('aria-hidden');
            clone.setAttribute('aria-hidden', 'true');
            clone.style.width = '96px';
            clone.style.setProperty('--butterfly-tablet-size', '64px');
            clone.style.setProperty('--butterfly-phone-size', '42px');
            clone.style.top = `${8 + ((index * 8) % 76)}%`;
            clone.style.bottom = 'auto';
            clone.style.animationDuration = `${durations[index % durations.length]}s`;
            clone.style.animationDelay = `${-index * 1.35}s`;
            clone.style.animationDirection = index % 2 === 0 ? 'normal' : 'reverse';
            clone.style.opacity = `${0.72 + (index % 3) * 0.12}`;
            clone.style.filter = `drop-shadow(${index % 2 ? 5 : -5}px ${8 + index}px ${6 + (index % 4)}px rgba(30, 0, 255, .16))`;
            clone.querySelectorAll('img').forEach((image) => {
                image.style.animationDelay = `-${(index % 5) * 0.73}s, -${(index % 4) * 1.11}s`;
                image.style.animationDuration = `0.${54 + (index % 4)}s, ${4.2 + (index % 5) * 0.48}s`;
            });
            butterflyScene.appendChild(clone);
        });
    }
    
    if (!isLowPerformance) {
        const floatingElements = document.querySelectorAll('.floating-element:not(.star):not(.statue-img)');
        let pointerFrame = 0;
        let pointerX = 0;
        let pointerY = 0;

        document.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'mouse') return;

            pointerX = event.pageX;
            pointerY = event.pageY;
            if (pointerFrame) return;

            pointerFrame = window.requestAnimationFrame(() => {
                const x = (window.innerWidth - pointerX * 2) / 100;
                const y = (window.innerHeight - pointerY * 2) / 100;

                floatingElements.forEach((element) => {
                    const speed = Number(element.getAttribute('data-speed'));
                    element.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
                });
                pointerFrame = 0;
            });
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            floatingElements.forEach((element) => {
                element.style.transform = 'translate(0px, 0px)';
            });
        });
    }
});