import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { Fontes } from '@/constants/Fontes'
import { Texto as Text } from '@/components/Texto'

type ModalConfirmacaoProps = {
  exibir: boolean
  titulo: string
  texto: string
  // Recebe a senha atual digitada (vazia quando 'pedirSenha' é falso).
  confirmar: (senhaAtual: string) => void
  cancelar: () => void
  // Pede a senha atual (necessária para alterar e-mail/senha ou excluir a conta).
  pedirSenha?: boolean
  perigo?: boolean
  rotuloConfirmar?: string
  carregando?: boolean
}

function Conteudo({
  titulo,
  texto,
  confirmar,
  cancelar,
  pedirSenha = false,
  perigo = false,
  rotuloConfirmar = 'Confirmar',
  carregando = false,
}: Omit<ModalConfirmacaoProps, 'exibir'>) {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)

  const bloqueado = carregando || (pedirSenha && senha.length === 0)
  const corPerigo = perigo ? Cores.erroTexto : Cores.secundariaBase

  return (
    <View style={estilos.overlay}>
      <View style={estilos.modal} accessibilityViewIsModal>
        <View style={estilos.icone}>
          <MaterialIcons
            name={perigo ? 'warning-amber' : 'help-outline'}
            size={32}
            color={corPerigo}
          />
        </View>

        <Text style={estilos.titulo}>{titulo}</Text>
        <Text style={estilos.texto}>{texto}</Text>

        {pedirSenha && (
          <View style={estilos.campoWrap}>
            <MaterialIcons name="lock-outline" size={20} color={Cores.secundariaBase} />
            <TextInput
              style={estilos.campo}
              placeholder="Digite sua senha atual"
              placeholderTextColor={Cores.textoSuave}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              maxLength={128}
              editable={!carregando}
              accessibilityLabel="Senha atual"
            />
            <Pressable
              onPress={() => setMostrarSenha(!mostrarSenha)}
              accessibilityRole="button"
              accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              hitSlop={10}
            >
              <MaterialIcons
                name={mostrarSenha ? 'visibility-off' : 'visibility'}
                size={22}
                color={Cores.secundariaBase}
              />
            </Pressable>
          </View>
        )}

        <Pressable
          style={[
            estilos.botaoConfirmar,
            perigo && estilos.botaoPerigo,
            bloqueado && estilos.desativado,
          ]}
          onPress={() => confirmar(senha)}
          disabled={bloqueado}
          accessibilityRole="button"
          accessibilityLabel={rotuloConfirmar}
          accessibilityState={{ disabled: bloqueado, busy: carregando }}
        >
          {carregando ? (
            <ActivityIndicator color={perigo ? Cores.branco : Cores.botaoTexto} />
          ) : (
            <Text style={[estilos.botaoConfirmarTexto, perigo && estilos.botaoPerigoTexto]}>
              {rotuloConfirmar}
            </Text>
          )}
        </Pressable>

        <Pressable
          style={estilos.botaoCancelar}
          onPress={cancelar}
          disabled={carregando}
          accessibilityRole="button"
          accessibilityLabel="Cancelar"
        >
          <Text style={estilos.botaoCancelarTexto}>Cancelar</Text>
        </Pressable>
      </View>
    </View>
  )
}

export function ModalConfirmacao({ exibir, ...resto }: ModalConfirmacaoProps) {
  return (
    <Modal
      transparent
      visible={exibir}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={resto.cancelar}
    >
      {/* O conteúdo só existe com o modal aberto: a senha digitada é descartada ao fechar. */}
      {exibir && <Conteudo {...resto} />}
    </Modal>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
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
    borderWidth: 1,
    borderColor: Cores.borda,
    padding: 25,
    alignItems: 'center',
  },
  icone: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  titulo: {
    fontFamily: Fontes.logoSemiBold,
    fontSize: 22,
    color: Cores.secundariaEscura,
    textAlign: 'center',
  },
  texto: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  campoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 13,
    paddingHorizontal: 13,
    marginBottom: 18,
  },
  campo: {
    flex: 1,
    height: 52,
    paddingHorizontal: 10,
    fontFamily: Fontes.baseRegular,
    fontSize: 15,
    color: Cores.secundariaEscura,
  },
  botaoConfirmar: {
    width: '100%',
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: Cores.botaoFundo,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  botaoPerigo: {
    backgroundColor: Cores.erroTexto,
  },
  desativado: {
    opacity: 0.55,
  },
  botaoConfirmarTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.botaoTexto,
    fontSize: 15,
  },
  botaoPerigoTexto: {
    color: Cores.branco,
  },
  botaoCancelar: {
    width: '100%',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  botaoCancelarTexto: {
    fontFamily: Fontes.baseMedio,
    color: Cores.secundariaBase,
    fontSize: 14,
  },
})
