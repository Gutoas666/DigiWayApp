
import { useState, useMemo } from 'react'
import { router } from 'expo-router'
import {
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  View,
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

export default function Index() {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [entrando, setEntrando] = useState(false)

  const { validarUsuario } = useAutenticacao()

  // Formata o e-mail automaticamente.
  const formatarEmail = (valor: string) => {
    setEmail(
      valor
        .replace(/\s/g, '')
        .toLowerCase()
        .slice(0, 254)
    )
  }

  // Validação dos campos.
  const validarCampos = () => {
    if (!email.trim()) {
      Alert.alert('Campo obrigatório', 'Informe seu e-mail.')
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

    if (!senha) {
      Alert.alert('Campo obrigatório', 'Informe sua senha.')
      return false
    }

    return true
  }

  // Traduz os principais erros de autenticação.
  const traduzirErro = (mensagem: string) => {
    if (
      mensagem.includes('auth/invalid-credential') ||
      mensagem.includes('auth/wrong-password') ||
      mensagem.includes('auth/user-not-found') ||
      mensagem.includes('auth/invalid-login-credentials')
    ) {
      return 'E-mail ou senha incorretos.'
    }

    if (mensagem.includes('auth/network-request-failed')) {
      return 'Não foi possível conectar. Verifique sua internet.'
    }

    if (mensagem.includes('auth/too-many-requests')) {
      return 'Muitas tentativas de login. Tente novamente mais tarde.'
    }

    if (mensagem.includes('auth/user-disabled')) {
      return 'Esta conta foi desativada.'
    }

    if (
      mensagem.includes('auth/invalid-api-key') ||
      mensagem.includes('auth/api-key-not-valid')
    ) {
      return 'Erro na configuração do Firebase. Verifique a chave de API.'
    }

    return mensagem || 'Não foi possível entrar. Tente novamente.'
  }

  // Realiza a autenticação.
  const verificarUsuario = async () => {
    if (entrando || !validarCampos()) return

    setEntrando(true)

    try {
      const retorno = await validarUsuario(email, senha)

      if (retorno !== 'sucesso') {
        Alert.alert(
          'Falha de autenticação',
          traduzirErro(String(retorno))
        )
        return
      }

      router.replace('/(auth)/home')
    } catch (erro: any) {
      console.error('Erro ao realizar login:', erro)

      Alert.alert(
        'Erro ao entrar',
        traduzirErro(String(erro?.code ?? erro?.message ?? ''))
      )
    } finally {
      setEntrando(false)
    }
  }

  return (
    <SafeAreaView style={estilos.conteiner}>
      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* FUNDO DECORATIVO */}
        <View
          style={estilos.topoDecorativo}
          pointerEvents="none"
        >
          <View style={estilos.orb} />
        </View>

        <ScrollView
          contentContainerStyle={estilos.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ACESSIBILIDADE */}
          <View style={estilos.acessibilidade}>
            <AcessibilidadePainel />
          </View>

          {/* LOGIN */}
          <View style={estilos.card}>
            <Logo style={estilos.logo} />

            <Text style={estilos.titulo}>
              Bem-vindo ao DigiWay
            </Text>

            <Text style={estilos.subtitulo}>
              Aprenda, pratique e descubra novas possibilidades
              no mundo digital.
            </Text>

            {/* CAMPO E-MAIL */}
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
                textContentType="username"
                maxLength={254}
                editable={!entrando}
                returnKeyType="next"
                accessibilityLabel="Endereço de e-mail"
              />
            </View>

            {/* CAMPO SENHA */}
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
                placeholder="Digite sua senha"
                placeholderTextColor={Cores.textoSuave}
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                maxLength={128}
                editable={!entrando}
                returnKeyType="done"
                onSubmitEditing={verificarUsuario}
                accessibilityLabel="Senha"
              />

              <Pressable
                onPress={() => setMostrarSenha(!mostrarSenha)}
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
                }
                hitSlop={10}
                style={estilos.botaoOlho}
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

            {/* BOTÃO ENTRAR */}
            <Pressable
              style={[
                estilos.botao,
                entrando && estilos.botaoDesativado,
              ]}
              onPress={verificarUsuario}
              disabled={entrando}
              accessibilityRole="button"
              accessibilityLabel="Entrar no DigiWay"
              accessibilityState={{ disabled: entrando, busy: entrando }}
            >
              {entrando ? (
                <>
                  <ActivityIndicator
                    size="small"
                    color={Cores.botaoTexto}
                  />

                  <Text style={estilos.rotulo}>
                    Entrando...
                  </Text>
                </>
              ) : (
                <>
                  <Text style={estilos.rotulo}>
                    Entrar
                  </Text>

                  <MaterialIcons
                    name="arrow-forward"
                    size={21}
                    color={Cores.botaoTexto}
                  />
                </>
              )}
            </Pressable>

            {/* CRIAR CONTA */}
            <View style={estilos.divisor}>
              <View style={estilos.linha} />

              <Text style={estilos.divisorTexto}>
                ou
              </Text>

              <View style={estilos.linha} />
            </View>

            <Pressable
              style={estilos.criar}
              onPress={() => router.push('/novoUsuario')}
              disabled={entrando}
              accessibilityRole="button"
              accessibilityLabel="Criar uma conta"
              accessibilityHint="Abre a tela de cadastro"
            >
              <MaterialIcons
                name="person-add-alt-1"
                size={21}
                color={Cores.secundariaBase}
              />

              <Text style={estilos.criarTexto}>
                Criar uma conta
              </Text>
            </Pressable>
          </View>

          {/* RODAPÉ */}
          <View style={estilos.rodapeWrap}>
            <MaterialIcons
              name="school"
              size={19}
              color={Cores.secundariaBase}
            />

            <Text style={estilos.rodape}>
              DigiWay · Inclusão Digital
            </Text>

            <Text style={estilos.rodapeSecundario}>
              Aprender tecnologia é para todos.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  conteiner: {
    flex: 1,
    backgroundColor: Cores.primariaClara,
  },

  flex: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },

  topoDecorativo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: Cores.superficieEscura,
    overflow: 'hidden',
  },

  orb: {
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: Cores.decoracao,
    position: 'absolute',
    right: -65,
    top: -100,
    opacity: 0.7,
  },

  acessibilidade: {
    marginBottom: 18,
  },

  card: {
    backgroundColor: Cores.terciariaFundo,
    borderRadius: 26,
    padding: 24,
    borderWidth: 1,
    borderColor: Cores.borda,
    shadowColor: Cores.secundariaEscura,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 5,
  },

  logo: {
    width: 185,
    height: 78,
    alignSelf: 'center',
    marginBottom: 12,
  },

  titulo: {
    fontFamily: Fontes.logo,
    fontSize: 26,
    lineHeight: 33,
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
    marginBottom: 24,
  },

  label: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaEscura,
    fontSize: 13,
    marginTop: 12,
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
    paddingHorizontal: 11,
    fontFamily: Fontes.baseRegular,
    fontSize: 15,
    color: Cores.secundariaEscura,
  },

  botaoOlho: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Cores.botaoFundo,
    marginTop: 25,
    paddingHorizontal: 15,
  },

  botaoDesativado: {
    opacity: 0.7,
  },

  rotulo: {
    fontFamily: Fontes.baseMedio,
    color: Cores.botaoTexto,
    fontSize: 16,
  },

  divisor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
    marginBottom: 12,
  },

  linha: {
    flex: 1,
    height: 1,
    backgroundColor: Cores.primariaBase,
  },

  divisorTexto: {
    fontFamily: Fontes.baseRegular,
    color: Cores.textoSuave,
    fontSize: 12,
  },

  criar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 14,
  },

  criarTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaBase,
    fontSize: 14,
  },

  rodapeWrap: {
    alignItems: 'center',
    marginTop: 25,
    gap: 5,
  },

  rodape: {
    fontFamily: Fontes.baseMedio,
    fontSize: 12,
    color: Cores.secundariaBase,
  },

  rodapeSecundario: {
    fontFamily: Fontes.baseRegular,
    fontSize: 11,
    color: Cores.secundariaBase,
    textAlign: 'center',
  },
})
