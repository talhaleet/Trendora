
function initializeCountdown() {
 
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    endDate.setHours(23, 59, 59, 999);
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = endDate - now;
        if (distance < 0) {
            document.getElementById('countdown-days').textContent = '00';
            document.getElementById('countdown-hours').textContent = '00';
            document.getElementById('countdown-minutes').textContent = '00';
            document.getElementById('countdown-seconds').textContent = '00';
            const saleBadge = document.querySelector('.badge.bg-danger');
            if (saleBadge) {
                saleBadge.textContent = 'SALE ENDED';
                saleBadge.style.animation = 'none';
                saleBadge.style.backgroundColor = '#6c757d !important';
            }

            return;
        }
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        document.getElementById('countdown-days').textContent = days.toString().padStart(2, '0');
        document.getElementById('countdown-hours').textContent = hours.toString().padStart(2, '0');
        document.getElementById('countdown-minutes').textContent = minutes.toString().padStart(2, '0');
        document.getElementById('countdown-seconds').textContent = seconds.toString().padStart(2, '0');
    }

    updateCountdown();

    const countdownInterval = setInterval(updateCountdown, 1000);

    window.addEventListener('beforeunload', () => {
        clearInterval(countdownInterval);
    });
}

document.addEventListener('DOMContentLoaded', initializeCountdown);

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(initializeCountdown, 100);
}



document.addEventListener('DOMContentLoaded', function () {
    const whatsappFloat = document.getElementById('whatsappFloat');
    const whatsappWidget = document.getElementById('whatsappWidget');
    const closeWidget = document.getElementById('closeWidget');

   
    const whatsappNumber = "03186480713";
    const defaultMessage = "Hello Trendora Support, I need help with...";
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;
    whatsappFloat.addEventListener('click', function (e) {
        window.open(whatsappLink, '_blank');
    });
    if (closeWidget) {
        closeWidget.addEventListener('click', function () {
            whatsappWidget.classList.remove('active');
        });
    }
    document.addEventListener('click', function (e) {
        if (!whatsappFloat.contains(e.target) && !whatsappWidget.contains(e.target)) {
            whatsappWidget.classList.remove('active');
        }
    });
    window.addEventListener('scroll', function () {
        if (window.scrollY > 100) {
            whatsappFloat.style.transform = 'scale(0.95)';
        } else {
            whatsappFloat.style.transform = 'scale(1)';
        }
    });

    let lastScrollTop = 0;
    window.addEventListener('scroll', function () {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > lastScrollTop && scrollTop > 300) {
 
            whatsappFloat.style.opacity = '0.5';
            whatsappFloat.style.transform = 'translateY(100px) scale(0.8)';
        } else {
  
            whatsappFloat.style.opacity = '1';
            whatsappFloat.style.transform = 'translateY(0) scale(1)';
        }

        lastScrollTop = scrollTop;
    });
});