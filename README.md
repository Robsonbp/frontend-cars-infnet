# Gestão de Carros — Frontend

Interface web responsiva desenvolvida em **React + Vite (JavaScript)** para consumo da API REST de veículos em Spring Boot.

A aplicação permite autenticação via JWT, consulta paginada, busca por critérios, visualização de detalhes, cadastro, edição, exclusão com confirmação e exportação de dados em CSV de forma autenticada.

## Tecnologias Principais
- **React** e **Vite**
- **CSS Modules** (com tokens globais em `src/shared/styles/`)

## Pré-requisitos
- **Node.js** (versão LTS compatível com a versão do Vite instalada no projeto) e **npm**
- **Backend Spring Boot** da API de carros em execução

## Como Executar Localmente

### 1. Instalar as dependências
Na raiz do projeto frontend, execute:
```bash
npm install
```

### 2. Configurar as variáveis de ambiente
Crie o arquivo `.env.development` na **raiz do projeto** (no mesmo nível do `package.json`), usando o `.env.example` como referência:

```bash
# Linux / macOS
cp .env.example .env.development

# Windows (PowerShell)
copy .env.example .env.development
```

Abra o `.env.development` e defina a URL base da API backend (**sem barra `/` no final**):
```env
# URL base da API de carros (ajuste a porta se o seu backend não usar 8080)
VITE_CARROS_API_URL=http://localhost:8080
```

> **Importante:** sempre que criar ou alterar um arquivo `.env.*`, pare o servidor (`Ctrl + C`) e execute `npm run dev` novamente para que o Vite carregue o novo valor.

### 3. Iniciar o servidor de desenvolvimento
```bash
npm run dev
```

A aplicação ficará disponível no endereço exibido no terminal (por padrão, `http://localhost:5173`). Faça login utilizando um usuário cadastrado na API backend.

## Scripts Disponíveis
- `npm run dev` — inicia o servidor local de desenvolvimento
- `npm run lint` — executa a análise estática do código com ESLint
- `npm run build` — gera o pacote otimizado de produção na pasta `dist/`

## Estrutura Principal de Pastas
```text
src/
├── shared/          # Recursos agnósticos ao domínio (componentes base, estilos, cliente HTTP e utilitários)
├── features/        # Módulos organizados por funcionalidade (usuarios/ e carros/)
├── pages/           # Telas da aplicação (Login, Listagem, Detalhes e Formulários)
├── App.jsx          # Definição de rotas e provedores globais
└── main.jsx         # Ponto de entrada da aplicação
```
