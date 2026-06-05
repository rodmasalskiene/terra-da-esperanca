-- ============================================================
--  Terra da Esperança – Script de Criação do Banco de Dados
--  Banco: PostgreSQL
--  Normalização: 3FN
-- ============================================================

-- Extensão para UUID (opcional, mas recomendado)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. Tabela: usuario
-- Ref: RF01, RF02, RF03, RF04, RF05 (registro do responsável)
-- ============================================================
CREATE TABLE usuario (
    id_usuario   SERIAL PRIMARY KEY,
    nome         VARCHAR(150)        NOT NULL,
    email        VARCHAR(150)        NOT NULL UNIQUE,
    senha_hash   VARCHAR(255)        NOT NULL,
    perfil       VARCHAR(30)         NOT NULL CHECK (perfil IN ('ADMINISTRADOR', 'COORDENADOR')),
    data_cadastro TIMESTAMP          NOT NULL DEFAULT NOW(),
    status       BOOLEAN             NOT NULL DEFAULT TRUE
);

-- ============================================================
-- 2. Tabela: parceiro (empresa parceira)
-- Ref: RF01 – Cadastro Detalhado de Parceiros
-- ============================================================
CREATE TABLE parceiro (
    id_parceiro     SERIAL PRIMARY KEY,
    razao_social    VARCHAR(200)    NOT NULL,
    cnpj            CHAR(14)        NOT NULL UNIQUE,   -- apenas dígitos, sem máscara
    ramo_atividade  VARCHAR(100)    NOT NULL,
    endereco        VARCHAR(300)    NOT NULL,
    telefone        VARCHAR(20)     NOT NULL,
    email           VARCHAR(150)    NOT NULL,
    data_cadastro   TIMESTAMP       NOT NULL DEFAULT NOW(),
    status          BOOLEAN         NOT NULL DEFAULT TRUE,
    id_usuario      INT             NOT NULL REFERENCES usuario(id_usuario)
);

-- ============================================================
-- 3. Tabela: historico_relacionamento
-- Ref: RF02 – Histórico de Relacionamento
-- ============================================================
CREATE TABLE historico_relacionamento (
    id_historico    SERIAL PRIMARY KEY,
    id_parceiro     INT             NOT NULL REFERENCES parceiro(id_parceiro),
    id_usuario      INT             NOT NULL REFERENCES usuario(id_usuario),
    tipo            VARCHAR(50)     NOT NULL CHECK (tipo IN ('REUNIAO', 'VISITA_TECNICA', 'ACORDO_FIRMADO')),
    data_registro   DATE            NOT NULL,
    descricao       TEXT            NOT NULL,
    ativo           BOOLEAN         NOT NULL DEFAULT TRUE  -- RN02: nunca excluído, apenas inativado
);

-- ============================================================
-- 4. Tabela: contrato
-- Ref: RF03 – Gestão de Contratos
-- ============================================================
CREATE TABLE contrato (
    id_contrato      SERIAL PRIMARY KEY,
    id_parceiro      INT             NOT NULL REFERENCES parceiro(id_parceiro),
    id_usuario       INT             NOT NULL REFERENCES usuario(id_usuario),
    tipo_contrato    VARCHAR(50)     NOT NULL CHECK (tipo_contrato IN ('PARCERIA', 'COOPERACAO_TECNICA', 'CONVENIO', 'OUTRO')),
    data_inicio      DATE            NOT NULL,
    data_termino     DATE            NOT NULL,
    arquivo_documento VARCHAR(500)   NOT NULL,   -- caminho do arquivo no servidor
    status           VARCHAR(20)     NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'VENCIDO', 'A_VENCER')),
    ativo            BOOLEAN         NOT NULL DEFAULT TRUE,  -- RN08: exclusão lógica
    CONSTRAINT chk_datas CHECK (data_termino > data_inicio)
);

-- ============================================================
-- 5. Tabela: competencia
-- Ref: RF05 – Mapeamento de Competências da Vaga
-- ============================================================
CREATE TABLE competencia (
    id_competencia     SERIAL PRIMARY KEY,
    nome_competencia   VARCHAR(100)  NOT NULL UNIQUE,
    descricao          TEXT
);

-- ============================================================
-- 6. Tabela: vaga
-- Ref: RF04 – Cadastro de Vagas de Trabalho
-- ============================================================
CREATE TABLE vaga (
    id_vaga         SERIAL PRIMARY KEY,
    id_parceiro     INT             NOT NULL REFERENCES parceiro(id_parceiro),
    id_usuario      INT             NOT NULL REFERENCES usuario(id_usuario),
    cargo           VARCHAR(150)    NOT NULL,
    requisitos      TEXT            NOT NULL,
    carga_horaria   VARCHAR(50)     NOT NULL,
    remuneracao     NUMERIC(10,2)   NOT NULL CHECK (remuneracao >= 0),
    pcd             BOOLEAN         NOT NULL,
    data_cadastro   TIMESTAMP       NOT NULL DEFAULT NOW(),
    status          VARCHAR(20)     NOT NULL DEFAULT 'ABERTA' CHECK (status IN ('ABERTA', 'ENCERRADA'))
);

-- ============================================================
-- 7. Tabela associativa: vaga_competencia (N:N)
-- Ref: RF05
-- ============================================================
CREATE TABLE vaga_competencia (
    id_vaga         INT NOT NULL REFERENCES vaga(id_vaga),
    id_competencia  INT NOT NULL REFERENCES competencia(id_competencia),
    PRIMARY KEY (id_vaga, id_competencia)   -- RN: impede duplicidade
);

-- ============================================================
-- Dados iniciais de exemplo
-- ============================================================
INSERT INTO usuario (nome, email, senha_hash, perfil)
VALUES ('Administrador', 'admin@terraesperanca.org', 'hash_exemplo', 'ADMINISTRADOR');

INSERT INTO competencia (nome_competencia, descricao) VALUES
  ('Limpeza',     'Serviços gerais de limpeza e conservação'),
  ('Cozinha',     'Preparo e manipulação de alimentos'),
  ('Logística',   'Controle e movimentação de estoque'),
  ('Atendimento', 'Recepção e suporte ao cliente'),
  ('Organização', 'Organização de espaços e arquivos');
