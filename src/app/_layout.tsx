
import { useEffect } from 'react'
import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native'

import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import {
  Stack,
  useRouter,
  useSegments,
  useRootNavigationState,
} from 'expo-router'

import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { AutenticacaoProvider } from '@/context/AutenticacaoContexto'
import { AcessibilidadeProvider } from '@/context/AcessibilidadeContexto'
import { useAutenticacao } from '@/hooks/useAutenticacao'

import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { Texto as Text } from '@/components/Texto'

// Mantém a Splash Screen enquanto o app inicializa.
void SplashScreen.preventAutoHideAsync().catch(console.warn)

function Validacoes() {
  const { usuarioContexto, carregando } = useAutenticacao()

  const segments = useSegments()
  const router = useRouter()
  const navigationState = useRootNavigationState()

  // Carregamento das fontes personalizadas.
  const [fontesCarregadas, erroFontes] = useFonts({
    InterRegular: require('../../assets/fonts/Inter-Regular.ttf'),
    InterMedio: require('../../assets/fonts/Inter-Medium.ttf'),
    SoraBold: require('../../assets/fonts/Sora-Bold.ttf'),
    SoraSemiBold: require('../../assets/fonts/Sora-SemiBold.ttf'),
    ...MaterialIcons.font,
  })

  const fontesProntas = fontesCarregadas || !!erroFontes

  // Verifica se a autenticação e as fontes estão prontas.
  const pronto = fontesProntas && !carregando

  // Fecha a Splash Screen quando a inicialização termina.
  useEffect(() => {
    if (pronto) {
      void SplashScreen.hideAsync().catch(console.warn)
    }
  }, [pronto])

  // Proteção das rotas.
  useEffect(() => {
    if (!pronto || !navigationState?.key || erroFontes) {
      return
    }

    const grupoAtual = segments[0]
    const grupoProtegido = grupoAtual === '(auth)'

    const autenticado = !!usuarioContexto

    // Usuário não autenticado tentando acessar rota privada.
    if (!autenticado && grupoProtegido) {
      router.replace('/')
      return
    }

    // Usuário autenticado acessando login ou cadastro.
    const rotaPublica =
      grupoAtual === undefined ||
      grupoAtual === 'index' ||
      grupoAtual === 'novoUsuario'

    if (autenticado && rotaPublica) {
      router.replace('/(auth)/home')
    }
  }, [
    pronto,
    navigationState?.key,
    erroFontes,
    usuarioContexto,
    segments,
    router,
  ])

  // Exibe erro caso as fontes não possam ser carregadas.
  if (erroFontes) {
    return (
      <View style={estilos.conteinerErro}>
        <MaterialIcons
          name="error-outline"
          size={44}
          color={Cores.secundariaClara}
        />

        <Text style={estilos.textoErro}>
          Não foi possível carregar os recursos do aplicativo.
        </Text>
      </View>
    )
  }

  // Exibe uma tela de carregamento.
  if (!pronto) {
    return (
      <View style={estilos.conteinerCarregamento}>
        <ActivityIndicator
          size="large"
          color={Cores.primariaClara}
        />

        <Text style={estilos.textoCarregamento}>
          Preparando o DigiWay...
        </Text>
      </View>
    )
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: Cores.terciariaFundo,
        },
      }}
    >
      <Stack.Screen name="index" />

      <Stack.Screen
        name="novoUsuario"
        options={{
          animation: 'slide_from_right',
        }}
      />

      <Stack.Screen
        name="(auth)"
        options={{
          headerShown: false,
          animation: 'fade',
        }}
      />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AcessibilidadeProvider>
        <AutenticacaoProvider>
          <StatusBar style="light" />
          <Validacoes />
        </AutenticacaoProvider>
      </AcessibilidadeProvider>
    </SafeAreaProvider>
  )
}

const estilos = StyleSheet.create({
  conteinerCarregamento: {
    flex: 1,
    backgroundColor: Cores.secundariaEscura,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },

  textoCarregamento: {
    color: Cores.primariaClara,
    fontFamily: Fontes.baseRegular,
    fontSize: 15,
    textAlign: 'center',
  },

  conteinerErro: {
    flex: 1,
    backgroundColor: Cores.primariaEscura,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    gap: 18,
  },

  textoErro: {
    color: Cores.secundariaClara,
    fontFamily: Fontes.baseRegular,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
})
