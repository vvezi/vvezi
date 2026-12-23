const projects = document.querySelector('#projects');
const statusText = document.querySelector('#status');
const template = document.querySelector('#project');
async function colorLanguages() {
  const response = await fetch('https://raw.githubusercontent.com/github-linguist/linguist/main/lib/linguist/languages.yml');
  if (!response.ok) return;

  const colors = new Map();
  let name;
  for (const line of (await response.text()).split('\n')) {
    const key = line.match(/^([^\s#].*):$/);
    if (key) name = key[1].replace(/^["']|["']$/g, '');
    const color = line.match(/^  color: ["'](#[\da-f]{6})["']/i);
    if (color) colors.set(name, color[1]);
  }
  for (const label of projects.querySelectorAll('.language')) {
    label.style.color = colors.get(label.textContent) || 'inherit';
  }
}

const count = new Intl.NumberFormat('en', { notation: 'compact' });

function projectCard(repo) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.href = repo.html_url;
  card.querySelector('img').src = repo.owner.avatar_url;
  card.querySelector('b').textContent = repo.name;
  const description = card.querySelector('.description');
  description.textContent = repo.description || 'No description provided.';
  description.title = description.textContent;
  const stars = card.querySelector('.meta span');
  stars.textContent = count.format(repo.stargazers_count).toLowerCase();
  stars.title = repo.stargazers_count + ' stars';
  const language = card.querySelector('.language');
  language.textContent = repo.language || '';
  card.setAttribute('aria-label', [repo.name, description.textContent, stars.title, repo.language].filter(Boolean).join(', '));
  return card;
}

async function loadProjects() {
  try {
    const response = await fetch('https://api.github.com/users/vvezi/repos?per_page=6&sort=updated&direction=desc', {
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('GitHub returned ' + response.status);
    const repos = await response.json();
    projects.replaceChildren(...repos.map(projectCard));
    colorLanguages().catch(() => {});
    statusText.textContent = repos.length ? '' : 'No public repositories yet.';
  } catch {
    const link = document.createElement('a');
    link.href = 'https://github.com/vvezi?tab=repositories';
    link.textContent = 'View projects on GitHub';
    statusText.replaceChildren('Couldn’t load projects. ', link);
  }
}

loadProjects();