export type UsuarioTipo = {
    codigo: string
    nome: string
    email: string
    senha: string
    permissao: string
    // Campos acrescentados com o CRUD do Firestore
    autenticacao?: string
    telefone?: string
    nascimento?: string
    dataCriacao?: string
}
