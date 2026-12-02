-- Estrutura e dados iniciais do Pamarelli Hotel (PostgreSQL)

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(30) NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS quartos (
    id SERIAL PRIMARY KEY,
    numero INTEGER NOT NULL UNIQUE,
    categoria VARCHAR(60) NOT NULL,
    capacidade INTEGER NOT NULL CHECK (capacidade > 0),
    valor_diaria NUMERIC(10, 2) NOT NULL CHECK (valor_diaria > 0),
    imagem VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS reservas (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    quarto_id INTEGER NOT NULL REFERENCES quartos(id) ON DELETE CASCADE,
    data_entrada DATE NOT NULL,
    data_saida DATE NOT NULL,
    valor_total NUMERIC(10, 2) NOT NULL CHECK (valor_total >= 0),
    CHECK (data_saida > data_entrada)
);

-- Quartos iniciais
INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 101, 'Luxo', 2, 250.00, 'img/quarto-luxo.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 101);

INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 102, 'Standard', 2, 180.00, 'img/quarto-standard.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 102);

INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 103, 'Standard', 1, 150.00, 'img/quarto-standard.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 103);

INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 201, 'Luxo', 3, 290.00, 'img/quarto-luxo.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 201);

INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 202, 'Suíte', 3, 380.00, 'img/quarto-suite.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 202);

INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem)
SELECT 301, 'Suíte Master', 4, 520.00, 'img/quarto-master.jpg'
WHERE NOT EXISTS (SELECT 1 FROM quartos WHERE numero = 301);
