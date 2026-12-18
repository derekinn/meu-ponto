import { useEffect, useState } from 'react';
import { observarUsuario } from '../services/auth';

// Quem está logado. `verificado` fica true depois da primeira resposta do Firebase.
export function useUsuario() {
  const [{ usuario, verificado }, setEstado] = useState({ usuario: null, verificado: false });

  useEffect(() => observarUsuario((atual) => setEstado({ usuario: atual, verificado: true })), []);

  return { usuario, verificado };
}
