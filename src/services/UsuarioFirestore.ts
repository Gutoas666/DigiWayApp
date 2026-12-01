/*
  Operações do CRUD de usuários no Firestore (coleção 'usuarios').

  O ID do documento é o UID do Authentication (o mesmo valor do campo 'codigo'),
  o que mantém compatível o cadastro já existente do DigiWay.
  A senha NUNCA é gravada no Firestore: ela existe apenas no Authentication.
*/
import { doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { FirebaseError } from 'firebase/app'
import { bancoDados } from '@/services/Firebase'
import type { UsuarioTipo } from '@/types/Usuario'

const erroFirestore = (acao: string, error: unknown) =>
  error instanceof FirebaseError
    ? `Erro ao ${acao} usuário! (${error.code}: ${error.message})`
    : `Erro imprevisto! (${error})`

export async function criarUsuarioFirestore(dados: UsuarioTipo): Promise<string> {
  try {
    await setDoc(doc(bancoDados, 'usuarios', dados.codigo), {
      codigo: dados.codigo,
      autenticacao: dados.codigo,
      nome: dados.nome,
      email: dados.email,
      permissao: dados.permissao || 'usuario',
      telefone: dados.telefone ?? '',
      nascimento: dados.nascimento ?? '',
      dataCriacao: new Date().toISOString(),
      criadoEm: serverTimestamp(),
    })
    return 'sucesso'
  } catch (error) {
    return erroFirestore('adicionar', error)
  }
}

export async function alterarUsuarioFirestore(dados: UsuarioTipo): Promise<string> {
  try {
    await setDoc(
      doc(bancoDados, 'usuarios', dados.codigo),
      {
        nome: dados.nome,
        email: dados.email,
        telefone: dados.telefone ?? '',
        nascimento: dados.nascimento ?? '',
      },
      { merge: true }
    )
    return 'sucesso'
  } catch (error) {
    return erroFirestore('alterar', error)
  }
}

export async function excluirUsuarioFirestore(codigoUsuario: string): Promise<string> {
  try {
    await deleteDoc(doc(bancoDados, 'usuarios', codigoUsuario))
    return 'sucesso'
  } catch (error) {
    return erroFirestore('excluir', error)
  }
}
