import { useContext } from 'react'
import { FirebaseError } from 'firebase/app'
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
  updatePassword,
  deleteUser,
  type User,
} from 'firebase/auth'
import { autenticacao } from '@/services/Firebase'
import { AutenticacaoContexto } from '@/context/AutenticacaoContexto'

// Traduz os erros mais comuns do Authentication.
function traduzirErro(error: unknown, acao: string): string {
  if (!(error instanceof FirebaseError)) return `Erro imprevisto ao ${acao}.`
  switch (error.code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Senha atual incorreta.'
    case 'auth/requires-recent-login':
      return 'Sua sessão expirou. Entre novamente na sua conta e tente de novo.'
    case 'auth/email-already-in-use':
      return 'Este e-mail já está em uso por outra conta.'
    case 'auth/invalid-email':
      return 'O e-mail informado é inválido.'
    case 'auth/weak-password':
      return 'A nova senha é muito fraca.'
    case 'auth/too-many-requests':
      return 'Muitas tentativas malsucedidas. Tente novamente mais tarde.'
    case 'auth/network-request-failed':
      return 'Não foi possível conectar. Verifique sua internet.'
    case 'auth/operation-not-allowed':
      return 'A alteração direta de e-mail não está habilitada no Firebase (Authentication > Configurações > Ações do usuário).'
    default:
      return `Erro ao ${acao}: ${error.message}`
  }
}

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

  // Retorna o usuário autenticado no Firebase (formato User, exigido pelas operações do Authentication).
  const usuarioAutenticado = (): User | null => autenticacao.currentUser

  // Confirma a senha atual (necessário antes de alterar e-mail/senha ou excluir a conta).
  const reautenticarUsuario = async (
    usuario: User,
    email: string,
    senhaAtual: string
  ): Promise<string> => {
    try {
      const credencial = EmailAuthProvider.credential(email, senhaAtual)
      await reauthenticateWithCredential(usuario, credencial)
      return 'sucesso'
    } catch (error) {
      return traduzirErro(error, 'confirmar a senha')
    }
  }

  /*
    Alteração direta do e-mail (requer desmarcar "Proteção contra enumeração de e-mails"
    em Authentication > Configurações > Ações do usuário).
  */
  const alterarAutenticacaoUsuario = async (
    usuarioAtual: User,
    emailAtual: string,
    senhaAtual: string,
    novoEmail: string,
    novaSenha: string
  ): Promise<string> => {
    try {
      // Reautentica para evitar o erro 'auth/requires-recent-login'.
      const credencial = EmailAuthProvider.credential(emailAtual, senhaAtual)
      await reauthenticateWithCredential(usuarioAtual, credencial)

      if (novoEmail && novoEmail !== usuarioAtual.email) {
        await updateEmail(usuarioAtual, novoEmail)
      }
      if (novaSenha) {
        await updatePassword(usuarioAtual, novaSenha)
      }
      return 'sucesso'
    } catch (error) {
      return traduzirErro(error, 'alterar dados')
    }
  }

  const excluirAutenticacaoUsuario = async (
    usuario: User,
    email: string,
    senha: string
  ): Promise<string> => {
    try {
      // Reautentica o usuário para evitar o erro 'auth/requires-recent-login'.
      const credencial = EmailAuthProvider.credential(email, senha)
      await reauthenticateWithCredential(usuario, credencial)
      // Remove o usuário do Authentication.
      await deleteUser(usuario)
      return 'sucesso'
    } catch (error) {
      return traduzirErro(error, 'excluir a conta')
    }
  }

  return {
    // Dados e estado da sessão
    usuarioContexto,
    carregando,

    // Gerenciamento do contexto
    logarContexto,
    deslogarContexto,

    // Operações do Authentication
    criarAutenticacaoUsuario,
    alterarAutenticacaoUsuario,
    excluirAutenticacaoUsuario,
    reautenticarUsuario,
    usuarioAutenticado,
    validarUsuario,
    deslogar,
  }
}
