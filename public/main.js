document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('guru-video');
    const showTextBtn = document.getElementById('show-text-btn');
    const wisdomWrapper = document.getElementById('wisdom-wrapper');
    const wisdomContent = document.getElementById('wisdom-content');
    const wisdomScrollArea = document.getElementById('wisdom-scroll-area');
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
            console.log('Mic feature coming soon');
        });
    }

    // ===== CHAKRA DATA — bottom to top, matching the reference image =====
    const chakraOrder = [
        { id: 'root',      keyword: 'Earth Chakra' },
        { id: 'sacral',    keyword: 'Water Chakra' },
        { id: 'solar',     keyword: 'Fire Chakra' },
        { id: 'heart',     keyword: 'Air Chakra' },
        { id: 'throat',    keyword: 'Sound Chakra' },
        { id: 'third-eye', keyword: 'Light Chakra' },
        { id: 'crown',     keyword: 'Thought Chakra' },
    ];

    // ===== WISDOM TEXT LOGIC =====
    let isWisdomLoaded = false;
    let chakraSections = []; // { element, chakraId }

    const loadWisdom = async () => {
        try {
            const response = await fetch('./GuruOrigTxt.md');
            const markdown = await response.text();
            const html = marked.parse(markdown);
            wisdomContent.innerHTML = html;

            // Tag paragraphs with their chakra
            tagChakraSections();

            // Staggered reveal timing
            const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
            elements.forEach((el, index) => {
                el.style.transitionDelay = `${index * 0.1}s`;
            });

            isWisdomLoaded = true;
            revealWisdom();
        } catch (error) {
            console.error("Failed to load wisdom:", error);
            wisdomContent.innerHTML = "<p>The path is temporarily blocked. Please try again soon.</p>";
        }
    };

    /**
     * Tag each paragraph with a data-chakra-section attribute.
     * Once a paragraph mentions a chakra keyword, all following paragraphs
     * belong to that chakra until a new one is mentioned.
     */
    const tagChakraSections = () => {
        chakraSections = [];
        const allEls = wisdomContent.querySelectorAll('p');
        let currentChakra = null;

        allEls.forEach(el => {
            const text = el.textContent;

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

        // Trigger reveal animation
        setTimeout(() => {
            elements.forEach(el => el.classList.add('reveal'));
        }, 50);

        // Scroll listener on the right panel
        if (wisdomScrollArea) {
            wisdomScrollArea.addEventListener('scroll', onWisdomScroll);
            // Fire once after initial render
            setTimeout(onWisdomScroll, 400);
        }
    };

    const hideWisdom = () => {
        const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
        elements.forEach(el => {
            el.classList.remove('reveal');
            el.classList.remove('chakra-active');
        });

        // Deactivate all glows
        document.querySelectorAll('.chakra-glow').forEach(g => g.classList.remove('active'));

        if (wisdomScrollArea) {
            wisdomScrollArea.removeEventListener('scroll', onWisdomScroll);
        }

        setTimeout(() => {
            wisdomWrapper.classList.add('hidden');
            showTextBtn.textContent = 'Show Wisdom';
            if (video) video.play();
        }, 500);
    };

    // ===== SCROLL-BASED CHAKRA GLOW ACTIVATION =====
    // As the user scrolls through the text, when a chakra section enters
    // the viewport it lights up the corresponding glow on the SVG.
    // Glows stay lit cumulatively (once reached, they remain on).

    const activatedChakras = new Set();

    const onWisdomScroll = () => {
        if (!wisdomScrollArea) return;

        const scrollRect = wisdomScrollArea.getBoundingClientRect();
        const triggerLine = scrollRect.top + scrollRect.height * 0.55;

        // Remove old active highlights from text
        document.querySelectorAll('.chakra-active').forEach(el =>
            el.classList.remove('chakra-active')
        );

        let currentActive = null;

        chakraSections.forEach(({ element, chakraId }) => {
            const rect = element.getBoundingClientRect();

            // Has this section been scrolled past the trigger line?
            if (rect.top < triggerLine) {
                activatedChakras.add(chakraId);
                currentActive = chakraId;
            }
        });

        // Light up all activated glows (cumulative)
        activatedChakras.forEach(id => {
            const glow = document.getElementById(`glow-${id}`);
            if (glow) glow.classList.add('active');
        });

        // Highlight the current section in the text
        if (currentActive) {
            chakraSections
                .filter(s => s.chakraId === currentActive)
                .forEach(s => s.element.classList.add('chakra-active'));
        }
    };

    // ===== BUTTON EVENT =====
    showTextBtn.addEventListener('click', () => {
        if (!isWisdomLoaded) {
            loadWisdom();
        } else if (wisdomWrapper.classList.contains('hidden')) {
            // Reset glow state for re-entry
            activatedChakras.clear();
            document.querySelectorAll('.chakra-glow').forEach(g => g.classList.remove('active'));
            if (wisdomScrollArea) wisdomScrollArea.scrollTop = 0;
            revealWisdom();
        } else {
            hideWisdom();
        }
    });

    // Close wisdom on wrapper click (outside text area)
    wisdomWrapper.addEventListener('click', (e) => {
        if (e.target === wisdomWrapper || e.target.id === 'chakra-panel') {
            hideWisdom();
        }
    });
});
