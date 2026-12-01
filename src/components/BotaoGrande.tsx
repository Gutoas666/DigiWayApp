
import {
  Pressable,
  StyleSheet,
  GestureResponderEvent,
  View,
  ActivityIndicator,
} from 'react-native'

import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { Texto as Text } from '@/components/Texto'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'

type Icone = keyof typeof MaterialIcons.glyphMap

interface BotaoGrandeProps {
  rotulo: string
  onPress: (evento: GestureResponderEvent) => void
  variante?: 'primario' | 'secundario'
  icone?: Icone
  posicaoIcone?: 'esquerda' | 'direita'
  carregando?: boolean
  desativado?: boolean
  accessibilityHint?: string
}

export function BotaoGrande({
  rotulo,
  onPress,
  variante = 'primario',
  icone,
  posicaoIcone = 'direita',
  carregando = false,
  desativado = false,
  accessibilityHint,
}: BotaoGrandeProps) {
  const { altoContraste, reduzirMovimento } = useAcessibilidade()

  const primario = variante === 'primario'
  const bloqueado = desativado || carregando

  const corConteudo = altoContraste
    ? primario ? '#000000' : '#FFFFFF'
    : primario
      ? Cores.secundariaEscura
      : Cores.secundariaBase

  const renderizarIcone = () => {
    if (!icone || carregando) return null

    return (
      <MaterialIcons
        name={icone}
        size={21}
        color={corConteudo}
        accessible={false}
      />
    )
  }

  return (
    <Pressable
      style={({ pressed }) => [
        estilos.botao,

        primario
          ? estilos.primario
          : estilos.secundario,

        altoContraste && (
          primario
            ? estilos.primarioContraste
            : estilos.secundarioContraste
        ),

        bloqueado && estilos.desativado,

        pressed &&
          !bloqueado &&
          (
            reduzirMovimento
              ? estilos.pressionadoSemMovimento
              : estilos.pressionado
          ),
      ]}
      onPress={onPress}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        disabled: bloqueado,
        busy: carregando,
      }}
    >
      {/* ÍCONE ESQUERDO */}
      {!carregando && icone && posicaoIcone === 'esquerda' && (
        <View style={estilos.iconeEsquerda}>
          {renderizarIcone()}
        </View>
      )}

      {/* INDICADOR DE CARREGAMENTO */}
      {carregando && (
        <ActivityIndicator
          size="small"
          color={corConteudo}
          style={estilos.iconeEsquerda}
          accessibilityLabel="Carregando"
        />
      )}

      {/* TEXTO DO BOTÃO */}
      <Text
        style={[
          estilos.rotulo,
          {
            color: corConteudo,
          },
        ]}
      >
        {carregando ? 'Aguarde...' : rotulo}
      </Text>

      {/* ÍCONE DIREITO */}
      {!carregando && icone && posicaoIcone === 'direita' && (
        <View style={estilos.iconeDireita}>
          {renderizarIcone()}
        </View>
      )}
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  botao: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 54,
    width: '100%',
    borderRadius: 28,
    marginVertical: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  primario: {
    backgroundColor: Cores.primariaEscura,
  },

  secundario: {
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.primariaEscura,
  },

  primarioContraste: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
  },

  secundarioContraste: {
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  pressionado: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },

  pressionadoSemMovimento: {
    opacity: 0.82,
  },

  desativado: {
    opacity: 0.55,
  },

  rotulo: {
    fontFamily: Fontes.baseMedio,
    fontSize: Fontes.medio1,
    textAlign: 'center',
    flexShrink: 1,
  },

  iconeEsquerda: {
    marginRight: 9,
  },

  iconeDireita: {
    marginLeft: 9,
  },
})
