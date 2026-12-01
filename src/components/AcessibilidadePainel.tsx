
import { useState } from 'react'
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  View,
  ScrollView,
  Keyboard,
  useWindowDimensions,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'
import { Texto as Text } from '@/components/Texto'

type Icone = React.ComponentProps<typeof MaterialIcons>['name']

type OpcaoProps = {
  icone: Icone
  titulo: string
  descricao: string
  onPress: () => void
  ligado?: boolean
  acessibilidade: string
  altoContraste?: boolean
}

export function AcessibilidadePainel() {
  const [aberto, setAberto] = useState(false)

  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()

  const {
    nivelTexto,
    altoContraste,
    reduzirMovimento,
    alternarTextoMaior,
    alternarAltoContraste,
    alternarReducaoMovimento,
  } = useAcessibilidade()

  const textoNivel =
    nivelTexto === 'normal'
      ? 'Normal'
      : nivelTexto === 'grande'
        ? 'Grande'
        : 'Muito grande'

  const abrirPainel = () => {
    Keyboard.dismiss()
    setAberto(true)
  }

  const fecharPainel = () => {
    setAberto(false)
  }

  const corPrincipal = altoContraste
    ? '#FFFFFF'
    : Cores.secundariaEscura

  const corSecundaria = altoContraste
    ? '#FFFFFF'
    : Cores.secundariaBase

  const fundoModal = altoContraste
    ? '#111111'
    : Cores.terciariaFundo

  return (
    <>
      {/* BOTÃO DE ACESSIBILIDADE */}
      <Pressable
        style={({ pressed }) => [
          estilos.botao,
          pressed && estilos.pressionado,
        ]}
        onPress={abrirPainel}
        accessibilityRole="button"
        accessibilityLabel="Abrir opções de acessibilidade"
        accessibilityHint="Permite ajustar o texto, o contraste e as animações"
      >
        <MaterialIcons
          name="accessibility-new"
          size={24}
          color={Cores.secundariaBase}
        />

        <Text style={estilos.botaoTexto}>
          Acessibilidade
        </Text>
      </Pressable>

      {/* PAINEL */}
      <Modal
        visible={aberto}
        transparent
        statusBarTranslucent
        animationType={reduzirMovimento ? 'none' : 'slide'}
        onRequestClose={fecharPainel}
        accessibilityViewIsModal
      >
        <View style={estilos.overlay}>
          <Pressable
            style={estilos.areaExterna}
            onPress={fecharPainel}
            accessible={false}
          />

          <View
            style={[
              estilos.modal,
              {
                backgroundColor: fundoModal,
                maxHeight: height * 0.92,
                paddingBottom: Math.max(insets.bottom, 16),
              },
              altoContraste && estilos.modalContraste,
            ]}
          >
            {/* CABEÇALHO */}
            <View style={estilos.topo}>
              <View style={estilos.topoTexto}>
                <Text
                  style={[
                    estilos.rotulo,
                    { color: corSecundaria },
                  ]}
                >
                  INCLUSÃO DIGITAL
                </Text>

                <Text
                  style={[
                    estilos.titulo,
                    { color: corPrincipal },
                  ]}
                >
                  Acessibilidade
                </Text>
              </View>

              <Pressable
                style={[
                  estilos.fechar,
                  altoContraste && estilos.fecharContraste,
                ]}
                onPress={fecharPainel}
                accessibilityRole="button"
                accessibilityLabel="Fechar painel de acessibilidade"
                hitSlop={8}
              >
                <MaterialIcons
                  name="close"
                  size={25}
                  color={
                    altoContraste
                      ? '#000000'
                      : Cores.secundariaEscura
                  }
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={estilos.conteudo}
              nestedScrollEnabled
            >
              <Text
                style={[
                  estilos.explicacao,
                  { color: corSecundaria },
                ]}
              >
                Personalize sua experiência no DigiWay.
                Ajuste as opções conforme suas necessidades.
              </Text>

              {/* TAMANHO DO TEXTO */}
              <Opcao
                icone="format-size"
                titulo="Tamanho do texto"
                descricao={`Tamanho atual: ${textoNivel}. Toque para mudar.`}
                acessibilidade={`Tamanho do texto: ${textoNivel}`}
                onPress={alternarTextoMaior}
                altoContraste={altoContraste}
              />

              {/* ALTO CONTRASTE */}
              <Opcao
                icone="contrast"
                titulo="Alto contraste"
                descricao="Destaca as cores e melhora a diferenciação visual dos elementos compatíveis."
                acessibilidade="Alto contraste"
                ligado={altoContraste}
                onPress={alternarAltoContraste}
                altoContraste={altoContraste}
              />

              {/* REDUZIR MOVIMENTO */}
              <Opcao
                icone="motion-photos-off"
                titulo="Reduzir movimento"
                descricao="Desativa a animação de abertura do painel de acessibilidade."
                acessibilidade="Reduzir movimento"
                ligado={reduzirMovimento}
                onPress={alternarReducaoMovimento}
                altoContraste={altoContraste}
              />

              {/* DICA DE ACESSIBILIDADE */}
              <View
                style={[
                  estilos.dica,
                  altoContraste && estilos.dicaContraste,
                ]}
              >
                <MaterialIcons
                  name="record-voice-over"
                  size={25}
                  color={
                    altoContraste
                      ? '#FFFFFF'
                      : Cores.secundariaBase
                  }
                  accessible={false}
                />

                <View style={estilos.dicaConteudo}>
                  <Text
                    style={[
                      estilos.dicaTitulo,
                      altoContraste && estilos.textoBranco,
                    ]}
                  >
                    Leitor de tela
                  </Text>

                  <Text
                    style={[
                      estilos.dicaTexto,
                      altoContraste && estilos.textoBranco,
                    ]}
                  >
                    Você pode usar o TalkBack no Android
                    ou o VoiceOver no iPhone para navegar
                    pelo aplicativo utilizando recursos de voz.
                  </Text>
                </View>
              </View>

              {/* BOTÃO CONCLUIR */}
              <Pressable
                style={[
                  estilos.botaoConcluir,
                  altoContraste && estilos.botaoConcluirContraste,
                ]}
                onPress={fecharPainel}
                accessibilityRole="button"
                accessibilityLabel="Concluir ajustes de acessibilidade"
              >
                <MaterialIcons
                  name="check"
                  size={22}
                  color={
                    altoContraste
                      ? '#000000'
                      : Cores.secundariaEscura
                  }
                />

                <Text
                  style={[
                    estilos.concluirTexto,
                    altoContraste && estilos.textoPreto,
                  ]}
                >
                  Concluir
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  )
}

