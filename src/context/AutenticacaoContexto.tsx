import React, { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile, type User } from 'firebase/auth'
import { doc, getDoc, getDocFromCache } from 'firebase/firestore'
import { autenticacao, bancoDados } from '@/services/Firebase'
import { criarUsuarioFirestore } from '@/services/UsuarioFirestore'
import type { UsuarioTipo } from '@/types/Usuario'

const CHAVE_USUARIO = '@DigiWay:usuario'

type AutenticacaoContextoObjeto = {
  usuarioContexto: UsuarioTipo | null
  carregando: boolean
  logarContexto: (dados: UsuarioTipo) => Promise<void>
  deslogarContexto: () => Promise<void>
  validarUsuario: (email: string, senha: string) => Promise<string>
  criarAutenticacaoUsuario: (email: string, senha: string, nome: string) => Promise<string>
  deslogar: () => Promise<void>
}

export const AutenticacaoContexto = createContext<AutenticacaoContextoObjeto | undefined>(undefined)

// Converte o documento do Firestore em texto (aceita 'dataCriacao' ISO ou o antigo 'criadoEm').
function dataDoPerfil(dados: { dataCriacao?: string; criadoEm?: { toDate?: () => Date } }): string | undefined {
  if (dados.dataCriacao) return dados.dataCriacao
  const data = dados.criadoEm?.toDate?.()
  return data ? data.toISOString() : undefined
}

function transformarUsuario(usuario: User, nome?: string, dataCriacao?: string): UsuarioTipo {
  return { codigo: usuario.uid, autenticacao: usuario.uid, nome: nome ?? usuario.displayName ?? '', email: usuario.email ?? '', senha: '', permissao: 'usuario', dataCriacao }
}

function codigoErro(erro: unknown): string {
  if (erro && typeof erro === 'object' && 'code' in erro) return String(erro.code)
  return erro instanceof Error ? erro.message : 'Erro desconhecido'
}

