# 🏨 PAB HOTEL — Sistema de Gerenciamento de Hotel 

## 📌 Sobre o projeto

O **PAB Hotel** é um sistema de gerenciamento de hotel desenvolvido como parte das atividades do curso Técnico em Desenvolvimento de Sistemas do SENAI.

O projeto tem como proposta desenvolver um site no qual os clientes possam conhecer o hotel, visualizar suas acomodações e realizar reservas de forma simples e organizada. Além da parte visual, o sistema também conta com uma estrutura administrativa responsável pelo gerenciamento das informações armazenadas no banco de dados.

O desenvolvimento acontece por etapas, começando pela construção das páginas e organização visual do site. Em seguida, são implementadas as funcionalidades em PHP e a integração com o PostgreSQL, permitindo que as informações sejam cadastradas, consultadas e armazenadas corretamente.

## 🎯 Objetivo do sistema

O principal objetivo do PAB Hotel é facilitar o processo de consulta e gerenciamento de reservas, reunindo em um único sistema as informações relacionadas aos quartos, usuários e hospedagens.

A proposta é oferecer uma navegação simples para os clientes e, ao mesmo tempo, manter os dados organizados para facilitar o controle administrativo do hotel.

## 💻 Tecnologias utilizadas

O projeto utiliza tecnologias voltadas ao desenvolvimento web, cada uma responsável por uma parte do funcionamento do sistema.

| Tecnologia     | Utilização                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------- |
| **HTML5**      | Responsável pela estrutura e organização do conteúdo das páginas.                             |
| **CSS3**       | Utilizado na estilização, cores, espaçamentos e adaptação visual do site.                     |
| **PHP**        | Responsável pelo processamento das informações, cadastros e comunicação com o banco de dados. |
| **PostgreSQL** | Sistema de gerenciamento de banco de dados utilizado para armazenar as informações do hotel.  |
| **JavaScript** | Utilizado para adicionar interações e comportamentos dinâmicos às páginas.                    |

## 🛏️ Funcionalidades do sistema

O PAB Hotel está sendo desenvolvido para reunir as principais operações necessárias para o gerenciamento de um hotel.

### Área do cliente

- **Apresentação do hotel:** página inicial com informações sobre o estabelecimento, suas instalações e serviços oferecidos.
- **Visualização das acomodações:** apresentação dos quartos disponíveis, com imagens, descrições e informações sobre cada categoria.
- **Consulta de disponibilidade:** possibilidade de verificar quais quartos estão disponíveis para determinado período.
- **Cadastro de clientes:** registro das informações necessárias para identificar os hóspedes.
- **Realização de reservas:** preenchimento das informações de hospedagem, como quarto escolhido, data de entrada e data de saída.

### Área administrativa

- **Gerenciamento de quartos:** consulta e organização dos quartos cadastrados no sistema.
- **Gerenciamento de usuários:** armazenamento e consulta dos dados dos clientes.
- **Controle de reservas:** visualização das reservas registradas no banco de dados.
- **Verificação de datas:** identificação de possíveis conflitos entre reservas para evitar que um mesmo quarto seja reservado por hóspedes diferentes no mesmo período.

## 🗄️ Banco de dados

O sistema utiliza o **PostgreSQL** para armazenar e organizar as informações necessárias para o funcionamento do hotel.

O banco de dados foi criado com o nome `pab_hotel` e possui três tabelas principais, responsáveis por separar as informações de acordo com sua finalidade.

| Tabela     | Descrição                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| `quartos`  | Armazena os dados das acomodações, como identificação, características e informações relacionadas aos quartos. |
| `usuarios` | Guarda os dados dos clientes e usuários cadastrados no sistema.                                                |
| `reservas` | Registra as hospedagens, relacionando os usuários aos quartos e às respectivas datas de entrada e saída.       |

A separação dessas informações em tabelas permite manter o banco de dados mais organizado e facilita a consulta e a manutenção dos registros.

### 🔐 Segurança das informações

