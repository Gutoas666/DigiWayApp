
import { Tabs } from 'expo-router'
import { StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { useMemo } from 'react'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'
import { Fontes } from '@/constants/Fontes'

export default function TabsLayout() {
  const Cores = useCores()
  const { altoContraste } = useAcessibilidade()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const insets = useSafeAreaInsets()

  const paddingInferior = Math.max(insets.bottom, 8)

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: Cores.textoSobreEscuro,
        tabBarInactiveTintColor: altoContraste ? '#C8C8C8' : Cores.textoSuave,

        tabBarLabelStyle: {
          fontFamily: Fontes.baseMedio,
          fontSize: 11,
          marginTop: 3,
        },

        tabBarIconStyle: {
          marginTop: 2,
        },

        tabBarItemStyle: {
          paddingVertical: 3,
          borderRadius: 12,
        },

        tabBarStyle: {
          ...estilos.barra,
          height: 64 + paddingInferior,
          paddingBottom: paddingInferior,
        },

        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Início',
          tabBarAccessibilityLabel: 'Página inicial',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'home' : 'home'}
              size={25}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="cursos"
        options={{
          title: 'Cursos',
          tabBarAccessibilityLabel: 'Cursos disponíveis',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'menu-book' : 'auto-stories'}
              size={25}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarAccessibilityLabel: 'Meu perfil',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'person' : 'person-outline'}
              size={25}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="sobre"
        options={{
          title: 'Sobre',
          tabBarAccessibilityLabel: 'Sobre o DigiWay',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'info' : 'info-outline'}
              size={25}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  barra: {
    backgroundColor: Cores.superficieEscura,
    borderTopWidth: 1,
    borderTopColor: Cores.secundariaBase,
    paddingTop: 8,
    paddingHorizontal: 5,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
})
