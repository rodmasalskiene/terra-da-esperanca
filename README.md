# Terra da Esperança — Sistema de Gestão de Parceiros e Vagas

## Integrantes do grupo
- Glória M. S. Campos
- Lucas G. Silva
- Rodolfo W. Masalskiene

---

## Objetivo do sistema
Apoiar a ONG Terra da Esperança na gestão de empresas parceiras, contratos de parceria,
vagas de trabalho e competências associadas, facilitando a inserção dos acolhidos no
mercado de trabalho.

---

## Módulo escolhido para o protótipo
**Módulo de Parceiros — RF01: Cadastro Detalhado de Parceiros (Empresas)**

Foi escolhido por ser o módulo base do sistema: sem um parceiro cadastrado não é
possível registrar histórico (RF02), contratos (RF03) ou vagas (RF04).

<img width="1007" height="603" alt="image" src="https://github.com/user-attachments/assets/70a88a28-2dde-4d3e-b61c-d18f65c6045f" />

---

## Requisitos atendidos pelo protótipo

| Requisito | Descrição                        | Implementado |
|-----------|----------------------------------|--------------|
| RF01      | Cadastro de empresa parceira     | ✅ Total      |
| RF02      | Histórico de relacionamento      | 🟡 Estrutura SQL + Model |
| RF03      | Gestão de contratos              | 🟡 Estrutura SQL + Model |
| RF04      | Cadastro de vagas                | 🟡 Estrutura SQL         |
| RF05      | Mapeamento de competências       | 🟡 Estrutura SQL         |

---

## Tecnologias utilizadas

| Camada      | Tecnologia        | Justificativa (conforme Design-RF.pdf)                               |
|-------------|-------------------|----------------------------------------------------------------------|
| Back-end    | Java 21 + Spring Boot 3 | Módulos Spring Security e Spring Data JPA cobrem pré-condições de RF |
| Front-end   | React.js (Vite)   | Interatividade em tempo real (ex: RF05 — tags de competências)       |
| Banco       | PostgreSQL 16     | Banco relacional robusto, integridade referencial entre entidades     |
| Arquitetura | Monolito Modular + MVC | Reduz complexidade de deploy; facilita migração futura p/ microsserviços |

---

## Estrutura do projeto

```
terra-da-esperanca/
│
├── backend/
│   └── src/main/
│       ├── java/com/terraesperanca/
│       │   ├── model/
│       │   │   ├── Parceiro.java        ← RF01 (entidade JPA)
│       │   │   └── Usuario.java         ← base de rastreabilidade
│       │   ├── repository/
│       │   │   └── ParceiroRepository.java
│       │   ├── service/
│       │   │   └── ParceiroService.java ← RN01–RN03 (regras de negócio)
│       │   ├── controller/
│       │   │   └── ParceiroController.java ← endpoints REST RF01
│       │   └── exception/
│       │       ├── CnpjDuplicadoException.java  ← FA01
│       │       └── CnpjInvalidoException.java   ← RN03
│       └── resources/
│           └── application.properties
│
├── frontend/
│   └── src/
│       └── components/
│           └── CadastroParceiro.jsx     ← tela RF01 (protótipo funcional)
│
├── database/
│   └── script.sql                       ← todas as tabelas RF01–RF05
│
└── README.md
```

---

## O que foi implementado

### Back-end (Java + Spring Boot)
- `Parceiro.java` — entidade JPA mapeando todos os atributos de RF01, incluindo
  validações Jakarta Bean Validation e `@PrePersist` para data automática.
- `Usuario.java` — entidade base para rastreabilidade (quem cadastrou).
- `ParceiroRepository.java` — interface JPA com consulta por CNPJ para verificação de duplicidade (FA01).
- `ParceiroService.java` — implementa RN01 (campos obrigatórios via validação), RN02 (CNPJ único),
  RN03 (algoritmo de dígito verificador do CNPJ da Receita Federal).
- `ParceiroController.java` — expõe os endpoints `POST /api/parceiros`, `GET /api/parceiros`
  e `GET /api/parceiros/{id}`, com tratamento de exceções e respostas HTTP semânticas.
- Exceções customizadas `CnpjDuplicadoException` (HTTP 409) e `CnpjInvalidoException` (HTTP 422).

### Front-end (React)
- `CadastroParceiro.jsx` — formulário completo com:
  - Máscara de CNPJ e telefone em tempo real.
  - Validação client-side de todos os campos obrigatórios (RN01).
  - Validação do dígito verificador do CNPJ (RN03) no front-end.
  - Detecção de CNPJ duplicado (FA01).
  - Feedback visual de sucesso e erros por campo.
  - Lista das empresas cadastradas na sessão atual.

### Banco de dados (PostgreSQL)
- `script.sql` — cria todas as 7 tabelas do sistema (RF01 a RF05):
  `usuario`, `parceiro`, `historico_relacionamento`, `contrato`,
  `competencia`, `vaga`, `vaga_competencia`.
- Restrições de integridade referencial, constraints de unicidade (CNPJ),
  check constraints (datas, status, tipo), exclusão lógica (`ativo`).
- Dados de seed: usuário administrador e 5 competências de exemplo.

---

## O que ficou apenas planejado

- Controllers, Services e componentes React para RF02 a RF05.
- Módulo de autenticação com Spring Security (JWT).
- Upload de arquivos para contratos (RF03 — multipart/form-data + validação de PDF/DOCX).
- Tela de listagem e filtro de vagas com tags de competências (RF05).
- Atualização automática de `status` dos contratos (ativo / a vencer / vencido).

---

## Dificuldades encontradas
- Definir o escopo do protótipo mantendo alinhamento com todos os requisitos levantados.
- Implementar a validação do dígito verificador do CNPJ de forma limpa tanto no
  front-end (JavaScript) quanto no back-end (Java), garantindo consistência.

---

## Próximos passos para concluir o desenvolvimento
1. Implementar autenticação (Spring Security + JWT).
2. Desenvolver os módulos RF02 (Histórico) e RF03 (Contratos) no back-end.
3. Criar telas React para cada módulo seguindo os fluxos dos requisitos.
4. Configurar job agendado para atualização de vigência de contratos.
5. Implementar upload e validação de documentos (RF03).
6. Realizar testes unitários (JUnit 5) e de integração para os serviços.