O projeto também considera alguns cuidados importantes relacionados à segurança dos dados.

As senhas dos usuários são armazenadas por meio da função `password_hash()` do PHP, que gera um hash seguro para evitar que as senhas sejam gravadas diretamente em texto puro.

Além disso, a comunicação com o banco de dados é realizada por meio do PHP, permitindo implementar validações e consultas preparadas para tornar as operações mais seguras.

## 📁 Estrutura de pastas

O projeto está organizado em duas partes principais: o front-end, responsável pela interface que aparece para o usuário, e a API, responsável pelo processamento das informações e pela comunicação com o banco de dados.

```text
PAB_HOTEL/
│
├── front_end/
│   ├── index.html
│   ├── style.css
│   └── imagens/
│       └── ...
│
├── api/
│   ├── conexao.php
│   ├── quartos.php
│   ├── usuarios.php
│   └── reservas.php
│
└── README.md
```

### Organização dos arquivos

- **front_end/:** reúne os arquivos responsáveis pela parte visual e pela navegação do site.
- **index.html:** contém a estrutura da página inicial.
- **style.css:** define a aparência e a organização dos elementos da página.
- **imagens/:** armazena as imagens utilizadas no site, incluindo fotografias das acomodações e áreas do hotel.
- **api/:** reúne os arquivos PHP responsáveis pelas operações do sistema.
- **conexao.php:** realiza a conexão entre o PHP e o banco de dados PostgreSQL.
- **quartos.php:** concentra as operações relacionadas aos quartos cadastrados.
- **usuarios.php:** concentra as operações relacionadas aos usuários.
- **reservas.php:** concentra as operações relacionadas às reservas.

*Essa estrutura pode receber novos arquivos e pastas conforme a implementação de outras funcionalidades.*

## ⚙️ Instalação e configuração

Para executar o projeto em um ambiente local, é necessário ter algumas ferramentas instaladas:

- PHP;
- PostgreSQL;
- Um servidor local compatível com PHP, como Apache;
- Um editor de código, como Visual Studio Code.

### 1. Clonar o repositório

O projeto pode ser obtido por meio do Git:

```bash
git clone URL_DO_REPOSITORIO
```

Após o download, basta abrir a pasta do projeto no editor de código.

### 2. Criar o banco de dados

No PostgreSQL, deve ser criado um banco de dados com o nome utilizado pelo sistema:

```sql
CREATE DATABASE pab_hotel;
```

### 3. Criar as tabelas

Após a criação do banco, devem ser executados os comandos SQL responsáveis pela criação das tabelas `quartos`, `usuarios` e `reservas`, respeitando seus campos, chaves primárias e relacionamentos.

### 4. Configurar a conexão

No arquivo `api/conexao.php`, devem ser informados os dados de acesso ao PostgreSQL, incluindo o endereço do servidor, a porta, o nome do banco, o usuário e a senha.

### 5. Executar o projeto

Com o ambiente configurado, o servidor local poderá ser iniciado para acessar as páginas do PAB Hotel pelo navegador.

## 📌 Status do desenvolvimento

Em desenvolvimento

O PAB Hotel está sendo construído gradualmente, com a implementação das funcionalidades dividida em etapas.

Atualmente, o projeto já possui uma estrutura inicial de banco de dados, com as tabelas destinadas ao armazenamento de quartos, usuários e reservas.

As próximas etapas envolvem a integração completa entre o front-end, o PHP e o PostgreSQL, além da implementação dos cadastros, consultas e verificações de disponibilidade dos quartos.

## 👩‍💻 Desenvolvedores

- **Ana Clara Mingarelli Versiani**
- **Eduardo Otávio Mendes Paulino**
- **Beatriz Andrade**

Estudantes do curso Técnico em Desenvolvimento de Sistemas — SENAI.

Projeto acadêmico desenvolvido em equipe, com o objetivo de aplicar na prática os conhecimentos adquiridos durante o curso, envolvendo desenvolvimento web, programação em PHP, estilização com CSS e gerenciamento de banco de dados.