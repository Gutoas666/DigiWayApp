
import { useEffect, useState, useMemo } from 'react'
import {
  StyleSheet,
  View,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Pressable,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { updateProfile } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { autenticacao, bancoDados } from '@/services/Firebase'
import { Cabecalho } from '@/components/Cabecalho'
import { BotaoGrande } from '@/components/BotaoGrande'
import { ModalConfirmacao } from '@/components/ModalConfirmacao'
import { useUsuario } from '@/hooks/useUsuario'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { Fontes } from '@/constants/Fontes'
import { useAutenticacao } from '@/hooks/useAutenticacao'
import { Texto as Text } from '@/components/Texto'

type DadosPerfil = {
  nome: string
  nascimento: string
  telefone: string
  email: string
  senha: string
}

type CampoPerfil = keyof DadosPerfil

// FORMATAÇÃO DOS CAMPOS

const formatarNome = (valor: string) =>
  valor
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 80)

const formatarTelefone = (valor: string) => {
  const numeros = valor.replace(/\D/g, '').slice(0, 11)

  if (!numeros) return ''
  if (numeros.length <= 2) return `(${numeros}`
  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`
  }

  if (numeros.length <= 10) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`
  }

  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`
}

const formatarData = (valor: string) => {
  const numeros = valor.replace(/\D/g, '').slice(0, 8)

  if (numeros.length <= 2) return numeros
  if (numeros.length <= 4) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2)}`
  }

  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`
}

const formatarEmail = (valor: string) =>
  valor.replace(/\s/g, '').toLowerCase().slice(0, 254)

const validarData = (valor: string) => {
  const resultado = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor)

  if (!resultado) return false

  const dia = Number(resultado[1])
  const mes = Number(resultado[2])
  const ano = Number(resultado[3])
  const data = new Date(ano, mes - 1, dia)

  return (
    ano >= 1900 &&
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia &&
    data <= new Date()
  )
}

const campos = [
  {
    campo: 'nome',
    icone: 'person-outline',
    placeholder: 'Nome completo',
  },
  {
    campo: 'nascimento',
    icone: 'calendar-today',
    placeholder: 'Data de nascimento (DD/MM/AAAA)',
  },
  {
    campo: 'telefone',
    icone: 'phone',
    placeholder: 'Telefone (DDD + número)',
  },
  {
    campo: 'email',
    icone: 'email',
    placeholder: 'E-mail',
  },
  {
    campo: 'senha',
    icone: 'lock-outline',
    placeholder: 'Nova senha (opcional)',
  },
] as const

export default function Perfil() {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const {
    usuarioContexto,
    usuarioAutenticado,
    alterarAutenticacaoUsuario,
    excluirAutenticacaoUsuario,
    reautenticarUsuario,
    logarContexto,
  } = useAutenticacao()

  // Funções de persistência do Firestore.
  const { alterarUsuario, excluirUsuario } = useUsuario()

  const auth = autenticacao
  const db = bancoDados

  const [usuario, setUsuario] = useState<DadosPerfil>({
    nome: '',
    nascimento: '',
    telefone: '',
    email: '',
    senha: '',
  })

  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [desde, setDesde] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)

  // Modal de confirmação: antes de alterar ou excluir, a operação é solicitada e só então executada.
  const [confirmacao, setConfirmacao] = useState<{
    acao: 'Alterar' | 'Excluir'
    titulo: string
    texto: string
    pedirSenha: boolean
  } | null>(null)

  // Aplica a formatação enquanto o usuário digita.
  const alterarCampo = (campo: CampoPerfil, valor: string) => {
    let formatado = valor

    switch (campo) {
      case 'nome':
        formatado = formatarNome(valor)
        break

      case 'nascimento':
        formatado = formatarData(valor)
        break

      case 'telefone':
        formatado = formatarTelefone(valor)
        break

      case 'email':
        formatado = formatarEmail(valor)
        break

      case 'senha':
        formatado = valor.slice(0, 128)
        break
    }

    setUsuario(anterior => ({
      ...anterior,
      [campo]: formatado,
    }))
  }

  // Carrega o perfil salvo no Firebase.
  useEffect(() => {
    let ativo = true

    async function carregarPerfil() {
      const usuarioFirebase = auth.currentUser

      if (!usuarioFirebase) {
        if (ativo) setCarregando(false)
        return
      }

      if (ativo) setCarregando(true)

      try {
        const referencia = doc(db, 'usuarios', usuarioFirebase.uid)
        const documento = await getDoc(referencia)
        const dados = documento.data()

        if (!ativo) return

        setUsuario({
          nome: formatarNome(
            dados?.nome ??
            usuarioContexto?.nome ??
            usuarioFirebase.displayName ??
            ''
          ),
          nascimento: formatarData(dados?.nascimento ?? ''),
          telefone: formatarTelefone(dados?.telefone ?? ''),
          email: formatarEmail(usuarioFirebase.email ?? ''),
          senha: '',
        })

        const criado: string | undefined =
          dados?.dataCriacao ?? dados?.criadoEm?.toDate?.().toISOString()
        setDesde(criado ? new Date(criado).toLocaleString('pt-BR') : '')
      } catch (erro) {
        console.error('Erro ao carregar perfil:', erro)

        if (ativo) {
          Alert.alert('Erro', 'Não foi possível carregar os dados do perfil.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarPerfil()

    return () => {
      ativo = false
    }
  }, [auth, db, usuarioContexto?.nome])

  // Valida todos os dados antes de salvar.
  const validarDados = () => {
    const nome = usuario.nome.trim()

    if (nome.length < 3) {
      Alert.alert('Nome inválido', 'Digite um nome com pelo menos 3 caracteres.')
      return false
    }

    if (usuario.nascimento && !validarData(usuario.nascimento)) {
      Alert.alert(
        'Data inválida',
        'Informe uma data de nascimento válida no formato DD/MM/AAAA.'
      )
      return false
    }

    const telefone = usuario.telefone.replace(/\D/g, '')

    if (telefone && ![10, 11].includes(telefone.length)) {
      Alert.alert(
        'Telefone inválido',
        'Digite o DDD e um número de telefone com 10 ou 11 dígitos.'
      )
      return false
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailValido.test(usuario.email)) {
      Alert.alert('E-mail inválido', 'Informe um endereço de e-mail válido.')
      return false
    }

    if (usuario.senha && usuario.senha.length < 6) {
      Alert.alert(
        'Senha inválida',
        'A nova senha deve possuir pelo menos 6 caracteres.'
      )
      return false
    }

    return true
  }

  // Solicita confirmação para a alteração.
  const solicitarAlteracao = () => {
    if (salvando || excluindo || carregando || !validarDados()) return

    const usuarioFirebase = usuarioAutenticado()

    if (!usuarioFirebase) {
      Alert.alert('Erro', 'Você precisa estar conectado.')
      return
    }

    // Trocar e-mail ou senha exige a senha atual (reautenticação).
    const mudouCredencial =
      usuario.email.trim() !== usuarioFirebase.email || Boolean(usuario.senha)

    setConfirmacao({
      acao: 'Alterar',
      titulo: 'Confirmar alteração',
      texto: 'Tem certeza de que deseja salvar as alterações no seu perfil?',
      pedirSenha: mudouCredencial,
    })
  }

  // Solicita confirmação para a exclusão.
  const solicitarExclusao = () => {
    if (salvando || excluindo || carregando) return

    setConfirmacao({
      acao: 'Excluir',
      titulo: 'Excluir conta',
      texto:
        'Tem certeza de que deseja excluir permanentemente sua conta? Essa ação não pode ser desfeita.',
      pedirSenha: true,
    })
  }

  const atualizarUsuario = async (senhaAtual: string) => {
    const usuarioFirebase = usuarioAutenticado()

    if (!usuarioFirebase) {
      Alert.alert('Erro', 'Sessão expirada ou usuário não identificado. Faça login novamente.')
      return
    }

    setSalvando(true)

    try {
      const nome = usuario.nome.trim()
      const email = usuario.email.trim()
      const mudouCredencial = email !== usuarioFirebase.email || Boolean(usuario.senha)

      // 1. Authentication (e-mail e/ou senha).
      if (mudouCredencial) {
        const retornoAuth = await alterarAutenticacaoUsuario(
          usuarioFirebase,
          usuarioFirebase.email ?? '',
          senhaAtual,
          email,
          usuario.senha
        )

        if (retornoAuth !== 'sucesso') {
          Alert.alert('Falha ao alterar credenciais', retornoAuth)
          return
        }
      }

      if (nome !== usuarioFirebase.displayName) {
        await updateProfile(usuarioFirebase, { displayName: nome })
      }

      // 2. Firestore.
      const retornoFirestore = await alterarUsuario({
        codigo: usuarioFirebase.uid,
        nome,
        email,
        senha: '',
        permissao: 'usuario',
        telefone: usuario.telefone.replace(/\D/g, ''),
        nascimento: usuario.nascimento,
      })

      if (retornoFirestore !== 'sucesso') {
        Alert.alert('Falha ao alterar dados', retornoFirestore)
        return
      }

      // 3. Contexto da aplicação.
      if (usuarioContexto) {
        await logarContexto({ ...usuarioContexto, nome, email })
      }

      setUsuario(anterior => ({ ...anterior, senha: '' }))
      Alert.alert('Perfil atualizado', `Informações salvas com sucesso, ${nome}!`)
    } catch (erro) {
      console.error('Erro ao atualizar perfil:', erro)
      Alert.alert('Erro ao salvar', 'Erro inesperado ao alterar o perfil. Verifique sua conexão e tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  const removerUsuario = async (senhaAtual: string) => {
    const usuarioFirebase = usuarioAutenticado()

    if (!usuarioFirebase) {
      Alert.alert('Erro', 'Sessão expirada ou usuário não identificado. Faça login novamente.')
      return
    }

    setExcluindo(true)

    try {
      const email = usuarioFirebase.email ?? ''
      const uid = usuarioFirebase.uid

      // 1. Confirma a senha antes de apagar qualquer dado.
      const retornoSenha = await reautenticarUsuario(usuarioFirebase, email, senhaAtual)

      if (retornoSenha !== 'sucesso') {
        Alert.alert('Não foi possível excluir', retornoSenha)
        return
      }

      // 2. Firestore primeiro (as regras exigem usuário autenticado).
      const retornoFirestore = await excluirUsuario(uid)

      if (retornoFirestore !== 'sucesso') {
        Alert.alert('Erro ao excluir perfil', retornoFirestore)
        return
      }

      // 3. Authentication.
      const retornoAuth = await excluirAutenticacaoUsuario(usuarioFirebase, email, senhaAtual)

      if (retornoAuth !== 'sucesso') {
        Alert.alert('Falha ao excluir credenciais', retornoAuth)
        return
      }

      // Remove o progresso salvo neste aparelho e avisa o usuário.
      // Sem sessão, a proteção de rotas leva automaticamente para o login.
      AsyncStorage.removeItem(`@digiway:progressoCursos:${uid}`).catch(() => {})
      Alert.alert('Conta excluída', 'Sua conta foi excluída com sucesso.')
    } catch (erro) {
      console.error('Erro ao excluir conta:', erro)
      Alert.alert('Erro ao excluir', 'Erro inesperado ao excluir a conta.')
    } finally {
      setExcluindo(false)
    }
  }

  // Executa a "ação pendente" (alteração ou exclusão) já confirmada.
  const executarAcaoConfirmada = async (senhaAtual: string) => {
    const acao = confirmacao?.acao
    setConfirmacao(null)

    if (acao === 'Alterar') {
      await atualizarUsuario(senhaAtual)
    } else if (acao === 'Excluir') {
      await removerUsuario(senhaAtual)
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <Cabecalho titulo="Perfil" />

      <ScrollView
        contentContainerStyle={estilos.tela}
        keyboardShouldPersistTaps="handled"
      >
        <View style={estilos.cabecalho}>
          <View style={estilos.avatar}>
            <MaterialIcons
              name="person"
              size={45}
              color={Cores.primariaClara}
            />
          </View>

          <Text style={estilos.rotulo}>MEU PERFIL</Text>

          <Text style={estilos.titulo}>
            Atualize suas informações
          </Text>

          <Text style={estilos.subtitulo}>
            Mantenha seus dados organizados e prontos para usar no DigiWay.
          </Text>
        </View>

        {carregando ? (
          <ActivityIndicator
            size="large"
            color={Cores.secundariaBase}
          />
        ) : (
          <>
            {campos.map(item => {
              const senha = item.campo === 'senha'

              return (
                <View style={estilos.inputWrap} key={item.campo}>
                  <MaterialIcons
                    name={item.icone}
                    size={20}
                    color={Cores.secundariaBase}
                  />

                  <TextInput
                    style={estilos.campo}
                    placeholder={item.placeholder}
                    placeholderTextColor={Cores.textoSuave}
                    value={usuario[item.campo]}
                    onChangeText={valor =>
                      alterarCampo(item.campo, valor)
                    }
                    editable={!salvando}
                    maxLength={
                      item.campo === 'telefone' ? 15 :
                      item.campo === 'nascimento' ? 10 :
                      item.campo === 'nome' ? 80 :
                      item.campo === 'email' ? 254 : 128
                    }
                    keyboardType={
                      item.campo === 'telefone' ? 'number-pad' :
                      item.campo === 'nascimento' ? 'number-pad' :
                      item.campo === 'email' ? 'email-address' :
                      'default'
                    }
                    secureTextEntry={senha && !mostrarSenha}
                    autoCapitalize={
                      item.campo === 'email' || senha
                        ? 'none'
                        : 'words'
                    }
                    autoCorrect={false}
                    autoComplete={
                      item.campo === 'email' ? 'email' :
                      item.campo === 'telefone' ? 'tel' :
                      senha ? 'new-password' :
                      'off'
                    }
                  />

                  {senha && (
                    <Pressable
                      onPress={() => setMostrarSenha(!mostrarSenha)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
                      }
                      hitSlop={10}
                    >
                      <MaterialIcons
                        name={
                          mostrarSenha ? 'visibility-off' : 'visibility'
                        }
                        size={22}
                        color={Cores.secundariaBase}
                      />
                    </Pressable>
                  )}
                </View>
              )
            })}

            <Text style={estilos.ajudaSenha}>
              Deixe a senha em branco para manter a atual. Para trocar e-mail
              ou senha, será pedida sua senha atual.
            </Text>

            {desde !== '' && (
              <Text style={estilos.desde}>Conta criada em: {desde}</Text>
            )}

            {salvando || excluindo ? (
              <ActivityIndicator
                size="large"
                color={Cores.secundariaBase}
                style={estilos.carregamento}
              />
            ) : (
              <BotaoGrande
                rotulo="Salvar alterações"
                icone="save"
                onPress={solicitarAlteracao}
              />
            )}

            {!salvando && !excluindo && (
              <BotaoGrande
                rotulo="Excluir minha conta"
                icone="delete-outline"
                variante="secundario"
                onPress={solicitarExclusao}
              />
            )}
          </>
        )}
      </ScrollView>

      <ModalConfirmacao
        exibir={confirmacao !== null}
        titulo={confirmacao?.titulo ?? ''}
        texto={confirmacao?.texto ?? ''}
        pedirSenha={confirmacao?.pedirSenha}
        perigo={confirmacao?.acao === 'Excluir'}
        rotuloConfirmar={confirmacao?.acao === 'Excluir' ? 'Excluir conta' : 'Confirmar'}
        confirmar={executarAcaoConfirmada}
        cancelar={() => setConfirmacao(null)}
      />
    </SafeAreaView>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Cores.terciariaFundo,
  },
  tela: {
    padding: 20,
    paddingBottom: 35,
  },
  cabecalho: {
    alignItems: 'center',
    marginBottom: 18,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Cores.secundariaBase,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  rotulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaBase,
    letterSpacing: 1.5,
    fontSize: 11,
  },
  titulo: {
    fontFamily: Fontes.logo,
    color: Cores.secundariaEscura,
    fontSize: 27,
    textAlign: 'center',
    marginTop: 5,
  },
  subtitulo: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 13,
    paddingHorizontal: 13,
    marginVertical: 6,
  },
  campo: {
    flex: 1,
    height: 54,
    paddingHorizontal: 10,
    color: Cores.secundariaEscura,
    fontFamily: Fontes.baseRegular,
    fontSize: 15,
  },
  desde: {
    fontFamily: Fontes.baseRegular,
    color: Cores.textoSuave,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 14,
  },
  ajudaSenha: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  carregamento: {
    marginVertical: 20,
  },
})
