import { Cores, CoresAltoContraste, type Paleta } from '@/constants/Cores'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'

// Devolve a paleta atual conforme a opção "Alto contraste".
export function useCores(): Paleta {
  const { altoContraste } = useAcessibilidade()
  return altoContraste ? CoresAltoContraste : Cores
}
