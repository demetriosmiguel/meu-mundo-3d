# Meu Mundo 3D — Deploy no Firebase (Hosting + Firestore + Login Google)

Siga estes 5 passos rápidos para colocar o sistema online e sincronizado entre PC e celular (100% no plano gratuito Spark):

## 1. Crie o projeto no Firebase Console
1. Acesse [https://console.firebase.google.com](https://console.firebase.google.com) e clique em **Adicionar projeto** (ex.: `meu-mundo-3d`).
2. No menu lateral esquerdo:
   - **Authentication** → *Vamos começar* → **Método de login** → Ative **Google** e salve.
   - **Firestore Database** → *Criar banco de dados* → Escolha **Modo de produção** → Região `southamerica-east1` (São Paulo).
3. Clique na engrenagem **Configurações do projeto** → em *Seus aplicativos*, clique no ícone **Web (`</>`)** → registre o app e copie o objeto `firebaseConfig`.

## 2. Cole suas credenciais
Abra o arquivo `public/firebase-config.js` e substitua os valores de exemplo pelo `firebaseConfig` que você copiou.

## 3. Publique no Firebase (no terminal do seu PC)
Abra o terminal dentro desta pasta `meu-mundo-3d-firebase` e execute:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
# (escolha o projeto meu-mundo-3d na lista e dê o apelido "default")
firebase deploy
```

## 4. Pronto!
O terminal vai mostrar o link do seu sistema (ex.: `https://meu-mundo-3d.web.app`).
- Abra no **PC** e no **celular**, faça login com sua conta Google e todos os lançamentos de vendas, estoque de filamentos e catálogo ficam sincronizados em tempo real!
- **Dica no celular:** no Chrome (Android) ou Safari (iPhone), clique em **Adicionar à tela inicial** para usar como um aplicativo da **Meu Mundo 3D**.
