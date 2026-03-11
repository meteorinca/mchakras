document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('guru-video');
    const showTextBtn = document.getElementById('show-text-btn');
    const wisdomWrapper = document.getElementById('wisdom-wrapper');
    const wisdomContent = document.getElementById('wisdom-content');
    const gongBtn = document.getElementById('gong-btn');
    const gongAudio = document.getElementById('gong-audio');
    const micBtn = document.getElementById('mic-btn');

    if (!video) return;

    // ===== VIDEO AUTO-START =====
    const attemptPlay = () => {
        video.play().catch(() => {
            console.log("Autoplay blocked. Waiting for interaction.");
            const playOnInteraction = () => {
                video.play();
                document.removeEventListener('click', playOnInteraction);
                document.removeEventListener('touchstart', playOnInteraction);
            };
            document.addEventListener('click', playOnInteraction);
            document.addEventListener('touchstart', playOnInteraction);
        });
    };

    if (video.readyState >= 1) {
        attemptPlay();
    } else {
        video.addEventListener('loadedmetadata', attemptPlay);
    }

    // ===== GONG BUTTON =====
    if (gongBtn && gongAudio) {
        gongBtn.addEventListener('click', () => {
            if (!gongAudio.paused) {
                gongAudio.pause();
                gongAudio.currentTime = 0;
                gongBtn.classList.remove('playing');
            } else {
                gongAudio.currentTime = 0;
                gongAudio.play().catch(err => console.log('Gong play failed:', err));
                gongBtn.classList.add('playing');
            }
        });

        gongAudio.addEventListener('ended', () => {
            gongBtn.classList.remove('playing');
        });
    }

    // ===== MIC BUTTON (placeholder) =====
    if (micBtn) {
        micBtn.addEventListener('click', () => {
            // Future microphone feature
            console.log('Mic feature coming soon');
        });
    }

    // ===== CHAKRA DATA (bottom to top, matching the image) =====
    const chakraOrder = [
        { id: 'root', name: 'Earth Chakra', keyword: 'Earth Chakra' },
        { id: 'sacral', name: 'Water Chakra', keyword: 'Water Chakra' },
        { id: 'solar', name: 'Fire Chakra', keyword: 'Fire Chakra' },
        { id: 'heart', name: 'Air Chakra', keyword: 'Air Chakra' },
        { id: 'throat', name: 'Sound Chakra', keyword: 'Sound Chakra' },
        { id: 'third-eye', name: 'Light Chakra', keyword: 'Light Chakra' },
        { id: 'crown', name: 'Thought Chakra', keyword: 'Thought Chakra' },
    ];

    // ===== WISDOM TEXT LOGIC =====
    let isWisdomLoaded = false;
    let chakraSections = []; // store {element, chakraId} for scroll tracking

    const loadWisdom = async () => {
        try {
            const response = await fetch('./GuruOrigTxt.md');
            const markdown = await response.text();
            const html = marked.parse(markdown);
            wisdomContent.innerHTML = html;

            // Scan paragraphs and tag them with their chakra section
            tagChakraSections();

            // Prepare elements for staggered reveal
            const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
            elements.forEach((el, index) => {
                el.style.transitionDelay = `${index * 0.12}s`;
            });

            isWisdomLoaded = true;
            revealWisdom();
        } catch (error) {
            console.error("Failed to load wisdom:", error);
            wisdomContent.innerHTML = "<p>The path is temporarily blocked. Please try again soon.</p>";
        }
    };

    /**
     * Tag each paragraph/element with a data-chakra attribute based on content.
     * This allows scroll tracking to light up the right glow.
     */
    const tagChakraSections = () => {
        chakraSections = [];
        const allEls = wisdomContent.querySelectorAll('p');
        let currentChakra = null;

        allEls.forEach(el => {
            const text = el.textContent;

            // Check if this paragraph mentions a specific chakra
            for (const chakra of chakraOrder) {
                if (text.includes(chakra.keyword)) {
                    currentChakra = chakra.id;
                    break;
                }
            }

            if (currentChakra) {
                el.setAttribute('data-chakra-section', currentChakra);
                chakraSections.push({ element: el, chakraId: currentChakra });
            }
        });
    };

    const revealWisdom = () => {
        const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
        wisdomWrapper.classList.remove('hidden');
        showTextBtn.textContent = 'Hide Wisdom';

        if (video) video.pause();

        // Trigger reveal after a tiny delay for transitions to catch up
        setTimeout(() => {
            elements.forEach(el => el.classList.add('reveal'));
        }, 50);

        // Start scroll listener for chakra glows
        wisdomWrapper.addEventListener('scroll', onWisdomScroll);
        // Trigger once immediately
        setTimeout(onWisdomScroll, 300);
    };

    const hideWisdom = () => {
        const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
        elements.forEach(el => el.classList.remove('reveal'));

        // Deactivate all glows
        document.querySelectorAll('.chakra-glow').forEach(g => g.classList.remove('active'));

        wisdomWrapper.removeEventListener('scroll', onWisdomScroll);

        setTimeout(() => {
            wisdomWrapper.classList.add('hidden');
            showTextBtn.textContent = 'Show Wisdom';
            if (video) video.play();
        }, 500);
    };

    // ===== SCROLL-BASED CHAKRA GLOW ACTIVATION =====
    const onWisdomScroll = () => {
        const wrapperRect = wisdomWrapper.getBoundingClientRect();
        const viewportMid = wrapperRect.top + wrapperRect.height * 0.5;

        // For each chakra section element, check if it's visible
        let activeChakras = new Set();

        chakraSections.forEach(({ element, chakraId }) => {
            const rect = element.getBoundingClientRect();
            const elMid = rect.top + rect.height * 0.5;

            // If element is in the upper half of the viewport, its chakra is "active"
            if (rect.top < viewportMid && rect.bottom > wrapperRect.top) {
                activeChakras.add(chakraId);
            }
        });

        // Also keep previously activated chakras lit (cumulative glow)
        // Once you've scrolled past a chakra, it stays gently lit
        chakraOrder.forEach(chakra => {
            const glowEl = document.getElementById(`glow-${chakra.id}`);
            if (!glowEl) return;

            // Check if any section for this chakra has been scrolled past
            const sections = chakraSections.filter(s => s.chakraId === chakra.id);
            let hasBeenReached = false;

            sections.forEach(({ element }) => {
                const rect = element.getBoundingClientRect();
                if (rect.top < viewportMid + 100) {
                    hasBeenReached = true;
                }
            });

            if (hasBeenReached) {
                glowEl.classList.add('active');
            }
        });
    };

    // ===== BUTTON EVENT =====
    showTextBtn.addEventListener('click', () => {
        if (!isWisdomLoaded) {
            loadWisdom();
        } else if (wisdomWrapper.classList.contains('hidden')) {
            revealWisdom();
        } else {
            hideWisdom();
        }
    });

    // Close wisdom on wrapper click (if clicked outside content)
    wisdomWrapper.addEventListener('click', (e) => {
        if (e.target === wisdomWrapper) {
            hideWisdom();
        }
    });
});
