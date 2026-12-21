import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function getBasePath() {
  const repository = process.env.GITHUB_REPOSITORY;

  // Em GitHub Actions, GITHUB_REPOSITORY vem no formato "usuario/repositorio".
  // Repositórios de usuário/organização usam a raiz do domínio.
  if (repository) {
    const [owner, repo] = repository.split('/');
    if (repo && repo !== `${owner}.github.io`) return `/${repo}/`;
  }

  // Desenvolvimento local e domínio customizado.
  return '/';
}

export default defineConfig({
  base: getBasePath(),
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
