
import { useContext } from 'react'

import {
  AutenticacaoContexto,
} from '@/context/AutenticacaoContexto'

// Hook responsável por disponibilizar a autenticação
// e os dados do usuário para as telas do DigiWay.

export function useAutenticacao() {
  const contexto = useContext(AutenticacaoContexto)

  // Garante que o hook seja utilizado dentro do Provider.
  if (contexto === undefined) {
    throw new Error(
      'Falta o <AutenticacaoProvider> na aplicação!'
    )
  }

  const {
    usuarioContexto,
    carregando,
    logarContexto,
    deslogarContexto,
    criarAutenticacaoUsuario,
    validarUsuario,
    deslogar,
  } = contexto

  return {
    // Dados e estado da sessão
    usuarioContexto,
    carregando,

    // Gerenciamento do contexto
    logarContexto,
    deslogarContexto,

    // Operações Firebase
    criarAutenticacaoUsuario,
    validarUsuario,
    deslogar,
  }
}
