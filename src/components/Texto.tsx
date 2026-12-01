import { Text as NativeText, TextProps, StyleSheet } from 'react-native'
import { useAcessibilidade } from '@/context/AcessibilidadeContexto'

export function Texto({ style, ...props }: TextProps) {
  const { nivelTexto } = useAcessibilidade()
  const fator = nivelTexto === 'grande' ? 1.16 : nivelTexto === 'muitoGrande' ? 1.32 : 1
  const estilo = StyleSheet.flatten(style) || {}
  const estiloAjustado = fator === 1 ? estilo : {
    ...estilo,
    ...(typeof estilo.fontSize === 'number' ? { fontSize: estilo.fontSize * fator } : {}),
    ...(typeof estilo.lineHeight === 'number' ? { lineHeight: estilo.lineHeight * fator } : {}),
  }
  return <NativeText {...props} allowFontScaling style={estiloAjustado} />
}
