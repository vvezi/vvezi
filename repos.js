const grid = document.querySelector('#projects');
const colors = new Map(Object.entries({
  JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#663399',
  Python: '#3572a5', Rust: '#dea584', Swift: '#f05138', Kotlin: '#a97bff',
  Java: '#b07219', Go: '#00add8', Shell: '#89e051', C: '#555555',
  'C++': '#f34b7d', 'C#': '#178600', Ruby: '#701516', PHP: '#4f5d95'
}));

function projectCard(repo) {
  const card = document.createElement('article');
  card.innerHTML = `
    <header>
      <h3><a><strong>vvezi</strong></a></h3>
      <span class="language"></span>
    </header>
    <p></p>`;

  const link = card.querySelector('a');
  link.href = repo.html_url;
  link.append('/' + repo.name);
  const language = card.querySelector('.language');
  language.textContent = repo.language || 'Unspecified';
  language.style.setProperty('--dot', colors.get(repo.language) || '#89949b');
  card.querySelector('p').textContent = repo.description || 'No description provided.';
  return card;
}

async function loadProjects() {
  grid.textContent = 'Loading projects…';
  try {
    const response = await fetch(
      'https://api.github.com/users/vvezi/repos?sort=updated&direction=desc&per_page=5'
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos = await response.json();
    grid.replaceChildren(...repos.map(projectCard));
    if (!repos.length) grid.textContent = 'No public repositories yet.';
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<span>Couldn’t load projects. <a href="https://github.com/vvezi?tab=repositories">View repositories on GitHub</a></span>';
  }
}

loadProjects();