export function AutenticacaoProvider({ children }: { children: ReactNode }) {
  const [usuarioContexto, setUsuarioContexto] = useState<UsuarioTipo | null>(null)
  const [carregando, setCarregando] = useState(true)
  const cadastroEmAndamento = useRef(false)
  // Invalida carregamentos antigos após troca de usuário ou logout.
  const geracao = useRef(0)

  const logarContexto = useCallback(async (dados: UsuarioTipo) => {
    if (autenticacao.currentUser?.uid !== dados.codigo) return
    const seguro = { ...dados, senha: '', permissao: 'usuario' }
    setUsuarioContexto(seguro)
    try { await AsyncStorage.setItem(CHAVE_USUARIO, JSON.stringify(seguro)) }
    catch (erro) { console.warn('Cache de usuário indisponível:', erro) }
  }, [])

  const deslogarContexto = useCallback(async () => {
    geracao.current++
    setUsuarioContexto(null)
    try { await AsyncStorage.removeItem(CHAVE_USUARIO) }
    catch (erro) { console.warn('Não foi possível limpar o cache:', erro) }
  }, [])

  useEffect(() => {
    let montado = true
    const cancelar = onAuthStateChanged(autenticacao, firebaseUser => {
      const sequencia = ++geracao.current
      if (!montado) return
      if (cadastroEmAndamento.current) {
        // Conta recém-criada não é sessão de login nesta aplicação.
        if (!firebaseUser) {
          setUsuarioContexto(null)
          setCarregando(false)
        }
        return
      }
      if (!firebaseUser) {
        setUsuarioContexto(null)
        setCarregando(false)
        void AsyncStorage.removeItem(CHAVE_USUARIO).catch(console.warn)
        return
      }
      // Exibe a tela autenticada sem bloquear na rede do Firestore.
      const base = transformarUsuario(firebaseUser)
      setUsuarioContexto(base)
      setCarregando(false)
      void (async () => {
        try {
          // Usa cache do perfil quando disponível, evitando esperas de rede.
          let perfil
          try { perfil = await getDocFromCache(doc(bancoDados, 'usuarios', firebaseUser.uid)) }
          catch { /* Cache ausente: solicita ao servidor em segundo plano. */ }
          if (perfil?.exists() && montado && geracao.current === sequencia && autenticacao.currentUser?.uid === firebaseUser.uid) {
            await logarContexto(transformarUsuario(firebaseUser, perfil.data().nome, dataDoPerfil(perfil.data())))
          }
          const remoto = await getDoc(doc(bancoDados, 'usuarios', firebaseUser.uid))
          if (remoto.exists() && montado && geracao.current === sequencia && !cadastroEmAndamento.current && autenticacao.currentUser?.uid === firebaseUser.uid) {
            await logarContexto(transformarUsuario(firebaseUser, remoto.data().nome, dataDoPerfil(remoto.data())))
          }
        } catch (erro) {
          console.warn('Perfil indisponível; sessão preservada:', codigoErro(erro))
        }
      })()
    })
    return () => { montado = false; geracao.current++; cancelar() }
  }, [logarContexto])

  const validarUsuario = useCallback(async (email: string, senha: string): Promise<string> => {
    try {
      const credencial = await signInWithEmailAndPassword(autenticacao, email.trim().toLowerCase(), senha)
      await logarContexto(transformarUsuario(credencial.user))
      return 'sucesso'
    } catch (erro) { return codigoErro(erro) }
  }, [logarContexto])

  const criarAutenticacaoUsuario = useCallback(async (email: string, senha: string, nome: string): Promise<string> => {
    if (cadastroEmAndamento.current) return 'Cadastro em andamento.'
    cadastroEmAndamento.current = true
    geracao.current++
    const inicio = Date.now()
    let criouConta = false
    let resultado = 'Erro desconhecido'
    try {
      const credencial = await createUserWithEmailAndPassword(autenticacao, email.trim().toLowerCase(), senha)
      criouConta = true
      console.log('[DigiWay] Authentication:', Date.now() - inicio, 'ms')
      // Persiste primeiro os dados essenciais (CRUD de usuários), mesmo que a atualização de displayName falhe.
      const retornoFirestore = await criarUsuarioFirestore({
        codigo: credencial.user.uid,
        nome: nome.trim(),
        email: credencial.user.email ?? '',
        senha: '',
        permissao: 'usuario',
      })
      if (retornoFirestore !== 'sucesso') throw new Error(retornoFirestore)
      console.log('[DigiWay] Firestore:', Date.now() - inicio, 'ms (acumulado)')
      try { await updateProfile(credencial.user, { displayName: nome.trim() }) }
      catch (erro) { console.warn('Nome no Authentication não atualizado:', codigoErro(erro)) }
      resultado = 'sucesso'
    } catch (erro) {
      const codigo = codigoErro(erro)
      resultado = criouConta
        ? `Conta criada, mas o perfil não foi salvo no Firestore (${codigo}). Entre em contato com o suporte antes de tentar outro cadastro.`
        : codigo
      console.error('[DigiWay] Erro no cadastro:', codigo)
    } finally {
      if (criouConta) {
        try { await signOut(autenticacao) }
        catch (erro) {
          resultado = `A conta foi criada, mas não foi possível encerrar a sessão (${codigoErro(erro)}).`
        }
      }
      await deslogarContexto()
      cadastroEmAndamento.current = false
      setCarregando(false)
      console.log('[DigiWay] Cadastro total:', Date.now() - inicio, 'ms')
    }
    return resultado
  }, [deslogarContexto])

  const deslogar = useCallback(async () => {
    // Impede restauração por consultas de perfil anteriores.
    geracao.current++
    await signOut(autenticacao)
    await deslogarContexto()
  }, [deslogarContexto])

  const valor = useMemo(() => ({
    usuarioContexto, carregando, logarContexto, deslogarContexto,
    validarUsuario, criarAutenticacaoUsuario, deslogar,
  }), [usuarioContexto, carregando, logarContexto, deslogarContexto, validarUsuario, criarAutenticacaoUsuario, deslogar])

  return <AutenticacaoContexto.Provider value={valor}>{children}</AutenticacaoContexto.Provider>
}
