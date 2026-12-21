// No Android o retorno do login também chega como link: não existe tela para ele.
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  return path.includes('auth/callback') ? '/' : path;
}
