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

const techIconMap = {
    'JavaScript': 'fab fa-js',
    'HTML5': 'fab fa-html5',
    'CSS3': 'fab fa-css3-alt',
    'Node.js': 'fab fa-node-js',
    'Python': 'fab fa-python',
    'Segurança': 'fas fa-shield-alt',
    'OWASP Top 10': 'fas fa-lock',
    'Pentesting': 'fas fa-bug',
    'Secure Coding': 'fas fa-code'
};

function renderProjects(projectData, limit = null) {
    const projectsContainer = document.querySelector('.grade-projetos');
    if (!projectsContainer) return;

    // Se tiver limite, pega apenas os últimos projetos (reverse order)
    let displayData = projectData;
    if (limit && limit > 0) {
        displayData = projectData.slice(-limit);
    }

    const projectCards = displayData.map(project => {
        const badges = project.technologies.map(tech => {
            const iconClass = techIconMap[tech] || 'fas fa-code';
            return `<span class="tech-badge"><i class="${iconClass}"></i> ${tech}</span>`;
        }).join('');

        const previewContent = project.preview
            ? `<iframe src="${project.preview}" loading="lazy" title="${project.title} Preview"></iframe>`
            : `<div class="projeto-placeholder"><i class="fas fa-code"></i></div>`;

        return `
            <div class="cartao-projeto">
                <div class="previa-projeto">
                    ${previewContent}
                    <div class="sobreposicao-projeto">
                        <a href="${project.url}" class="link-projeto" target="_blank" rel="noopener">Ver Projeto</a>
                    </div>
                </div>
                <div class="info-projeto">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    <div class="badges-tecnologia">${badges}</div>
                </div>
            </div>`;
    }).join('');

    projectsContainer.innerHTML = projectCards;
}

async function loadProjects() {
    try {
        const response = await fetch('js/projects.json');
        if (!response.ok) {
            throw new Error(`Falha ao carregar projetos: ${response.status}`);
        }

        const projectData = await response.json();
        
        // Detecta se está na página completa de projetos (projetos.html)
        const isProjectsPage = window.location.pathname.includes('projetos.html');
        const limit = isProjectsPage ? null : 5; // null = todos os projetos, 5 = apenas os 5 últimos
        
        renderProjects(projectData, limit);
    } catch (error) {
        console.error(error);
    }
}

async function loadProjectsEditor() {
    const editorJson = document.querySelector('#projects-json-output');
    const editorList = document.querySelector('.editor-project-list');
    const titleInput = document.querySelector('#project-title');
    const descriptionInput = document.querySelector('#project-description');
    const urlInput = document.querySelector('#project-url');
    const previewInput = document.querySelector('#project-preview');
    const technologiesInput = document.querySelector('#project-technologies');
    const addProjectBtn = document.querySelector('#add-project-btn');
    const generateJsonBtn = document.querySelector('#generate-json-btn');
    const copyJsonBtn = document.querySelector('#copy-json-btn');

    if (!editorJson || !editorList || !titleInput || !descriptionInput || !urlInput || !previewInput || !technologiesInput || !addProjectBtn || !generateJsonBtn || !copyJsonBtn) {
        return;
    }

    let projectData = [];

    try {
        const response = await fetch('js/projects.json');
        if (!response.ok) {
            throw new Error(`Falha ao carregar projetos: ${response.status}`);
        }
        projectData = await response.json();
    } catch (error) {
        console.error(error);
        projectData = [];
    }

    const updateEditor = () => {
        editorJson.value = JSON.stringify(projectData, null, 2);
        editorList.innerHTML = projectData.map(project => `
            <div class="cartao-projeto">
                <div class="previa-projeto">
                    ${project.preview ? `<iframe src="${project.preview}" loading="lazy" title="${project.title} Preview"></iframe>` : `<div class="projeto-placeholder"><i class="fas fa-code"></i></div>`}
                </div>
                <div class="info-projeto">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                </div>
            </div>
        `).join('');
    };

    const addProject = () => {
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();
        const url = urlInput.value.trim();
        const preview = previewInput.value.trim() || null;
        const technologies = technologiesInput.value.split(',').map(tech => tech.trim()).filter(Boolean);

        if (!title || !description || !url) {
            alert('Preencha título, descrição e link do projeto.');
            return;
        }

        projectData.push({ title, description, url, preview, technologies });
        titleInput.value = '';
        descriptionInput.value = '';
        urlInput.value = '';
        previewInput.value = '';
        technologiesInput.value = '';
        updateEditor();
    };

    addProjectBtn.addEventListener('click', addProject);
    generateJsonBtn.addEventListener('click', updateEditor);
    copyJsonBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(editorJson.value)
            .then(() => alert('JSON copiado para a área de transferência!'))
            .catch(() => alert('Não foi possível copiar o JSON.'));
    });

    updateEditor();
}

if (document.querySelector('.editor-page')) {
    window.addEventListener('DOMContentLoaded', loadProjectsEditor);
} else {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadProjects);
    } else {
        loadProjects();
    }
}
