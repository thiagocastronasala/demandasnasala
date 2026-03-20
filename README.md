# Gestão de Demandas

Gerenciador de tarefas do time com sync em tempo real via Firebase.

## Estrutura de arquivos

```
demandas/
├── index.html          ← página principal
├── assets/
│   ├── styles.css      ← todo o CSS
│   └── app.js          ← toda a lógica (edite aqui o Firebase)
└── README.md
```

---

## 1. Subir no GitHub Pages

1. Crie um repositório no [github.com](https://github.com) (pode ser privado ou público)
2. Faça upload dos arquivos mantendo a estrutura acima
3. Vá em **Settings → Pages → Source: main branch / root**
4. Aguarde ~1 min e acesse `https://seuusuario.github.io/nomerepositorio`

---

## 2. Configurar Firebase (sync em tempo real)

Sem o Firebase, os dados ficam salvos só no navegador de cada pessoa.  
Com o Firebase, qualquer mudança aparece para todo o time instantaneamente.

### Criar o projeto Firebase (gratuito)

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **Criar projeto** → dê um nome → desative o Google Analytics se quiser
3. No menu lateral, vá em **Realtime Database → Criar banco de dados**
4. Escolha **Iniciar no modo de teste** (permite leitura/escrita por 30 dias — depois ajuste as regras)
5. No menu lateral, vá em **Configurações do projeto (⚙️) → Seus apps → Web (</>)**
6. Registre um app e copie o objeto `firebaseConfig`

### Preencher o arquivo `assets/app.js`

Abra `assets/app.js` e substitua o objeto `FIREBASE_CONFIG` vazio pelos seus dados:

```js
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSy...",
  authDomain:        "meu-projeto.firebaseapp.com",
  databaseURL:       "https://meu-projeto-default-rtdb.firebaseio.com",
  projectId:         "meu-projeto",
  storageBucket:     "meu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123"
};
```

### Regras de segurança recomendadas (Firebase → Realtime Database → Regras)

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

> ⚠️ Essas regras são abertas. Para produção, restrinja por autenticação ou domínio.

### Fazer commit e push

```bash
git add .
git commit -m "add firebase config"
git push
```

O GitHub Pages atualiza automaticamente. Pronto — o time inteiro acessa a mesma URL e vê os dados sincronizados.

---

## Compartilhar com o time

1. Copie a URL do GitHub Pages (`https://seuusuario.github.io/nomerepositorio`)
2. Mande no grupo do WhatsApp / Slack
3. Qualquer pessoa que abrir a URL verá e editará as mesmas demandas em tempo real

---

## Funcionalidades

- ✅ Tarefas com status (Pendente / Em andamento / Concluído)
- 🏠 Categorias: NSCO, CIDADE, EVENTOS, OUTROS
- 👥 Múltiplos responsáveis por tarefa
- 🎨 Avatares editáveis (cor + upload SVG)
- 🌙 Tema claro / escuro
- 🔍 Busca + filtros por categoria e membro
- 📋 Log de atividades
- 🔄 Sync em tempo real (Firebase)
- 📱 Responsivo para mobile
