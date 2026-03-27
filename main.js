document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('guru-video');
    const showTextBtn = document.getElementById('show-text-btn');
    const wisdomWrapper = document.getElementById('wisdom-wrapper');
    const wisdomContent = document.getElementById('wisdom-content');

    if (!video) return;

    // Auto-start logic with fallbacks for interaction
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

    // Wisdom Text Logic
    let isWisdomLoaded = false;

    const loadWisdom = async () => {
        try {
            const response = await fetch('/GuruOrigTxt.md');
            const markdown = await response.text();

            // Convert markdown to HTML
            const html = marked.parse(markdown);
            wisdomContent.innerHTML = html;

            // Prepare elements for staggered reveal
            const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
            elements.forEach((el, index) => {
                el.style.transitionDelay = `${index * 0.15}s`;
            });

            isWisdomLoaded = true;
            revealWisdom();
        } catch (error) {
            console.error("Failed to load wisdom:", error);
            wisdomContent.innerHTML = "<p>The path is temporarily blocked. Please try again soon.</p>";
        }
    };

    const revealWisdom = () => {
        const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
        wisdomWrapper.classList.remove('hidden');
        showTextBtn.textContent = 'Hide Wisdom';

        // Pause video to improve performance and focus
        if (video) video.pause();

        // Trigger reveal after a tiny delay for transitions to catch up
        setTimeout(() => {
            elements.forEach(el => el.classList.add('reveal'));
            initScrollTracking();
        }, 50);
    };

    const initScrollTracking = () => {
        const chakraPoints = document.querySelectorAll('.chakra-point');
        const silhouette = document.getElementById('silhouette');

        const updateVisualization = () => {
            const wrapperHeight = wisdomWrapper.clientHeight;
            const scrollPosition = wisdomWrapper.scrollTop;
            const scrollTotal = wisdomWrapper.scrollHeight - wrapperHeight;
            const scrollPercent = scrollPosition / scrollTotal;

            // Fade in silhouette as user scrolls
            silhouette.style.opacity = 0.15 + (scrollPercent * 0.45);

            // Check content visibility for chakras
            const sections = wisdomContent.querySelectorAll('p');
            let activeChakra = null;

            sections.forEach(section => {
                const rect = section.getBoundingClientRect();
                const text = section.innerText.toLowerCase();

                // If section is roughly in the middle of the viewport
                if (rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.3) {
                    if (text.includes('earth chakra') || text.includes('muladhara')) activeChakra = 'root';
                    else if (text.includes('water chakra') || text.includes('svadhishthana')) activeChakra = 'sacral';
                    else if (text.includes('fire chakra') || text.includes('manipura')) activeChakra = 'plexus';
                    else if (text.includes('air chakra') || text.includes('anahata')) activeChakra = 'heart';
                    else if (text.includes('sound chakra') || text.includes('vishuddha')) activeChakra = 'throat';
                    else if (text.includes('light chakra') || text.includes('anja')) activeChakra = 'third-eye';
                    else if (text.includes('thought chakra') || text.includes('sahasrara')) activeChakra = 'crown';
                }
            });

            chakraPoints.forEach(point => {
                if (point.dataset.chakra === activeChakra) {
                    point.classList.add('active');
                } else {
                    point.classList.remove('active');
                }
            });
        };

        wisdomWrapper.addEventListener('scroll', updateVisualization);
        updateVisualization(); // Initial call
    };

    const hideWisdom = () => {
        const elements = wisdomContent.querySelectorAll('p, h1, h2, h3, li');
        elements.forEach(el => el.classList.remove('reveal'));

        setTimeout(() => {
            wisdomWrapper.classList.add('hidden');
            showTextBtn.textContent = 'Show Wisdom';
            // Resume video
            if (video) video.play();
        }, 500);
    };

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
