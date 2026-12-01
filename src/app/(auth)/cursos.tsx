

import { useCallback, useMemo, useState } from 'react'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Alert } from 'react-native'
import { lerProgresso, atualizarProgresso } from '@/utils/progressoCursos'

import {

  Linking,

  Modal,

  Pressable,

  ScrollView,

  StyleSheet,

  TouchableOpacity,

  View,

} from 'react-native'

import { SafeAreaView } from 'react-native-safe-area-context'

import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Cabecalho } from '@/components/Cabecalho'

import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'

import { Fontes } from '@/constants/Fontes'

import { Texto as Text } from '@/components/Texto'

import { CURSOS, PERGUNTAS, type Curso } from '@/constants/CatalogoCursos'

const ICONES: Record<string, any> = {

  Base: 'computer', Segurança: 'shield', Produtividade: 'work-outline', Aplicativos: 'apps', Criatividade: 'photo-library', Comunicação: 'forum', Financeiro: 'payments', 'Bem-estar': 'favorite-border', Cidadania: 'account-balance', Leitura: 'menu-book', Tecnologia: 'auto-awesome', Aprendizado: 'school', Dispositivos: 'tablet',

}

export default function Cursos() {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const { continuar } = useLocalSearchParams<{ continuar?: string }>()
  const [selecionado, setSelecionado] = useState<Curso | null>(null)
  const [aba, setAba] = useState<'conteudo' | 'atividades'>('conteudo')
  const [concluidas, setConcluidas] = useState<Record<number, number>>({})
  const [respostas, setRespostas] = useState<Record<string, number>>({})
  const [atividadesConcluidas, setAtividadesConcluidas] = useState<Record<string, boolean>>({})

  useFocusEffect(useCallback(() => {
    let ativo = true
    lerProgresso().then(dados => {
      if (!ativo) return
      setConcluidas(dados.aulasConcluidas)
      setRespostas(dados.respostas)
      setAtividadesConcluidas(dados.atividadesConcluidas)
      const id = Number(continuar)
      if (continuar && Number.isInteger(id)) {
        const item = CURSOS.find(c => c.id === id)
        if (item) {
          setSelecionado({ ...item, perguntas: PERGUNTAS[item.id] ?? [] })
          setAba('conteudo')
        }
        // Evita reabrir automaticamente em visitas posteriores.
        router.setParams({ continuar: '' })
      }
    }).catch(() => {
      if (ativo) Alert.alert('Progresso', 'Não foi possível carregar o progresso salvo.')
    })
    return () => { ativo = false }
  }, [continuar]))

  const progresso = useMemo(() => {
    if (!selecionado) return 0
    return Math.round(((concluidas[selecionado.id] || 0) / selecionado.aulas.length) * 100)
  }, [concluidas, selecionado])

  const abrirCurso = (item: Curso) => {
    setSelecionado({ ...item, perguntas: PERGUNTAS[item.id] ?? [] })
    setAba('conteudo')
    atualizarProgresso(anterior => ({ ...anterior, ultimoCursoId: item.id }))
      .catch(() => Alert.alert('Aviso', 'Não foi possível registrar o curso atual.'))
  }

  const concluirProximaAula = () => {
    if (!selecionado) return
    const id = selecionado.id
    const total = selecionado.aulas.length
    if ((concluidas[id] ?? 0) >= total) return
    setConcluidas(estado => ({ ...estado, [id]: Math.min(total, (estado[id] ?? 0) + 1) }))
    atualizarProgresso(anterior => ({
      ...anterior,
      ultimoCursoId: id,
      aulasConcluidas: {
        ...anterior.aulasConcluidas,
        [id]: Math.min(total, (anterior.aulasConcluidas[id] ?? 0) + 1),
      },
    })).catch(() => Alert.alert('Aviso', 'Não foi possível salvar o progresso.'))
  }

  const marcarAtividade = (id: number, index: number) => {
    const chave = `${id}-${index}`
    setAtividadesConcluidas(estado => ({ ...estado, [chave]: !estado[chave] }))
    atualizarProgresso(anterior => ({
      ...anterior,
      ultimoCursoId: id,
      atividadesConcluidas: {
        ...anterior.atividadesConcluidas,
        [chave]: !anterior.atividadesConcluidas[chave],
      },
    })).catch(() => Alert.alert('Aviso', 'Não foi possível salvar a atividade.'))
  }

  const responder = (id: number, index: number, opcao: number) => {
    const chave = `${id}-${index}`
    setRespostas(estado => ({ ...estado, [chave]: opcao }))
    atualizarProgresso(anterior => ({
      ...anterior,
      ultimoCursoId: id,
      respostas: { ...anterior.respostas, [chave]: opcao },
    })).catch(() => Alert.alert('Aviso', 'Não foi possível salvar a resposta.'))
  }

  const abrirVideo = async () => {

    if (!selecionado) return

    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(selecionado.videoBusca)}`

    await Linking.openURL(url)

  }

  return (

    <SafeAreaView style={estilos.conteiner}>

      <Cabecalho titulo="Cursos" />

      <ScrollView contentContainerStyle={estilos.lista} showsVerticalScrollIndicator={false}>

        <View style={estilos.hero}>

          <Text style={estilos.rotulo}>APRENDIZADO DIGIWAY</Text>

          <Text style={estilos.titulo}>Aprenda fazendo</Text>

          <Text style={estilos.subtitulo}>Conteúdo prático, atividades e indicações de vídeos para transformar cada curso em uma experiência de aprendizagem.</Text>

        </View>

        {CURSOS.map((item) => {

          const feito = concluidas[item.id] || 0

          const percentual = Math.round((feito / item.aulas.length) * 100)

          return (

            <TouchableOpacity key={item.id} style={estilos.card} activeOpacity={0.84} onPress={() => abrirCurso(item)} accessibilityRole="button" accessibilityLabel={`Abrir curso ${item.titulo}`} accessibilityHint="Abre aulas, atividades, perguntas e vídeos do curso">

              <View style={estilos.icone}>

                <MaterialIcons name={ICONES[item.categoria]} size={27} color={Cores.secundariaBase} />

              </View>

              <View style={estilos.cardTexto}>

                <View style={estilos.tags}><Text style={estilos.categoria}>{item.categoria}</Text><Text style={estilos.nivel}>{item.nivel}</Text></View>

                <Text style={estilos.cardTitulo}>{item.titulo}</Text>

                <Text style={estilos.cardDescricao}>{item.descricao}</Text>

                <View style={estilos.progressoLinha}><View style={[estilos.progressoFill, { width: `${percentual}%` }]} /></View>

                <View style={estilos.rodape}>

                  <MaterialIcons name="play-lesson" size={14} color={Cores.secundariaBase} />

                  <Text style={estilos.cardMeta}>{feito}/{item.aulas.length} aulas</Text>

                  <MaterialIcons name="schedule" size={14} color={Cores.secundariaBase} />

                  <Text style={estilos.cardMeta}>{item.duracao}</Text>

                </View>

              </View>

              <MaterialIcons name="chevron-right" size={26} color={Cores.secundariaBase} />

            </TouchableOpacity>

          )

        })}

      </ScrollView>

      <Modal transparent visible={!!selecionado} animationType="slide" onRequestClose={() => setSelecionado(null)}>

        <View style={estilos.overlay}>

          <View style={estilos.modal}>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={estilos.modalConteudo}>

              <View style={estilos.modalTopo}>

                <View style={estilos.modalIcon}><MaterialIcons name={selecionado ? ICONES[selecionado.categoria] : 'school'} size={32} color={Cores.secundariaBase} /></View>

                <Pressable style={estilos.fechar} onPress={() => setSelecionado(null)} accessibilityRole="button" accessibilityLabel="Fechar curso"><MaterialIcons name="close" size={24} color={Cores.secundariaEscura} /></Pressable>

              </View>

              <Text style={estilos.modalCategoria}>{selecionado?.categoria} · {selecionado?.nivel}</Text>

              <Text style={estilos.modalTitulo}>{selecionado?.titulo}</Text>

              <Text style={estilos.modalTexto}>{selecionado?.objetivo}</Text>

              <View style={estilos.progressoBox}>

                <View style={estilos.progressoInfo}><Text style={estilos.progressoTitulo}>Seu progresso</Text><Text style={estilos.progressoPercentual}>{progresso}%</Text></View>

                <View style={estilos.progressoLinhaGrande}><View style={[estilos.progressoFill, { width: `${progresso}%` }]} /></View>

              </View>

              <View style={estilos.abas}>

                <Pressable onPress={() => setAba('conteudo')} style={[estilos.aba, aba === 'conteudo' && estilos.abaAtiva]} accessibilityRole="tab" accessibilityState={{ selected: aba === 'conteudo' }} accessibilityLabel="Aulas"><Text style={[estilos.abaTexto, aba === 'conteudo' && estilos.abaTextoAtivo]}>Aulas</Text></Pressable>

                <Pressable onPress={() => setAba('atividades')} style={[estilos.aba, aba === 'atividades' && estilos.abaAtiva]} accessibilityRole="tab" accessibilityState={{ selected: aba === 'atividades' }} accessibilityLabel="Atividades e perguntas"><Text style={[estilos.abaTexto, aba === 'atividades' && estilos.abaTextoAtivo]}>Atividades</Text></Pressable>

              </View>

              {aba === 'conteudo' && selecionado && (

                <View>

                  {selecionado.aulas.map((aula, index) => {

                    const concluida = index < (concluidas[selecionado.id] || 0)

                    return (

                      <View key={aula.titulo} style={estilos.aulaCard}>

                        <View style={[estilos.numeroAula, concluida && estilos.numeroAulaConcluida]}>

                          <Text style={estilos.numeroAulaTexto}>{concluida ? '✓' : index + 1}</Text>

                        </View>

                        <View style={estilos.aulaTexto}><Text style={estilos.aulaTitulo}>{aula.titulo}</Text><Text style={estilos.aulaConteudo}>{aula.conteudo}</Text></View>

                      </View>

                    )

                  })}

                  <Pressable style={estilos.botaoPrincipal} onPress={concluirProximaAula} disabled={progresso === 100} accessibilityRole="button" accessibilityLabel="Marcar próxima aula como concluída">

                    <MaterialIcons name="check-circle-outline" size={21} color={Cores.botaoTexto} />

                    <Text style={estilos.botaoPrincipalTexto}>{progresso === 100 ? 'Curso concluído' : 'Marcar próxima aula como concluída'}</Text>

                  </Pressable>

                </View>

              )}

              {aba === 'atividades' && selecionado && (

                <View>

                  {selecionado.atividades.map((atividade, index) => (

                    <Pressable key={atividade.titulo} style={[estilos.atividadeCard, atividadesConcluidas[`${selecionado.id}-${index}`] && estilos.atividadeConcluida]} onPress={() => marcarAtividade(selecionado.id, index)} accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(atividadesConcluidas[`${selecionado.id}-${index}`]) }} accessibilityLabel={`${atividade.titulo}. ${atividadesConcluidas[`${selecionado.id}-${index}`] ? 'Concluída' : 'Não concluída'}`}>

                      <View style={[estilos.atividadeIcon, atividadesConcluidas[`${selecionado.id}-${index}`] && estilos.atividadeIconConcluida]}><MaterialIcons name={atividadesConcluidas[`${selecionado.id}-${index}`] ? 'check' : 'assignment'} size={22} color={Cores.secundariaBase} /></View>

                      <View style={estilos.aulaTexto}><Text style={estilos.aulaTitulo}>{index + 1}. {atividade.titulo}</Text><Text style={estilos.aulaConteudo}>{atividade.instrucao}</Text><Text style={estilos.marcarAtividade}>{atividadesConcluidas[`${selecionado.id}-${index}`] ? 'Atividade concluída' : 'Toque para marcar como concluída'}</Text></View>

                    </Pressable>

                  ))}

                  <Text style={estilos.dica}>Dica: faça as atividades fora do aplicativo e use o espaço para praticar. O objetivo é transformar o conteúdo em uma habilidade real.</Text>

                </View>

              )}

              {aba === 'atividades' && selecionado && (

                <View style={estilos.quizBox}>

                  <View style={estilos.quizCabecalho}>

                    <MaterialIcons name="quiz" size={24} color={Cores.secundariaBase} />

                    <View style={{ flex: 1 }}><Text style={estilos.quizTitulo}>Teste seus conhecimentos</Text><Text style={estilos.quizSubtitulo}>Responda e confira a explicação de cada questão. {Object.entries(respostas).filter(([chave]) => chave.startsWith(`${selecionado.id}-`)).filter(([chave, valor]) => valor === selecionado.perguntas?.[Number(chave.split('-')[1])]?.correta).length}/{selecionado.perguntas?.length ?? 0} corretas.</Text></View>

                  </View>

                  {(selecionado.perguntas ?? []).map((q, qIndex) => {

                    const chave = `${selecionado.id}-${qIndex}`

                    const resposta = respostas[chave]

                    const respondeu = typeof resposta === 'number'

                    return <View key={chave} style={estilos.questao}>

                      <Text style={estilos.questaoNumero}>QUESTÃO {qIndex + 1}</Text>

                      <Text style={estilos.questaoTexto}>{q.pergunta}</Text>

                      {q.opcoes.map((opcao, opcaoIndex) => {

                        const selecionada = resposta === opcaoIndex

                        const correta = respondeu && q.correta === opcaoIndex

                        const errada = respondeu && selecionada && !correta

                        return <Pressable key={opcao} style={[estilos.opcaoQuiz, selecionada && estilos.opcaoSelecionada, correta && estilos.opcaoCorreta, errada && estilos.opcaoErrada]} onPress={() => responder(selecionado.id, qIndex, opcaoIndex)} accessibilityRole="radio" accessibilityState={{ selected: selecionada }} accessibilityLabel={`Alternativa ${opcaoIndex + 1}: ${opcao}`}>

                          <View style={[estilos.radio, selecionada && estilos.radioSelecionado]}>{selecionada && <View style={estilos.radioPonto} />}</View>

                          <Text style={estilos.opcaoTexto}>{opcao}</Text>

                        </Pressable>

                      })}

                      {respondeu && <View style={[estilos.feedback, resposta === q.correta ? estilos.feedbackCerto : estilos.feedbackErro]}>

                        <MaterialIcons name={resposta === q.correta ? 'check-circle' : 'info'} size={20} color={resposta === q.correta ? Cores.okTexto : Cores.avisoTexto} />

                        <View style={{ flex: 1 }}><Text style={estilos.feedbackTitulo}>{resposta === q.correta ? 'Resposta correta!' : 'Quase lá!'}</Text><Text style={estilos.feedbackTexto}>{q.explicacao}</Text></View>

                      </View>}

                    </View>

                  })}

                </View>

              )}

              <Pressable style={estilos.videoBotao} onPress={abrirVideo} accessibilityRole="link" accessibilityLabel={`Abrir vídeos recomendados para ${selecionado?.titulo ?? 'este curso'}`}>

                <MaterialIcons name="play-circle-filled" size={24} color={Cores.branco} />

                <View style={{ flex: 1 }}><Text style={estilos.videoTitulo}>Vídeos recomendados</Text><Text style={estilos.videoTexto}>Abrir no YouTube uma seleção de vídeos sobre este tema</Text></View>

                <MaterialIcons name="open-in-new" size={19} color={Cores.branco} />

              </Pressable>

            </ScrollView>

          </View>

        </View>

      </Modal>

    </SafeAreaView>

  )

}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({

  conteiner: { flex: 1, backgroundColor: Cores.terciariaFundo },

  lista: { padding: 16, paddingBottom: 35 },

  hero: { paddingHorizontal: 6, paddingTop: 8, paddingBottom: 20 },

  rotulo: { fontFamily: Fontes.logoSemiBold, fontSize: 11, letterSpacing: 1.5, color: Cores.secundariaBase, marginBottom: 7 },

  titulo: { fontFamily: Fontes.logo, fontSize: 28, lineHeight: 34, color: Cores.secundariaEscura },

  subtitulo: { fontFamily: Fontes.baseRegular, fontSize: 14, lineHeight: 21, color: Cores.secundariaBase, marginTop: 9 },

  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Cores.branco, borderRadius: 18, padding: 14, marginBottom: 11, borderWidth: 1, borderColor: Cores.borda },

  icone: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: Cores.primariaBase, marginRight: 12 },

  cardTexto: { flex: 1, marginRight: 7 },

  tags: { flexDirection: 'row', gap: 6, marginBottom: 6 },

  categoria: { color: Cores.secundariaBase, backgroundColor: Cores.primariaClara, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, fontFamily: Fontes.baseMedio, fontSize: 10 },

  nivel: { color: Cores.secundariaBase, backgroundColor: Cores.primariaBase, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, fontFamily: Fontes.baseMedio, fontSize: 10 },

  cardTitulo: { fontFamily: Fontes.logoSemiBold, fontSize: 15, color: Cores.secundariaEscura, marginBottom: 4 },

  cardDescricao: { fontFamily: Fontes.baseRegular, fontSize: 12, lineHeight: 18, color: Cores.textoSuave },

  progressoLinha: { height: 5, borderRadius: 4, backgroundColor: Cores.primariaClara, overflow: 'hidden', marginTop: 9 },

  progressoFill: { height: '100%', borderRadius: 4, backgroundColor: Cores.secundariaClara },

  rodape: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },

  cardMeta: { fontFamily: Fontes.baseMedio, fontSize: 11, color: Cores.secundariaBase, marginRight: 5 },

  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(26,15,46,0.55)' },

  modal: { maxHeight: '92%', backgroundColor: Cores.terciariaFundo, borderTopLeftRadius: 28, borderTopRightRadius: 28 },

  modalConteudo: { padding: 24, paddingBottom: 38 },

  modalTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  modalIcon: { width: 60, height: 60, borderRadius: 16, backgroundColor: Cores.primariaBase, alignItems: 'center', justifyContent: 'center' },

  fechar: { width: 42, height: 42, borderRadius: 21, backgroundColor: Cores.branco, alignItems: 'center', justifyContent: 'center' },

  modalCategoria: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaBase, fontSize: 12, textTransform: 'uppercase', marginTop: 15 },

  modalTitulo: { fontFamily: Fontes.logo, color: Cores.secundariaEscura, fontSize: 25, lineHeight: 31, marginTop: 5 },

  modalTexto: { fontFamily: Fontes.baseRegular, color: Cores.secundariaBase, fontSize: 15, lineHeight: 23, marginTop: 10 },

  progressoBox: { backgroundColor: Cores.branco, borderRadius: 16, padding: 14, marginTop: 18, borderWidth: 1, borderColor: Cores.borda },

  progressoInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 },

  progressoTitulo: { fontFamily: Fontes.baseMedio, color: Cores.secundariaEscura, fontSize: 13 },

  progressoPercentual: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaBase, fontSize: 13 },

  progressoLinhaGrande: { height: 8, borderRadius: 6, backgroundColor: Cores.primariaClara, overflow: 'hidden' },

  abas: { flexDirection: 'row', backgroundColor: Cores.primariaClara, borderRadius: 14, padding: 4, marginTop: 18, marginBottom: 14 },

  aba: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 11 },

  abaAtiva: { backgroundColor: Cores.branco },

  abaTexto: { fontFamily: Fontes.baseMedio, color: Cores.textoSuave, fontSize: 13 },

  abaTextoAtivo: { color: Cores.secundariaEscura },

  aulaCard: { flexDirection: 'row', backgroundColor: Cores.branco, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Cores.borda },

  numeroAula: { width: 34, height: 34, borderRadius: 17, backgroundColor: Cores.primariaBase, alignItems: 'center', justifyContent: 'center', marginRight: 11 },

  numeroAulaConcluida: { backgroundColor: Cores.primariaEscura },

  numeroAulaTexto: { fontFamily: Fontes.baseMedio, color: Cores.secundariaEscura, fontSize: 13 },

  aulaTexto: { flex: 1 },

  aulaTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 14, marginBottom: 5 },

  aulaConteudo: { fontFamily: Fontes.baseRegular, color: Cores.textoSuave, fontSize: 13, lineHeight: 20 },

  botaoPrincipal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, borderRadius: 26, backgroundColor: Cores.botaoFundo, paddingHorizontal: 15, marginTop: 6 },

  botaoPrincipalTexto: { fontFamily: Fontes.baseMedio, color: Cores.botaoTexto, fontSize: 13, textAlign: 'center' },

  atividadeCard: { flexDirection: 'row', backgroundColor: Cores.branco, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Cores.borda },

  atividadeIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Cores.primariaClara, alignItems: 'center', justifyContent: 'center', marginRight: 11 },

  quizBox: { marginTop: 10, padding: 14, borderRadius: 18, backgroundColor: Cores.primariaClara, borderWidth: 1, borderColor: Cores.borda },

  quizCabecalho: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 14 },

  quizTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 16 },

  quizSubtitulo: { fontFamily: Fontes.baseRegular, color: Cores.textoSuave, fontSize: 11, lineHeight: 17, marginTop: 2 },

  questao: { backgroundColor: Cores.branco, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: Cores.borda },

  questaoNumero: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaBase, fontSize: 10, letterSpacing: 1.2, marginBottom: 7 },

  questaoTexto: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 14, lineHeight: 20, marginBottom: 10 },

  opcaoQuiz: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 48, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: Cores.borda, marginTop: 7 },

  opcaoSelecionada: { borderColor: Cores.secundariaBase, backgroundColor: Cores.primariaClara },

  opcaoCorreta: { borderColor: Cores.okBorda, backgroundColor: Cores.okFundo },

  opcaoErrada: { borderColor: Cores.avisoBorda, backgroundColor: Cores.avisoFundo },

  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Cores.textoSuave, alignItems: 'center', justifyContent: 'center' },

  radioSelecionado: { borderColor: Cores.secundariaBase },

  radioPonto: { width: 10, height: 10, borderRadius: 5, backgroundColor: Cores.secundariaBase },

  opcaoTexto: { flex: 1, fontFamily: Fontes.baseRegular, color: Cores.secundariaEscura, fontSize: 12, lineHeight: 18 },

  feedback: { flexDirection: 'row', gap: 8, padding: 10, borderRadius: 12, marginTop: 10 },

  feedbackCerto: { backgroundColor: Cores.okFundo },

  feedbackErro: { backgroundColor: Cores.avisoFundo },

  feedbackTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 12 },

  feedbackTexto: { fontFamily: Fontes.baseRegular, color: Cores.textoSuave, fontSize: 11, lineHeight: 17, marginTop: 2 },

  atividadeConcluida: { borderColor: Cores.okBorda, backgroundColor: Cores.okAtividadeFundo },

  atividadeIconConcluida: { backgroundColor: Cores.okIconeFundo },

  marcarAtividade: { fontFamily: Fontes.baseMedio, color: Cores.secundariaBase, fontSize: 10, marginTop: 6 },

  dica: { fontFamily: Fontes.baseRegular, color: Cores.textoSuave, fontSize: 12, lineHeight: 18, marginTop: 5, marginBottom: 14 },

  videoBotao: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Cores.secundariaBase, borderRadius: 17, padding: 15, marginTop: 16 },

  videoTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.branco, fontSize: 14 },

  videoTexto: { fontFamily: Fontes.baseRegular, color: Cores.primariaClara, fontSize: 11, lineHeight: 16, marginTop: 2 },

})