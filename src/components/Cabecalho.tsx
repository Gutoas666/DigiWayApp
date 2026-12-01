
import { useState, useMemo } from 'react'
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  Modal,
  useWindowDimensions,
  Platform,
} from 'react-native'

import { router } from 'expo-router'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Fontes } from '@/constants/Fontes'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { autenticacao } from '@/services/Firebase'
import { useAutenticacao } from '@/hooks/useAutenticacao'
import { AcessibilidadePainel } from '@/components/AcessibilidadePainel'
import { Texto as Text } from '@/components/Texto'
import { Logo } from '@/components/Logo'

interface CabecalhoProps {
  titulo?: string
}

export function Cabecalho({
  titulo = 'DigiWay',
}: CabecalhoProps) {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const { deslogar } = useAutenticacao()

  const { width } = useWindowDimensions()
  const telaPequena = width < 380

  const [saindo, setSaindo] = useState(false)
  const [confirmacaoAberta, setConfirmacaoAberta] =
    useState(false)
  const [erroLogout, setErroLogout] = useState('')

  // CONFIRMAÇÃO
  const confirmarSaida = () => {
    if (saindo) return

    setErroLogout('')
    setConfirmacaoAberta(true)
  }

  const cancelarSaida = () => {
    if (saindo) return
    setConfirmacaoAberta(false)
  }

  // ENCERRA A SESSÃO
  const sair = async () => {
    if (saindo) return

    setSaindo(true)
    setErroLogout('')

    try {
      // 1. Encerra a autenticação no Firebase.
      await deslogar()

      // 3. Fecha o modal.
      setConfirmacaoAberta(false)

      // 4. Redireciona para a tela de Login.
      router.replace('/')

    } catch (erro: any) {
      console.error('Erro ao sair do DigiWay:', erro)

      setErroLogout(
        'Não foi possível concluir a saída. ' +
        'Verifique sua conexão e tente novamente.'
      )

      // Se o Firebase já encerrou a sessão,
      // o usuário não deve permanecer na área privada.
      if (!autenticacao.currentUser) {
        setConfirmacaoAberta(false)
        router.replace('/')
      }
    } finally {
      setSaindo(false)
    }
  }

  return (
    <>
      <View style={estilos.container}>
        {/* LINHA PRINCIPAL */}
        <View style={estilos.linhaPrincipal}>
          <Logo style={[
              estilos.logo,
              telaPequena && estilos.logoPequeno,
            ]} />

          <Text
            style={[
              estilos.titulo,
              telaPequena && estilos.tituloPequeno,
            ]}
            numberOfLines={1}
          >
            {titulo}
          </Text>

          {/* LOGOUT */}
          <Pressable
            style={({ pressed }) => [
              estilos.logout,
              pressed && estilos.pressionado,
              saindo && estilos.desativado,
            ]}
            onPress={confirmarSaida}
            disabled={saindo}
            accessibilityRole="button"
            accessibilityLabel="Sair da conta"
            accessibilityHint="Abre uma confirmação para encerrar sua sessão"
            accessibilityState={{
              disabled: saindo,
              busy: saindo,
            }}
          >
            {saindo ? (
              <ActivityIndicator
                size="small"
                color={Cores.textoSobreEscuro}
              />
            ) : (
              <MaterialIcons
                name="logout"
                size={23}
                color={Cores.textoSobreEscuro}
              />
            )}
          </Pressable>
        </View>

        {/* ACESSIBILIDADE */}
        <View style={estilos.areaAcessibilidade}>
          <AcessibilidadePainel />
        </View>
      </View>

      {/* MODAL DE CONFIRMAÇÃO */}
      <Modal
        transparent
        visible={confirmacaoAberta}
        animationType="fade"
        onRequestClose={cancelarSaida}
        statusBarTranslucent
      >
        <View style={estilos.overlay}>
          <View style={estilos.modal}>
            <View style={estilos.modalIcone}>
              <MaterialIcons
                name="logout"
                size={32}
                color={Cores.secundariaBase}
              />
            </View>

            <Text style={estilos.modalTitulo}>
              Sair do DigiWay?
            </Text>

            <Text style={estilos.modalDescricao}>
              Deseja realmente encerrar sua sessão?
              Você poderá entrar novamente usando seu
              e-mail e senha.
            </Text>

            {erroLogout !== '' && (
              <Text style={estilos.erro}>
                {erroLogout}
              </Text>
            )}

            <Pressable
              style={[
                estilos.botaoSair,
                saindo && estilos.desativado,
              ]}
              onPress={sair}
              disabled={saindo}
              accessibilityRole="button"
              accessibilityLabel="Confirmar saída"
            >
              {saindo ? (
                <ActivityIndicator
                  color={Cores.branco}
                />
              ) : (
                <>
                  <MaterialIcons
                    name="logout"
                    size={20}
                    color={Cores.branco}
                  />

                  <Text style={estilos.botaoSairTexto}>
                    Sim, sair da conta
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={estilos.botaoCancelar}
              onPress={cancelarSaida}
              disabled={saindo}
              accessibilityRole="button"
              accessibilityLabel="Cancelar saída"
            >
              <Text style={estilos.botaoCancelarTexto}>
                Continuar no DigiWay
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  container: {
    backgroundColor: Cores.superficieEscura,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Cores.secundariaBase,
  },

  linhaPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    gap: 10,
  },

  logo: {
    width: 92,
    height: 44,
  },

  logoPequeno: {
    width: 72,
    height: 38,
  },

  titulo: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fontes.logoSemiBold,
    fontSize: Fontes.medio2,
    color: Cores.textoSobreEscuro,
    textAlign: 'center',
  },

  tituloPequeno: {
    fontSize: 15,
  },

  logout: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(168,202,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pressionado: {
    opacity: 0.75,
  },

  desativado: {
    opacity: 0.5,
  },

  areaAcessibilidade: {
    alignItems: 'flex-end',
    marginTop: 8,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  modal: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Cores.terciariaFundo,
    borderRadius: 24,
    padding: 25,
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 10,
      },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },

  modalIcone: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  modalTitulo: {
    fontFamily: Fontes.logoSemiBold,
    fontSize: 23,
    color: Cores.secundariaEscura,
    textAlign: 'center',
  },

  modalDescricao: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 22,
  },

  erro: {
    fontFamily: Fontes.baseRegular,
    color: Cores.erroTexto,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },

  botaoSair: {
    width: '100%',
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Cores.secundariaBase,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  botaoSairTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.branco,
    fontSize: 15,
  },

  botaoCancelar: {
    width: '100%',
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  botaoCancelarTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaBase,
    fontSize: 14,
  },
})
