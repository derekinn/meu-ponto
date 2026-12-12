// Aplica o tema escuro antes de desenhar a página (evita piscar claro).
// Fica em arquivo separado (e não dentro do index.html) para a CSP não precisar liberar scripts inline.
if (localStorage.getItem('darkMode') === 'true') document.documentElement.classList.add('dark');
