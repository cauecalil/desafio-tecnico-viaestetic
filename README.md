# Desafio Técnico Via Estética

API REST para registrar recebimentos de produtos estéticos e consultar o estoque agrupado por produto, lote e validade.

## Stack

- Node.js 24
- npm
- TypeScript
- ES Modules
- Fastify
- Zod
- Vitest
- Docker Compose
- Banco em memória

## Requisitos

- Node.js 24
- npm 11+
- Docker e Docker Compose para execução em container

## Como rodar localmente

```bash
npm install
cp .env.example .env
npm run dev
```

A API ficará disponível em `http://localhost:3000`.

## Variáveis de ambiente

O arquivo `.env` é validado com Zod quando a aplicação inicia.

```dotenv
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
```

## Como rodar com Docker Compose

```bash
docker compose up --build
```

A API ficará disponível em `http://localhost:3000`.

## Testes

```bash
npm run test
npm run test:unit
npm run test:e2e
npm run typecheck
```

O comando `npm run test` executa todos os testes.

## Endpoints

### Registrar recebimento

`POST /recebimentos`

```json
{
  "produto": "Ácido Hialurônico 100ml",
  "quantidade": 50,
  "lote": "L2026-0042",
  "validade": "2026-06-01"
}
```

Resposta `201`:

```json
{
  "id": "uuid",
  "produto": "Ácido Hialurônico 100ml",
  "quantidade": 50,
  "lote": "L2026-0042",
  "validade": "2026-06-01"
}
```

### Listar estoque

`GET /estoque`

```json
[
  {
    "produto": "Ácido Hialurônico 100ml",
    "quantidadeTotal": 50,
    "lotes": [
      {
        "lote": "L2026-0042",
        "quantidade": 50,
        "validade": "2026-06-01",
        "status": "VALIDO"
      }
    ]
  }
]
```

### Consultar produto específico

`GET /estoque/:produto`

Exemplo:

```bash
curl "http://localhost:3000/estoque/%C3%81cido%20Hialur%C3%B4nico%20100ml"
```

Se o produto não existir, a API retorna `404`.

## Validações

- `produto` é obrigatório.
- `quantidade` deve ser maior que zero.
- `lote` é obrigatório.
- `validade` deve estar no formato `YYYY-MM-DD`.
- `validade` deve ser uma data futura.
- `.env` é validado com Zod no início da aplicação.

Entradas inválidas retornam `400` com uma mensagem clara:

```json
{
  "message": "quantidade deve ser maior que 0"
}
```

## Arquitetura

O projeto separa responsabilidades em áreas bem definidas:

- `config`: leitura e validação das variáveis de ambiente.
- `http`: rotas, validação de entrada e mapeamento das respostas JSON.
- `application`: casos de uso e regras de negócio.
- `infrastructure`: repositório em memória.

Os serviços dependem de interfaces, não de implementações concretas. Isso mantém as regras de negócio independentes da forma de armazenamento.

## Decisões

- O código usa nomes em inglês para classes, funções, variáveis e arquivos.
- Imports internos usam `@/` sem extensão no código-fonte; o build reescreve os caminhos com `tsc-alias` para o Node executar os arquivos em `dist`.
- Os endpoints e campos JSON seguem o contrato em português do desafio.
- O status do lote é `VALIDO` quando a validade é hoje ou futura, e `VENCIDO` quando a validade é anterior à data atual.
- O registro de recebimento exige validade futura, conforme solicitado no enunciado.
- As variáveis de ambiente são tipadas e validadas com Zod antes de iniciar o servidor.
- O armazenamento é em memória, conforme permitido pelo enunciado; os dados são perdidos ao reiniciar a aplicação.