// COMPONENTE DE OPÇÃO

function Opcao({
  icone,
  titulo,
  descricao,
  onPress,
  ligado,
  acessibilidade,
  altoContraste = false,
}: OpcaoProps) {
  const temSwitch = typeof ligado === 'boolean'

  const conteudo = (
    <>
      <View
        style={[
          estilos.icone,
          altoContraste && estilos.iconeContraste,
        ]}
      >
        <MaterialIcons
          name={icone}
          size={24}
          color={
            altoContraste
              ? '#FFFFFF'
              : Cores.secundariaBase
          }
          accessible={false}
        />
      </View>

      <View style={estilos.opcaoConteudo}>
        <Text
          style={[
            estilos.opcaoTitulo,
            altoContraste && estilos.textoBranco,
          ]}
        >
          {titulo}
        </Text>

        <Text
          style={[
            estilos.opcaoDescricao,
            altoContraste && estilos.textoBranco,
          ]}
        >
          {descricao}
        </Text>
      </View>
    </>
  )

  if (temSwitch) {
    return (
      <View
        style={[
          estilos.opcao,
          altoContraste && estilos.opcaoContraste,
        ]}
      >
        {conteudo}

        <Switch
          value={ligado}
          onValueChange={() => onPress()}
          accessibilityLabel={acessibilidade}
          accessibilityHint={`Ativa ou desativa ${titulo}`}
          accessibilityRole="switch"
          trackColor={{
            false: altoContraste ? '#555555' : Cores.primariaBase,
            true: altoContraste ? '#FFFFFF' : Cores.secundariaBase,
          }}
          thumbColor={
            altoContraste
              ? ligado ? '#000000' : '#FFFFFF'
              : Cores.branco
          }
        />
      </View>
    )
  }

  return (
    <Pressable
      style={({ pressed }) => [
        estilos.opcao,
        altoContraste && estilos.opcaoContraste,
        pressed && estilos.pressionado,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={acessibilidade}
      accessibilityHint={`Altera ${titulo}`}
    >
      {conteudo}

      <MaterialIcons
        name="chevron-right"
        size={24}
        color={
          altoContraste
            ? '#FFFFFF'
            : Cores.secundariaBase
        }
        accessible={false}
      />
    </Pressable>
  )
}

const estilos = StyleSheet.create({
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    minHeight: 48,
    paddingHorizontal: 17,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Cores.primariaBase,
    backgroundColor: Cores.primariaClara,
  },

  botaoTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaEscura,
    fontSize: 14,
  },

  pressionado: {
    opacity: 0.75,
  },

  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },

  areaExterna: {
    ...StyleSheet.absoluteFillObject,
  },

  modal: {
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    paddingHorizontal: 20,
    paddingTop: 22,
    overflow: 'hidden',
  },

  modalContraste: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },

  topoTexto: {
    flex: 1,
  },

  rotulo: {
    fontFamily: Fontes.logoSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
  },

  titulo: {
    fontFamily: Fontes.logo,
    fontSize: 27,
    marginTop: 4,
  },

  fechar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Cores.branco,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fecharContraste: {
    backgroundColor: '#FFFFFF',
  },

  conteudo: {
    paddingTop: 8,
    paddingBottom: 16,
  },

  explicacao: {
    fontFamily: Fontes.baseRegular,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },

  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.primariaBase,
    borderRadius: 16,
    padding: 13,
    marginBottom: 11,
    minHeight: 76,
  },

  opcaoContraste: {
    backgroundColor: '#000000',
    borderColor: '#FFFFFF',
    borderWidth: 2,
  },

  icone: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconeContraste: {
    backgroundColor: '#333333',
  },

  opcaoConteudo: {
    flex: 1,
    minWidth: 0,
  },

  opcaoTitulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaEscura,
    fontSize: 15,
  },

  opcaoDescricao: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  dica: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 15,
    borderRadius: 15,
    backgroundColor: Cores.primariaClara,
    marginTop: 5,
    marginBottom: 20,
  },

  dicaContraste: {
    backgroundColor: '#222222',
    borderColor: '#FFFFFF',
    borderWidth: 1,
  },

  dicaConteudo: {
    flex: 1,
  },

  dicaTitulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaEscura,
    fontSize: 14,
    marginBottom: 4,
  },

  dicaTexto: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    lineHeight: 19,
  },

  botaoConcluir: {
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Cores.primariaEscura,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },

  botaoConcluirContraste: {
    backgroundColor: '#FFFFFF',
  },

  concluirTexto: {
    fontFamily: Fontes.baseMedio,
    fontSize: 15,
    color: Cores.secundariaEscura,
  },

  textoBranco: {
    color: '#FFFFFF',
  },

  textoPreto: {
    color: '#000000',
  },
})
