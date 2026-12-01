import AsyncStorage from '@react-native-async-storage/async-storage'
import { autenticacao } from '@/services/Firebase'

export type ProgressoCursos = {
  aulasConcluidas: Record<number, number>
  atividadesConcluidas: Record<string, boolean>
  respostas: Record<string, number>
  ultimoCursoId: number | null
}

const vazio = (): ProgressoCursos => ({
  aulasConcluidas: {},
  atividadesConcluidas: {},
  respostas: {},
  ultimoCursoId: null,
})

function chave() {
  // Isola o progresso por usuário no mesmo aparelho.
  const uid = autenticacao.currentUser?.uid ?? 'visitante'
  return `@digiway:progressoCursos:${uid}`
}

export async function lerProgresso(): Promise<ProgressoCursos> {
  const registro = await AsyncStorage.getItem(chave())
  if (!registro) return vazio()
  try {
    const dados = JSON.parse(registro) as Partial<ProgressoCursos>
    return {
      aulasConcluidas: dados.aulasConcluidas ?? {},
      atividadesConcluidas: dados.atividadesConcluidas ?? {},
      respostas: dados.respostas ?? {},
      ultimoCursoId: dados.ultimoCursoId ?? null,
    }
  } catch {
    return vazio()
  }
}

// Faz as alterações em fila para não perder gravações simultâneas.
let fila: Promise<unknown> = Promise.resolve()
export function atualizarProgresso(
  atualizacao: (anterior: ProgressoCursos) => ProgressoCursos
): Promise<void> {
  const chaveAtual = chave()
  const tarefa = fila.catch(() => {}).then(async () => {
    const bruto = await AsyncStorage.getItem(chaveAtual)
    let anterior = vazio()
    if (bruto) {
      try {
        const dados = JSON.parse(bruto) as Partial<ProgressoCursos>
        anterior = { ...anterior, ...dados }
      } catch {}
    }
    await AsyncStorage.setItem(chaveAtual, JSON.stringify(atualizacao(anterior)))
  })
  fila = tarefa
  return tarefa
}
