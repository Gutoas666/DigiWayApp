import { useCallback, useState, useMemo } from 'react'
import { ScrollView, StyleSheet, View, Pressable, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useFocusEffect } from 'expo-router'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Cabecalho } from '@/components/Cabecalho'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { Fontes } from '@/constants/Fontes'
import { useAutenticacao } from '@/hooks/useAutenticacao'
import { Texto as Text } from '@/components/Texto'
import { lerProgresso, type ProgressoCursos } from '@/utils/progressoCursos'
import { CURSOS } from '@/constants/CatalogoCursos'

export default function Home() {
  const Cores = useCores()
  const s = useMemo(() => criarEstilos(Cores), [Cores])
  const { usuarioContexto } = useAutenticacao()
  const [dados, setDados] = useState<ProgressoCursos | null>(null)
  const [erro, setErro] = useState(false)

  useFocusEffect(useCallback(() => {
    let ativo = true
    lerProgresso()
      .then(valor => { if (ativo) { setDados(valor); setErro(false) } })
      .catch(() => { if (ativo) { setErro(true); setDados(null) } })
    return () => { ativo = false }
  }, []))

  const emAndamento = CURSOS.filter(c => {
    const qtd = dados?.aulasConcluidas[c.id] ?? 0
    return qtd > 0 && qtd < c.aulas.length
  })
  const ultimo = CURSOS.find(c => c.id === dados?.ultimoCursoId)
  const cursoAtual = ultimo && (dados?.aulasConcluidas[ultimo.id] ?? 0) < ultimo.aulas.length
    ? ultimo
    : emAndamento[0] ?? null

  const concluidos = CURSOS.filter(c => (dados?.aulasConcluidas[c.id] ?? 0) >= c.aulas.length).length
  const aulasFeitas = CURSOS.reduce((total, c) => total + Math.min(c.aulas.length, dados?.aulasConcluidas[c.id] ?? 0), 0)
  const nome = (usuarioContexto?.nome || usuarioContexto?.email?.split('@')[0] || 'estudante').trim().split(' ')[0]

  const irParaCurso = (id: number) => {
    router.push({ pathname: '/(auth)/cursos', params: { continuar: String(id) } })
  }

  return (
    <SafeAreaView style={s.container}>
      <Cabecalho titulo="DigiWay" />
      <ScrollView contentContainerStyle={s.conteudo} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Text style={s.rotulo}>BEM-VINDO AO DIGIWAY</Text>
          <Text style={s.titulo}>Olá, {nome}!</Text>
          <Text style={s.descricao}>Cada passo conta. Continue aprendendo a usar a tecnologia com mais confiança.</Text>
          <Pressable style={s.botaoHero} onPress={() => router.push('/(auth)/cursos')} accessibilityRole="button" accessibilityLabel="Explorar todos os cursos">
            <MaterialIcons name="menu-book" size={20} color={Cores.secundariaEscura}/>
            <Text style={s.botaoHeroTexto}>Explorar cursos</Text>
            <MaterialIcons name="arrow-forward" size={18} color={Cores.secundariaEscura}/>
          </Pressable>
        </View>

        <View style={s.secao}>
          <Text style={s.secaoTitulo}>Continuar aprendendo</Text>
          {dados === null && !erro ? (
            <ActivityIndicator color={Cores.secundariaBase} />
          ) : erro ? (
            <Text style={s.ajuda}>Não foi possível carregar seu progresso agora.</Text>
          ) : cursoAtual ? (
            <View style={s.cursoCard}>
              <View style={s.cursoCabecalho}>
                <View style={s.iconeCurso}><MaterialIcons name="auto-stories" size={26} color={Cores.secundariaBase}/></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cursoCategoria}>{cursoAtual.categoria} · {cursoAtual.nivel}</Text>
                  <Text style={s.cursoTitulo}>{cursoAtual.titulo}</Text>
                </View>
              </View>
              {(() => {
                const feitas = dados?.aulasConcluidas[cursoAtual.id] ?? 0
                const percentual = Math.round((feitas / cursoAtual.aulas.length) * 100)
                return <>
                  <Text style={s.proxima}>Próxima aula: {cursoAtual.aulas[feitas]?.titulo ?? 'Revisar conteúdo'}</Text>
                  <View style={s.progressoTopo}>
                    <Text style={s.progressoTexto}>{feitas} de {cursoAtual.aulas.length} aulas</Text>
                    <Text style={s.progressoTexto}>{percentual}%</Text>
                  </View>
                  <View style={s.trilha}><View style={[s.preenchimento, { width: `${percentual}%` }]} /></View>
                </>
              })()}
              <Pressable style={s.botaoContinuar} onPress={() => irParaCurso(cursoAtual.id)} accessibilityRole="button" accessibilityLabel={`Continuar curso ${cursoAtual.titulo}`}>
                <MaterialIcons name="play-arrow" size={22} color={Cores.branco}/>
                <Text style={s.botaoContinuarTexto}>Continuar de onde parei</Text>
              </Pressable>
            </View>
          ) : (
            <View style={s.vazio}>
              <MaterialIcons name="school" color={Cores.secundariaBase} size={32}/>
              <Text style={s.vazioTitulo}>Seu aprendizado começa aqui</Text>
              <Text style={s.ajuda}>Escolha um curso e marque suas aulas concluídas. Ele aparecerá aqui para você continuar depois.</Text>
              <Pressable style={s.link} onPress={() => router.push('/(auth)/cursos')} accessibilityRole="button"><Text style={s.linkTexto}>Escolher um curso</Text><MaterialIcons name="arrow-forward" size={18} color={Cores.secundariaBase}/></Pressable>
            </View>
          )}
        </View>

        <View style={s.secao}>
          <Text style={s.secaoTitulo}>Seu aprendizado em números</Text>
          <View style={s.numeros}>
            <View style={s.numeroCard}><MaterialIcons name="menu-book" size={23} color={Cores.secundariaBase}/><Text style={s.numero}>{CURSOS.length}</Text><Text style={s.numeroRotulo}>Cursos disponíveis</Text></View>
            <View style={s.numeroCard}><MaterialIcons name="check-circle-outline" size={23} color={Cores.secundariaBase}/><Text style={s.numero}>{aulasFeitas}</Text><Text style={s.numeroRotulo}>Aulas concluídas</Text></View>
            <View style={s.numeroCard}><MaterialIcons name="workspace-premium" size={23} color={Cores.secundariaBase}/><Text style={s.numero}>{concluidos}</Text><Text style={s.numeroRotulo}>Cursos finalizados</Text></View>
          </View>
        </View>

        <View style={s.secao}>
          <Text style={s.secaoTitulo}>Acesso rápido</Text>
          <Pressable style={s.atalho} onPress={() => router.push('/(auth)/cursos')} accessibilityRole="button"><MaterialIcons name="school" color={Cores.secundariaBase} size={24}/><View style={{flex:1}}><Text style={s.atalhoTitulo}>Todos os cursos</Text><Text style={s.ajuda}>Aprenda com aulas, atividades e questionários.</Text></View><MaterialIcons name="chevron-right" color={Cores.secundariaBase} size={24}/></Pressable>
          <Pressable style={s.atalho} onPress={() => router.push('/(auth)/perfil')} accessibilityRole="button"><MaterialIcons name="person-outline" color={Cores.secundariaBase} size={24}/><View style={{flex:1}}><Text style={s.atalhoTitulo}>Meu perfil</Text><Text style={s.ajuda}>Confira seus dados e informações.</Text></View><MaterialIcons name="chevron-right" color={Cores.secundariaBase} size={24}/></Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Cores.terciariaFundo },
  conteudo: { paddingBottom: 40 },
  hero: { backgroundColor: Cores.secundariaEscura, padding: 24, paddingTop: 30, paddingBottom: 30 },
  rotulo: { color: Cores.primariaClara, fontFamily: Fontes.logoSemiBold, fontSize: 11, letterSpacing: 1.3 },
  titulo: { fontFamily: Fontes.logo, fontSize: 31, color: Cores.branco, marginTop: 8 },
  descricao: { fontFamily: Fontes.baseRegular, fontSize: 15, color: Cores.primariaClara, lineHeight: 23, marginTop: 10 },
  botaoHero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 22, padding: 14, borderRadius: 14, backgroundColor: Cores.primariaClara },
  botaoHeroTexto: { fontFamily: Fontes.baseMedio, fontSize: 15, color: Cores.secundariaEscura },
  secao: { paddingHorizontal: 20, paddingTop: 24 },
  secaoTitulo: { fontFamily: Fontes.logoSemiBold, fontSize: 19, color: Cores.secundariaEscura, marginBottom: 14 },
  cursoCard: { borderRadius: 18, backgroundColor: Cores.branco, padding: 18, borderWidth: 1, borderColor: Cores.borda },
  cursoCabecalho: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  iconeCurso: { height: 54, width: 54, borderRadius: 14, backgroundColor: Cores.primariaBase, justifyContent: 'center', alignItems: 'center' },
  cursoCategoria: { fontFamily: Fontes.baseMedio, color: Cores.secundariaBase, fontSize: 12 },
  cursoTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 17, marginTop: 3 },
  proxima: { fontFamily: Fontes.baseRegular, color: Cores.secundariaBase, fontSize: 13, marginTop: 17, lineHeight: 20 },
  progressoTopo: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginBottom: 7 },
  progressoTexto: { color: Cores.secundariaBase, fontFamily: Fontes.baseMedio, fontSize: 12 },
  trilha: { height: 9, borderRadius: 9, backgroundColor: Cores.primariaClara, overflow: 'hidden' },
  preenchimento: { height: '100%', borderRadius: 9, backgroundColor: Cores.secundariaBase },
  botaoContinuar: { backgroundColor: Cores.secundariaBase, marginTop: 20, paddingVertical: 13, borderRadius: 13, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7 },
  botaoContinuarTexto: { fontFamily: Fontes.baseMedio, color: Cores.branco, fontSize: 14 },
  vazio: { borderWidth: 1, borderColor: Cores.borda, padding: 20, borderRadius: 18, gap: 10, backgroundColor: Cores.branco },
  vazioTitulo: { fontFamily: Fontes.logoSemiBold, color: Cores.secundariaEscura, fontSize: 16 },
  ajuda: { fontFamily: Fontes.baseRegular, color: Cores.textoSuave, fontSize: 12, lineHeight: 19 },
  link: { flexDirection: 'row', gap: 7, alignItems: 'center', marginTop: 4 },
  linkTexto: { fontFamily: Fontes.baseMedio, color: Cores.secundariaBase, fontSize: 14 },
  numeros: { flexDirection: 'row', gap: 9 },
  numeroCard: { flex: 1, backgroundColor: Cores.branco, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: Cores.borda, alignItems: 'center', gap: 7 },
  numero: { fontFamily: Fontes.logoSemiBold, fontSize: 23, color: Cores.secundariaEscura },
  numeroRotulo: { fontFamily: Fontes.baseRegular, fontSize: 11, textAlign: 'center', color: Cores.secundariaBase },
  atalho: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Cores.branco, padding: 16, borderRadius: 14, marginBottom: 9, borderWidth: 1, borderColor: Cores.borda },
  atalhoTitulo: { fontFamily: Fontes.logoSemiBold, fontSize: 15, color: Cores.secundariaEscura, marginBottom: 3 },
})
