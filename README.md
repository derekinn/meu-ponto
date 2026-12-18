# Meu ponto

Cartão de ponto mensal com cálculo de salário, horas extras, adicional noturno e INSS.
React 19 + Vite + Tailwind 4, com login e dados no Firebase (Auth + Firestore) e deploy na Vercel.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

Para ver as telas sem Firebase e sem login (dados de exemplo): `http://localhost:5173/demo.html?tela=login`
(também `cadastro`, `valores`, e `&escuro=1`). A demo não entra no build publicado.

## Estrutura

```
src/
  main.jsx            entrada do app
  App.jsx             só monta os hooks e escolhe a tela (Login ou Folha)
  domain/             regras de negócio puras (sem React, sem Firebase)
    constantes.js       salário padrão, adicionais, meses, limites
    turnos.js           turnos diurno/noturno e turno de cada mês
    datas.js            chaves de dia/mês, fim de semana, dias do mês
    inss.js             tabelas e cálculo progressivo do INSS
    pagamento.js        valor da hora, do dia, das extras e resumo do mês
    formatacao.js       moeda, horas e leitura de números em pt-BR
    index.js            reexporta tudo: import { moeda } from '../domain'
  services/           acesso ao Firebase (nenhum componente fala direto com ele)
    auth.js             login, cadastro e saída
    firestore.js        caminhos e leitura/gravação dos valores e do ponto
  hooks/              estado e lógica de tela
    useUsuario.js       quem está logado
    usePonto.js         dias marcados, notas e estado de salvamento
    useValores.js       salário e turno
    useLogin.js         formulário de login/cadastro
    useTema.js          tema escuro
  components/
    auth/Login.jsx
    folha/Folha.jsx
    valores/Valores.jsx
    ui/Marca.jsx        peças visuais reutilizáveis
  lib/firebase.js     inicialização do Firebase
  styles/index.css    Tailwind e tema
  dev/demo.jsx        página de demonstração (só desenvolvimento)
```

Onde mexer:
- Mudou a tabela do INSS ou uma regra de pagamento → `src/domain/`.
- Mudou onde/como os dados são salvos → `src/services/firestore.js` (e `firestore.rules`).
- Mudou o visual → `src/components/` e `src/styles/`.
