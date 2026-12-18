import { useEffect, useState } from 'react';

// Tema escuro (fica guardado no navegador).
export function useTema() {
  const [escuro, setEscuro] = useState(() => localStorage.getItem('darkMode') === 'true');

  useEffect(() => {
    localStorage.setItem('darkMode', escuro);
    document.documentElement.classList.toggle('dark', escuro);
  }, [escuro]);

  return { escuro, alternarTema: () => setEscuro((atual) => !atual) };
}
