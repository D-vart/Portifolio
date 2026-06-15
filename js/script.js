const navigation = document.querySelector('.navegacao');
const navLinks = document.querySelectorAll('.navegacao a');
const sections = document.querySelectorAll('section[id]');
const currentYear = document.querySelector('#ano-atual');

if (navigation) {
    navigation.id = 'navegacao-principal';

    const menuToggle = document.createElement('button');
    menuToggle.className = 'menu-toggle';
    menuToggle.type = 'button';
    menuToggle.innerHTML = '&#9776;';
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    menuToggle.setAttribute('aria-controls', navigation.id);
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.prepend(menuToggle);

    menuToggle.addEventListener('click', () => {
        const menuIsOpen = document.body.classList.toggle('menu-open');
        menuToggle.setAttribute('aria-expanded', String(menuIsOpen));
        menuToggle.setAttribute('aria-label', menuIsOpen ? 'Fechar menu' : 'Abrir menu');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            document.body.classList.remove('menu-open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Abrir menu');
        });
    });
}

function updateActiveLink() {
    let currentSection = '';

    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 180) {
            currentSection = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle('active', link.hash === `#${currentSection}`);
    });
}

window.addEventListener('scroll', updateActiveLink);
updateActiveLink();

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
