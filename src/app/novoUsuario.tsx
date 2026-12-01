
import { useRef, useState, useMemo } from 'react'
import { router } from 'expo-router'
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'

import { SafeAreaView } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { Fontes } from '@/constants/Fontes'
import { useAutenticacao } from '@/hooks/useAutenticacao'
import { Texto as Text } from '@/components/Texto'
import { Logo } from '@/components/Logo'
import { AcessibilidadePainel } from '@/components/AcessibilidadePainel'

export default function NovoUsuario() {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  // DADOS DO FORMULÁRIO
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')

  // CONTROLES
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false)
  const [cadastrando, setCadastrando] = useState(false)
  const cadastroEmAndamento = useRef(false)

  // AUTENTICAÇÃO
  const { criarAutenticacaoUsuario } = useAutenticacao()

  // FORMATAÇÃO DO NOME
  const formatarNome = (valor: string) => {
    setNome(
      valor
        .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, '')
        .replace(/\s{2,}/g, ' ')
        .slice(0, 80)
    )
  }

  // FORMATAÇÃO DO E-MAIL
  const formatarEmail = (valor: string) => {
    setEmail(
      valor
        .replace(/\s/g, '')
        .toLowerCase()
        .slice(0, 254)
    )
  }

  // FORÇA DA SENHA
  const calcularForcaSenha = () => {
    if (!senha) return 0

    let pontos = 0

    if (senha.length >= 8) pontos++
    if (/[a-z]/.test(senha) && /[A-Z]/.test(senha)) pontos++
    if (/\d/.test(senha)) pontos++
    if (/[^A-Za-z0-9]/.test(senha)) pontos++

    return pontos
  }

  const forcaSenha = calcularForcaSenha()

  const descricaoForca = () => {
    if (!senha) return ''
    if (forcaSenha <= 1) return 'Senha fraca'
    if (forcaSenha === 2) return 'Senha razoável'
    if (forcaSenha === 3) return 'Senha boa'
    return 'Senha forte'
  }

  const corForca = () => {
    if (forcaSenha <= 1) return Cores.senhaFraca
    if (forcaSenha === 2) return Cores.senhaMedia
    return Cores.senhaForte
  }

  // VALIDAÇÃO DOS CAMPOS
  const validarCampos = () => {
    if (nome.trim().length < 3) {
      Alert.alert(
        'Nome inválido',
        'Informe seu nome com pelo menos 3 caracteres.'
      )
      return false
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailValido.test(email)) {
      Alert.alert(
        'E-mail inválido',
        'Digite um endereço de e-mail válido.'
      )
      return false
    }

    if (senha.length < 8) {
      Alert.alert(
        'Senha inválida',
        'Sua senha deve possuir pelo menos 8 caracteres.'
      )
      return false
    }

    if (senha.length > 128) {
      Alert.alert(
        'Senha inválida',
        'A senha ultrapassou o limite permitido.'
      )
      return false
    }

    if (senha !== confirmarSenha) {
      Alert.alert(
        'Senhas diferentes',
        'A senha e a confirmação precisam ser iguais.'
      )
      return false
    }

    return true
  }

  // TRADUÇÃO DOS ERROS DO FIREBASE
  const traduzirErro = (erro: string) => {
    if (erro.includes('auth/email-already-in-use')) {
      return 'Este e-mail já está cadastrado. Faça login para continuar.'
    }

    if (erro.includes('auth/invalid-email')) {
      return 'O endereço de e-mail informado é inválido.'
    }

    if (erro.includes('auth/weak-password')) {
      return 'A senha informada é muito fraca.'
    }

    if (erro.includes('auth/network-request-failed')) {
      return 'Não foi possível conectar ao Firebase. Verifique sua internet.'
    }

    if (erro.includes('auth/too-many-requests')) {
      return 'Muitas tentativas de cadastro. Tente novamente mais tarde.'
    }

    if (erro.includes('auth/operation-not-allowed')) {
      return 'O cadastro por e-mail e senha não está habilitado no Firebase.'
    }

    if (erro.includes('permission-denied')) {
      return 'O Firebase não permitiu salvar os dados. Verifique as regras do Firestore.'
    }

    if (
      erro.includes('auth/invalid-api-key') ||
      erro.includes('auth/api-key-not-valid')
    ) {
      return 'Erro na configuração do Firebase. Verifique sua API Key.'
    }

    return erro || 'Não foi possível concluir o cadastro.'
  }

  // MENSAGEM DE SUCESSO
  const mostrarSucesso = () => {
    const mensagem =
      `Bem-vindo ao DigiWay, ${nome.trim()}!\n\n` +
      'Sua conta foi criada com sucesso.\n\n' +
      'Faça login para começar sua jornada de aprendizado.'

    if (Platform.OS === 'web') {
      window.alert(`Cadastro realizado!\n\n${mensagem}`)
      router.replace('/')
      return
    }

    Alert.alert(
      'Cadastro realizado com sucesso!',
      mensagem,
      [
        {
          text: 'Ir para o Login',
          onPress: () => router.replace('/'),
        },
      ],
      { cancelable: false }
    )
  }

  // CADASTRO NO FIREBASE
  const salvar = async () => {
    if (cadastroEmAndamento.current || !validarCampos()) {
      return
    }

    cadastroEmAndamento.current = true
    setCadastrando(true)

    const inicio = Date.now()

    try {
      console.log('[DigiWay] Iniciando cadastro...')

      // Essa função deve criar o usuário no Authentication,
      // salvar o perfil no Firestore e encerrar a sessão.
      const retorno = await criarAutenticacaoUsuario(
        email.trim().toLowerCase(),
        senha,
        nome.trim()
      )

      console.log(
        `[DigiWay] Cadastro finalizado em ${Date.now() - inicio} ms`
      )

      if (retorno !== 'sucesso') {
        Alert.alert(
          'Erro no cadastro',
          traduzirErro(String(retorno))
        )
        return
      }

      // NÃO fazemos outro signOut aqui.
      // O contexto já encerrou a sessão.

      setSenha('')
      setConfirmarSenha('')
      setMostrarSenha(false)
      setMostrarConfirmacao(false)

      mostrarSucesso()
    } catch (erro: any) {
      console.error('[DigiWay] Erro no cadastro:', erro)

      Alert.alert(
        'Erro ao cadastrar',
        traduzirErro(
          String(erro?.code ?? erro?.message ?? erro)
        )
      )
    } finally {
      cadastroEmAndamento.current = false
      setCadastrando(false)
    }
  }

  return (
    <SafeAreaView style={estilos.container}>
      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.tela}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ACESSIBILIDADE */}
          <View style={estilos.acessibilidade}>
            <AcessibilidadePainel />
          </View>

          {/* CARTÃO PRINCIPAL */}
          <View style={estilos.card}>
            <Logo style={estilos.logo} />

            <View style={estilos.icone}>
              <MaterialIcons
                name="person-add-alt-1"
                size={34}
                color={Cores.secundariaBase}
              />
            </View>

            <Text style={estilos.titulo}>
              Criar uma conta
            </Text>

            <Text style={estilos.subtitulo}>
              Comece sua jornada digital com o DigiWay.
              Aprenda no seu ritmo e acompanhe seu progresso.
            </Text>

            {/* NOME */}
            <Text style={estilos.label}>
              Nome completo
            </Text>

            <View style={estilos.inputWrap}>
              <MaterialIcons
                name="person-outline"
                size={21}
                color={Cores.secundariaBase}
              />

              <TextInput
                style={estilos.campo}
                placeholder="Digite seu nome completo"
                placeholderTextColor={Cores.textoSuave}
                value={nome}
                onChangeText={formatarNome}
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                maxLength={80}
                editable={!cadastrando}
                accessibilityLabel="Nome completo"
              />
            </View>

            {/* E-MAIL */}
            <Text style={estilos.label}>
              E-mail
            </Text>

            <View style={estilos.inputWrap}>
              <MaterialIcons
                name="email"
                size={21}
                color={Cores.secundariaBase}
              />

              <TextInput
                style={estilos.campo}
                placeholder="Digite seu e-mail"
                placeholderTextColor={Cores.textoSuave}
                value={email}
                onChangeText={formatarEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                maxLength={254}
                editable={!cadastrando}
                accessibilityLabel="Endereço de e-mail"
              />
            </View>

            {/* SENHA */}
            <Text style={estilos.label}>
              Senha
            </Text>

            <View style={estilos.inputWrap}>
              <MaterialIcons
                name="lock-outline"
                size={21}
                color={Cores.secundariaBase}
              />

              <TextInput
                style={estilos.campo}
                placeholder="Crie sua senha"
                placeholderTextColor={Cores.textoSuave}
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                maxLength={128}
                editable={!cadastrando}
                accessibilityLabel="Criar senha"
              />

              <Pressable
                style={estilos.botaoOlho}
                onPress={() => setMostrarSenha(!mostrarSenha)}
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
                }
              >
                <MaterialIcons
                  name={
                    mostrarSenha
                      ? 'visibility-off'
                      : 'visibility'
                  }
                  size={22}
                  color={Cores.secundariaBase}
                />
              </Pressable>
            </View>

            {/* FORÇA DA SENHA */}
            {senha.length > 0 && (
              <View style={estilos.forcaContainer}>
                <View style={estilos.forcaBarras}>
                  {[1, 2, 3, 4].map(nivel => (
                    <View
                      key={nivel}
                      style={[
                        estilos.forcaBarra,
                        {
                          backgroundColor:
                            nivel <= Math.max(1, forcaSenha)
                              ? corForca()
                              : Cores.primariaBase,
                        },
                      ]}
                    />
                  ))}
                </View>

                <Text
                  style={[
                    estilos.forcaTexto,
                    { color: corForca() },
                  ]}
                >
                  {descricaoForca()}
                </Text>
              </View>
            )}

            <Text style={estilos.dicaSenha}>
              Use pelo menos 8 caracteres.
              Prefira uma senha longa e diferente das
              utilizadas em outros aplicativos.
            </Text>

            {/* CONFIRMAR SENHA */}
            <Text style={estilos.label}>
              Confirmar senha
            </Text>

            <View style={estilos.inputWrap}>
              <MaterialIcons
                name="verified-user"
                size={21}
                color={Cores.secundariaBase}
              />

              <TextInput
                style={estilos.campo}
                placeholder="Digite a senha novamente"
                placeholderTextColor={Cores.textoSuave}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry={!mostrarConfirmacao}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={128}
                editable={!cadastrando}
                accessibilityLabel="Confirmar senha"
              />

              <Pressable
                style={estilos.botaoOlho}
                onPress={() =>
                  setMostrarConfirmacao(!mostrarConfirmacao)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarConfirmacao
                    ? 'Ocultar confirmação'
                    : 'Mostrar confirmação'
                }
              >
                <MaterialIcons
                  name={
                    mostrarConfirmacao
                      ? 'visibility-off'
                      : 'visibility'
                  }
                  size={22}
                  color={Cores.secundariaBase}
                />
              </Pressable>
            </View>

            {/* CONFIRMAÇÃO VISUAL */}
            {confirmarSenha.length > 0 && (
              <View style={estilos.validacao}>
                <MaterialIcons
                  name={
                    senha === confirmarSenha
                      ? 'check-circle'
                      : 'error-outline'
                  }
                  size={17}
                  color={
                    senha === confirmarSenha
                      ? Cores.senhaForte
                      : Cores.senhaFraca
                  }
                />

                <Text
                  style={[
                    estilos.validacaoTexto,
                    {
                      color:
                        senha === confirmarSenha
                          ? Cores.senhaForte
                          : Cores.senhaFraca,
                    },
                  ]}
                >
                  {senha === confirmarSenha
                    ? 'As senhas são iguais'
                    : 'As senhas não coincidem'}
                </Text>
              </View>
            )}

            {/* BOTÃO CADASTRAR */}
            <Pressable
              style={[
                estilos.botao,
                cadastrando && estilos.botaoDesativado,
              ]}
              onPress={salvar}
              disabled={cadastrando}
              accessibilityRole="button"
              accessibilityLabel="Cadastrar conta"
              accessibilityState={{
                disabled: cadastrando,
                busy: cadastrando,
              }}
            >
              {cadastrando ? (
                <>
                  <ActivityIndicator
                    size="small"
                    color={Cores.botaoTexto}
                  />

                  <Text style={estilos.botaoTexto}>
                    Cadastrando...
                  </Text>
                </>
              ) : (
                <>
                  <Text style={estilos.botaoTexto}>
                    Criar minha conta
                  </Text>

                  <MaterialIcons
                    name="check-circle-outline"
                    size={21}
                    color={Cores.botaoTexto}
                  />
                </>
              )}
            </Pressable>

            {/* VOLTAR AO LOGIN */}
            <Pressable
              style={estilos.cancelar}
              onPress={() => router.replace('/')}
              disabled={cadastrando}
              accessibilityRole="button"
              accessibilityLabel="Voltar para o Login"
            >
              <MaterialIcons
                name="arrow-back"
                size={19}
                color={Cores.secundariaBase}
              />

              <Text style={estilos.cancelarTexto}>
                Já tenho uma conta
              </Text>
            </Pressable>
          </View>

          <Text style={estilos.rodape}>
            DigiWay · Inclusão Digital
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Cores.primariaClara,
  },

  flex: {
    flex: 1,
  },

  tela: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 25,
  },

  acessibilidade: {
    marginBottom: 16,
  },

  card: {
    backgroundColor: Cores.terciariaFundo,
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: Cores.borda,
    shadowColor: Cores.secundariaEscura,
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 4,
  },

  logo: {
    width: 160,
    height: 68,
    alignSelf: 'center',
    marginBottom: 10,
  },

  icone: {
    width: 65,
    height: 65,
    borderRadius: 20,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Cores.primariaBase,
    marginBottom: 14,
  },

  titulo: {
    fontFamily: Fontes.logo,
    fontSize: 29,
    color: Cores.secundariaEscura,
    textAlign: 'center',
  },

  subtitulo: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 21,
  },

  label: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaEscura,
    fontSize: 13,
    marginTop: 13,
    marginBottom: 7,
  },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 13,
    paddingHorizontal: 13,
    minHeight: 54,
  },

  campo: {
    flex: 1,
    minWidth: 0,
    height: 54,
    paddingHorizontal: 10,
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaEscura,
    fontSize: 15,
  },

  botaoOlho: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  forcaContainer: {
    marginTop: 10,
  },

  forcaBarras: {
    flexDirection: 'row',
    gap: 5,
  },

  forcaBarra: {
    flex: 1,
    height: 5,
    borderRadius: 4,
  },

  forcaTexto: {
    fontFamily: Fontes.baseMedio,
    fontSize: 11,
    marginTop: 5,
  },

  dicaSenha: {
    fontFamily: Fontes.baseRegular,
    fontSize: 11,
    color: Cores.secundariaBase,
    lineHeight: 17,
    marginTop: 8,
  },

  validacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  validacaoTexto: {
    fontFamily: Fontes.baseRegular,
    fontSize: 12,
  },

  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Cores.botaoFundo,
    marginTop: 26,
    paddingHorizontal: 14,
  },

  botaoDesativado: {
    opacity: 0.65,
  },

  botaoTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.botaoTexto,
    fontSize: 16,
  },

  cancelar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    minHeight: 48,
    marginTop: 12,
  },

  cancelarTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaBase,
    fontSize: 14,
  },

  rodape: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
})
