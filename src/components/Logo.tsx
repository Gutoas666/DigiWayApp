import { Image, StyleSheet, View, type StyleProp, type ImageStyle } from 'react-native'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'

type LogoProps = {
  style?: StyleProp<ImageStyle>
}

// No alto contraste o logotipo (escuro) ganha um fundo branco para continuar legível.
export function Logo({ style }: LogoProps) {
  const { altoContraste } = useAcessibilidade()
  const plano = StyleSheet.flatten(style) || {}

  const imagem = (
    <Image
      source={require('../../assets/images/web/digiway-web-logo.png')}
      style={altoContraste ? { width: '100%', height: plano.height } : style}
      resizeMode="contain"
      accessible
      accessibilityLabel="Logotipo do DigiWay"
    />
  )

  if (!altoContraste) return imagem

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 4,
        width: plano.width,
        maxWidth: plano.maxWidth,
        alignSelf: plano.alignSelf,
        marginBottom: plano.marginBottom,
      }}
    >
      {imagem}
    </View>
  )
}
