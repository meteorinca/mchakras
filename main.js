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
            const response = await fetch('./public/GuruOrigTxt.md');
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
        }, 50);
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
