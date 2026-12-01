import { useMemo } from 'react'

import { StyleSheet, ScrollView, Image, View, useWindowDimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

import { Cabecalho } from '@/components/Cabecalho'
import { type Paleta } from '@/constants/Cores'
import { useCores } from '@/hooks/useCores'
import { Fontes } from '@/constants/Fontes'
import { Texto as Text } from '@/components/Texto'
import { Logo } from '@/components/Logo'

type Icone = React.ComponentProps<typeof MaterialIcons>['name']

interface Membro {
  nome: string
  cargo: string
  foto: number
}

interface Funcionalidade {
  icone: Icone
  titulo: string
  descricao: string
}

const EQUIPE: Membro[] = [
  {
    nome: 'Gustavo T',
    cargo: 'Desenvolvimento e Documentação',
    foto: require('../../../assets/images/web/gustavo.jpg'),
  },
  {
    nome: 'Victor Felipe',
    cargo: 'Design e Experiência do Usuário',
    foto: require('../../../assets/images/web/victor-felipe.jpg'),
  },
  {
    nome: 'Leonardo Prates',
    cargo: 'Back-end e Banco de Dados',
    foto: require('../../../assets/images/web/leonardo.jpg'),
  },
  {
    nome: 'Leandro Amorim',
    cargo: 'Pesquisa e Conteúdo',
    foto: require('../../../assets/images/web/leandro.jpeg'),
  },
]

const FUNCIONALIDADES: Funcionalidade[] = [
  {
    icone: 'person-add-alt-1',
    titulo: 'Criação de conta',
    descricao: 'Cadastro de usuários com e-mail e senha.',
  },
  {
    icone: 'lock-outline',
    titulo: 'Autenticação segura',
    descricao: 'Login e proteção das páginas privadas.',
  },
  {
    icone: 'menu-book',
    titulo: 'Cursos educativos',
    descricao: 'Aulas, atividades e questionários de tecnologia.',
  },
  {
    icone: 'play-circle-outline',
    titulo: 'Continue aprendendo',
    descricao: 'Retome o curso de onde parou, acompanhando seu progresso.',
  },
  {
    icone: 'trending-up',
    titulo: 'Acompanhamento de progresso',
    descricao: 'Visualize aulas concluídas e seu avanço nos estudos.',
  },
  {
    icone: 'person-outline',
    titulo: 'Perfil personalizado',
    descricao: 'Consulte e atualize as informações da sua conta.',
  },
  {
    icone: 'accessibility-new',
    titulo: 'Acessibilidade',
    descricao: 'Interface com linguagem simples e recursos de acessibilidade.',
  },
  {
    icone: 'logout',
    titulo: 'Encerramento de sessão',
    descricao: 'Saia da sua conta de maneira segura.',
  },
]

const VALORES: { icone: Icone; titulo: string; texto: string }[] = [
  {
    icone: 'favorite-border',
    titulo: 'Inclusão',
    texto: 'Aproximar as pessoas da tecnologia, respeitando suas necessidades.',
  },
  {
    icone: 'school',
    titulo: 'Educação',
    texto: 'Transformar informações em conhecimentos práticos.',
  },
  {
    icone: 'accessibility-new',
    titulo: 'Acessibilidade',
    texto: 'Tornar o aprendizado digital mais simples e compreensível.',
  },
  {
    icone: 'volunteer-activism',
    titulo: 'Autonomia',
    texto: 'Ajudar cada pessoa a utilizar recursos digitais com confiança.',
  },
]

export default function Sobre() {
  const Cores = useCores()
  const estilos = useMemo(() => criarEstilos(Cores), [Cores])
  const { width } = useWindowDimensions()
  const telaPequena = width < 360

  return (
    <SafeAreaView style={estilos.container}>
      <Cabecalho titulo="Sobre" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          estilos.tela,
          telaPequena && estilos.telaPequena,
        ]}
      >
        {/* APRESENTAÇÃO DO PROJETO */}
        <View style={estilos.apresentacao}>
          <Logo style={estilos.logo} />

          <Text style={estilos.rotulo}>CONHEÇA O DIGIWAY</Text>

          <Text style={estilos.titulo}>
            Tecnologia que inclui quem ficou para trás
          </Text>

          <Text style={estilos.paragrafoCentral}>
            O DigiWay nasceu com uma missão simples: tornar o
            mundo digital mais acessível para todos,
            independentemente da idade ou do nível de
            experiência com tecnologia.
          </Text>
        </View>

        {/* MISSÃO */}
        <View style={estilos.missao}>
          <MaterialIcons
            name="public"
            size={32}
            color={Cores.primariaClara}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />

          <Text style={estilos.missaoRotulo}>NOSSA MISSÃO</Text>

          <Text style={estilos.missaoTitulo}>
            Inclusão digital com linguagem humana
          </Text>

          <Text style={estilos.missaoTexto}>
            Nosso objetivo é ajudar pessoas com pouca
            familiaridade com a tecnologia a desenvolver
            habilidades digitais por meio de aulas,
            atividades práticas e conteúdos acessíveis.
          </Text>
        </View>

        {/* FUNCIONALIDADES */}
        <View style={estilos.bloco}>
          <Text style={estilos.rotulo}>O APLICATIVO</Text>

          <Text style={estilos.secaoTitulo}>
            O que você encontra no DigiWay
          </Text>

          <Text style={estilos.descricaoSecao}>
            Conheça as principais funcionalidades
            desenvolvidas para facilitar seu aprendizado.
          </Text>

          {FUNCIONALIDADES.map(item => (
            <View key={item.titulo} style={estilos.funcionalidade}>
              <View style={estilos.icone}>
                <MaterialIcons
                  name={item.icone}
                  size={23}
                  color={Cores.secundariaBase}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
              </View>

              <View style={estilos.itemConteudo}>
                <Text style={estilos.itemTitulo}>
                  {item.titulo}
                </Text>

                <Text style={estilos.itemDescricao}>
                  {item.descricao}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* VALORES */}
        <View style={estilos.bloco}>
          <Text style={estilos.rotulo}>NOSSOS VALORES</Text>

          <Text style={estilos.secaoTitulo}>
            O que nos motiva
          </Text>

          {VALORES.map(valor => (
            <View key={valor.titulo} style={estilos.valor}>
              <View style={estilos.valorIcone}>
                <MaterialIcons
                  name={valor.icone}
                  size={23}
                  color={Cores.secundariaBase}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
              </View>

              <View style={estilos.itemConteudo}>
                <Text style={estilos.itemTitulo}>
                  {valor.titulo}
                </Text>

                <Text style={estilos.itemDescricao}>
                  {valor.texto}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* EQUIPE */}
        <View style={estilos.bloco}>
          <Text style={estilos.rotulo}>A EQUIPE</Text>

          <Text style={estilos.secaoTitulo}>
            Quem está por trás do DigiWay
          </Text>

          <Text style={estilos.descricaoSecao}>
            O projeto é desenvolvido por quatro estudantes
            do curso técnico em Desenvolvimento de Sistemas
            da Etec de Hortolândia.
          </Text>

          {EQUIPE.map(membro => (
            <View key={membro.nome} style={estilos.membro}>
              <Image
                source={membro.foto}
                style={estilos.foto}
                resizeMode="cover"
                accessible
                accessibilityLabel={`Foto de ${membro.nome}`}
              />

              <View style={estilos.membroConteudo}>
                <Text style={estilos.nome}>
                  {membro.nome}
                </Text>

                <Text style={estilos.cargo}>
                  {membro.cargo}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* RODAPÉ */}
        <View style={estilos.rodape}>
          <MaterialIcons
            name="school"
            size={30}
            color={Cores.primariaClara}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />

          <Text style={estilos.rodapeTitulo}>
            DigiWay
          </Text>

          <Text style={estilos.rodapeTexto}>
            Trabalho de Conclusão de Curso
          </Text>

          <Text style={estilos.rodapeTexto}>
            Etec de Hortolândia
          </Text>

          <Text style={estilos.rodapeTexto}>
            Desenvolvimento de Sistemas · 3DSB
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const criarEstilos = (Cores: Paleta) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Cores.terciariaFundo,
  },

  tela: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
  },

  telaPequena: {
    paddingHorizontal: 14,
  },

  apresentacao: {
    alignItems: 'center',
    marginBottom: 24,
  },

  logo: {
    width: '100%',
    maxWidth: 230,
    height: 90,
    marginBottom: 14,
  },

  rotulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaBase,
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  titulo: {
    fontFamily: Fontes.logo,
    color: Cores.secundariaEscura,
    fontSize: 28,
    lineHeight: 35,
    textAlign: 'center',
  },

  paragrafoCentral: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 15,
    lineHeight: 24,
    marginTop: 14,
    textAlign: 'center',
  },

  missao: {
    backgroundColor: Cores.secundariaEscura,
    borderRadius: 20,
    padding: 22,
    marginBottom: 8,
  },

  missaoRotulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.primariaClara,
    fontSize: 11,
    letterSpacing: 1.5,
    marginTop: 14,
    marginBottom: 7,
  },

  missaoTitulo: {
    fontFamily: Fontes.logoSemiBold,
    fontSize: 22,
    lineHeight: 29,
    color: Cores.primariaClara,
  },

  missaoTexto: {
    fontFamily: Fontes.baseRegular,
    color: Cores.primariaClara,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 10,
  },

  bloco: {
    marginTop: 30,
  },

  secaoTitulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaEscura,
    fontSize: 22,
    lineHeight: 29,
    marginBottom: 8,
  },

  descricaoSecao: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 13,
  },

  funcionalidade: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderRadius: 15,
    padding: 13,
    borderWidth: 1,
    borderColor: Cores.borda,
    marginBottom: 10,
    gap: 12,
  },

  icone: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: Cores.primariaBase,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemConteudo: {
    flex: 1,
  },

  itemTitulo: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaEscura,
    fontSize: 15,
    marginBottom: 4,
  },

  itemDescricao: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    lineHeight: 19,
  },

  valor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.primariaClara,
    borderRadius: 15,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },

  valorIcone: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: Cores.primariaBase,
    alignItems: 'center',
    justifyContent: 'center',
  },

  membro: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.borda,
    borderRadius: 16,
    padding: 13,
    marginBottom: 11,
    gap: 13,
  },

  foto: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Cores.primariaBase,
  },

  membroConteudo: {
    flex: 1,
  },

  nome: {
    fontFamily: Fontes.logoSemiBold,
    color: Cores.secundariaEscura,
    fontSize: 16,
  },

  cargo: {
    fontFamily: Fontes.baseRegular,
    color: Cores.secundariaBase,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },

  rodape: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 20,
    backgroundColor: Cores.secundariaEscura,
    marginTop: 32,
    gap: 6,
  },

  rodapeTitulo: {
    fontFamily: Fontes.logo,
    color: Cores.primariaClara,
    fontSize: 23,
    marginTop: 4,
  },

  rodapeTexto: {
    fontFamily: Fontes.baseRegular,
    color: Cores.primariaClara,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
})
