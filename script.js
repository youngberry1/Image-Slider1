// State
let currentIndex = 0;
let startPos = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let isDragging = false;
let animationID = 0;
let autoSlide;

// Select DOM elements
const slider = document.querySelector('.slider');
const slides = document.querySelectorAll('.slide');
const sliderImages = document.querySelectorAll('.slider-image');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const indicatorsContainer = document.getElementById('indicators');

// Helper functions
const setSliderPosition = () => {
    slider.style.transform = `translateX(${currentTranslate}px)`;
};

const getSliderWidth = () => slider.clientWidth;


const updateCaption = () => {
    slides.forEach((slide, index) => {
        const cap = slide.querySelector('.caption');
        cap.style.display = index === currentIndex ? 'block' : 'none';
    });
};

const updateIndicators = () => {
    const dots = indicatorsContainer.querySelectorAll('.indicator');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
    });
};

const updateSliderPosition = () => {
    currentTranslate = currentIndex * -getSliderWidth();
    prevTranslate = currentTranslate;
    setSliderPosition();
    updateCaption();
};

// Touch and mouse event handlers
const touchStart = (event) => {
    if (event.type === 'mousedown') {
        event.preventDefault();
        startPos = event.clientX;
    } else {
        startPos = event.touches[0].clientX;
    }

    isDragging = true;
    animationID = requestAnimationFrame(animation);
    slider.classList.add('dragging');
    stopAutoSlide();
};

const touchMove = (event) => {
    if (!isDragging) return;

    let currentPosition = event.type === 'mousemove'
        ? event.clientX
        : event.touches[0].clientX;

    const currentTranslateValue = currentPosition - startPos;
    currentTranslate = prevTranslate + currentTranslateValue;
};

const touchEnd = () => {
    if (!isDragging) return;

    cancelAnimationFrame(animationID);
    isDragging = false;
    slider.classList.remove('dragging');

    const movedBy = currentTranslate - prevTranslate;

    if (movedBy < -100 && currentIndex < slides.length - 1) {
        currentIndex += 1;
    }
    if (movedBy > 100 && currentIndex > 0) {
        currentIndex -= 1;
    }

    updateSliderPosition();
    updateIndicators();

    prevTranslate = currentIndex * -getSliderWidth();
    currentTranslate = prevTranslate;

    startAutoSlide();
};

const animation = () => {
    setSliderPosition();
    if (isDragging) requestAnimationFrame(animation);
};

// Slider init
const initSlider = () => {
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('indicator');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateSliderPosition();
            updateIndicators();
        });
        indicatorsContainer.appendChild(dot);
    });

    slider.addEventListener('touchstart', touchStart);
    slider.addEventListener('touchmove', touchMove);
    slider.addEventListener('touchend', touchEnd);

    slider.addEventListener('mousedown', touchStart);
    slider.addEventListener('mousemove', touchMove);
    slider.addEventListener('mouseup', touchEnd);
    slider.addEventListener('mouseleave', touchEnd);

    sliderImages.forEach(img => {
        img.addEventListener('dragstart', (e) => e.preventDefault());
    });
};

// Auto sliding
const startAutoSlide = () => {
    autoSlide = setInterval(() => {
        currentIndex = (currentIndex < slides.length - 1) ? currentIndex + 1 : 0;
        updateSliderPosition();
        updateIndicators();
    }, 5000);
};

const stopAutoSlide = () => clearInterval(autoSlide);

const restartAutoSlide = () => {
    stopAutoSlide();
    startAutoSlide();
};

// Button events
nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex < slides.length - 1) ? currentIndex + 1 : 0;
    updateSliderPosition();
    updateIndicators();
    restartAutoSlide();
});

prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex > 0) ? currentIndex - 1 : slides.length - 1;
    updateSliderPosition();
    updateIndicators();
    restartAutoSlide();
});

// Initialize on load
window.addEventListener('load', () => {
    initSlider();
    startAutoSlide();
    updateCaption();
});

// Pause on hover
slider.addEventListener('mouseover', stopAutoSlide);
slider.addEventListener('mouseout', startAutoSlide);

// Handle resize
window.addEventListener('resize', updateSliderPosition);
