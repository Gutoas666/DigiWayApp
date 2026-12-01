
import { Platform } from 'react-native'

import {
  initializeApp,
  getApps,
  getApp,
  FirebaseError,
} from 'firebase/app'

import {
  initializeAuth,
  getAuth,
  signInWithEmailAndPassword,
  getReactNativePersistence,
} from 'firebase/auth'

import AsyncStorage from '@react-native-async-storage/async-storage'

import { getFirestore } from 'firebase/firestore'

// CONFIGURAÇÃO DO FIREBASE

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
}

// VALIDAÇÃO DAS VARIÁVEIS

function validarConfiguracao() {
  const obrigatorias = {
    EXPO_PUBLIC_FIREBASE_API_KEY: firebaseConfig.apiKey,
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: firebaseConfig.projectId,
    EXPO_PUBLIC_FIREBASE_APP_ID: firebaseConfig.appId,
  }

  const ausentes = Object.entries(obrigatorias)
    .filter(([, valor]) => !valor?.trim())
    .map(([nome]) => nome)

  if (ausentes.length > 0) {
    const mensagem =
      'Configuração do Firebase incompleta: ' +
      ausentes.join(', ')

    console.error(mensagem)
    throw new Error(mensagem)
  }
}

validarConfiguracao()

// INICIALIZAÇÃO DO FIREBASE

const conexao =
  getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)

// AUTENTICAÇÃO COM PERSISTÊNCIA

function criarAutenticacao() {
  try {
    if (Platform.OS === 'web') {
      return getAuth(conexao)
    }

    return initializeAuth(conexao, {
      persistence: getReactNativePersistence(AsyncStorage),
    })
  } catch (erro) {
    if (
      erro instanceof FirebaseError &&
      erro.code === 'auth/already-initialized'
    ) {
      return getAuth(conexao)
    }

    throw erro
  }
}

const autenticacao = criarAutenticacao()

// BANCO DE DADOS FIRESTORE

const bancoDados = getFirestore(conexao)

// EXPORTAÇÕES

export {
  conexao,
  autenticacao,
  bancoDados,
  FirebaseError,
  signInWithEmailAndPassword,
}
