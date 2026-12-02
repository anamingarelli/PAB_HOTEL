<?php

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require "conexao.php";

$metodo = $_SERVER["REQUEST_METHOD"];

function validarData(string $data): bool
{
    $dt = DateTime::createFromFormat("Y-m-d", $data);
    return $dt !== false && $dt->format("Y-m-d") === $data;
}

function calcularDiarias(string $entrada, string $saida): int
{
    $dtEntrada = new DateTime($entrada);
    $dtSaida = new DateTime($saida);
    return (int) $dtEntrada->diff($dtSaida)->days;
}

function resolverUsuarioId(PDO $pdo, array $dados): int
{
    if (!empty($dados["usuario_id"])) {
        $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE id = ?");
        $stmt->execute([(int) $dados["usuario_id"]]);
        $id = $stmt->fetchColumn();
        if ($id) {
            return (int) $id;
        }
        throw new InvalidArgumentException("Usuário informado não foi encontrado.");
    }

    $nome = trim((string) ($dados["nome"] ?? ""));
    $email = trim((string) ($dados["email"] ?? ""));

    if ($nome === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException("Informe um nome e um e-mail válido para concluir a reserva.");
    }

    $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE LOWER(email) = LOWER(?)");
    $stmt->execute([$email]);
    $existente = $stmt->fetchColumn();

    if ($existente) {
        return (int) $existente;
    }

    $senhaHash = password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
        "INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, 'usuario') RETURNING id"
    );
    $stmt->execute([$nome, strtolower($email), $senhaHash]);
    return (int) $stmt->fetchColumn();
}

if ($metodo === "POST") {
    $dados = json_decode(file_get_contents("php://input"), true);

    if (!is_array($dados)) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "Dados inválidos."]);
        exit;
    }

    $quartoId = (int) ($dados["quarto_id"] ?? 0);
    $dataEntrada = trim((string) ($dados["data_entrada"] ?? ""));
    $dataSaida = trim((string) ($dados["data_saida"] ?? ""));

    if ($quartoId <= 0 || !validarData($dataEntrada) || !validarData($dataSaida)) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "Selecione um quarto e datas válidas de check-in e check-out."]);
        exit;
    }

    if ($dataSaida <= $dataEntrada) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "A data de check-out deve ser posterior à data de check-in."]);
        exit;
    }

    $stmtQuarto = $pdo->prepare("SELECT id, numero, categoria, valor_diaria FROM quartos WHERE id = ?");
    $stmtQuarto->execute([$quartoId]);
    $quarto = $stmtQuarto->fetch();

    if (!$quarto) {
        http_response_code(404);
        echo json_encode(["erro" => true, "Mensagem" => "Quarto selecionado não foi encontrado."]);
        exit;
    }

    $sqlConflito = "SELECT id FROM reservas
                    WHERE quarto_id = ?
                      AND data_entrada < ?
                      AND data_saida > ?";
    $comandoConflito = $pdo->prepare($sqlConflito);
    $comandoConflito->execute([$quartoId, $dataSaida, $dataEntrada]);

    if ($comandoConflito->fetchColumn()) {
        http_response_code(409);
        echo json_encode([
            "erro" => true,
            "Mensagem" => "Este quarto já está reservado nessas datas!"
        ]);
        exit;
    }

    try {
        $usuarioId = resolverUsuarioId($pdo, $dados);
    } catch (InvalidArgumentException $e) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => $e->getMessage()]);
        exit;
    }

    $diarias = calcularDiarias($dataEntrada, $dataSaida);
    $valorTotal = round($diarias * (float) $quarto["valor_diaria"], 2);

    $sql = "INSERT INTO reservas (usuario_id, quarto_id, data_entrada, data_saida, valor_total)
            VALUES (?, ?, ?, ?, ?)
            RETURNING id";
    $comando = $pdo->prepare($sql);
    $comando->execute([
        $usuarioId,
        $quartoId,
        $dataEntrada,
        $dataSaida,
        $valorTotal
    ]);

    $reservaId = (int) $comando->fetchColumn();

    http_response_code(201);
    echo json_encode([
        "erro" => false,
        "Mensagem" => "Reserva cadastrada com sucesso!",
        "id" => $reservaId,
        "diarias" => $diarias,
        "valor_total" => $valorTotal
    ]);
    exit;
}

if ($metodo === "GET") {
    $quartoId = isset($_GET["quarto_id"]) ? (int) $_GET["quarto_id"] : null;

    $sql = "SELECT r.id,
                   r.usuario_id,
                   r.quarto_id,
                   r.data_entrada,
                   r.data_saida,
                   r.valor_total,
                   q.numero AS quarto_numero,
                   q.categoria AS quarto_categoria,
                   q.capacidade AS quarto_capacidade,
                   q.valor_diaria,
                   q.imagem AS quarto_imagem,
                   u.nome AS hospede_nome
            FROM reservas r
            INNER JOIN quartos q ON q.id = r.quarto_id
            INNER JOIN usuarios u ON u.id = r.usuario_id";

    if ($quartoId) {
        $sql .= " WHERE r.quarto_id = ? ORDER BY r.data_entrada ASC, r.id DESC";
        $comando = $pdo->prepare($sql);
        $comando->execute([$quartoId]);
    } else {
        $sql .= " ORDER BY r.data_entrada ASC, r.id DESC";
        $comando = $pdo->query($sql);
    }

    $reservas = $comando->fetchAll();
    echo json_encode($reservas);
    exit;
}

if ($metodo === "PUT") {
    $dados = json_decode(file_get_contents("php://input"), true);

    if (
        !is_array($dados) ||
        empty($dados["id"]) ||
        empty($dados["usuario_id"]) ||
        empty($dados["quarto_id"]) ||
        empty($dados["data_entrada"]) ||
        empty($dados["data_saida"])
    ) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "Dados incompletos para atualizar a reserva."]);
        exit;
    }

    $id = (int) $dados["id"];
    $quartoId = (int) $dados["quarto_id"];
    $dataEntrada = trim((string) $dados["data_entrada"]);
    $dataSaida = trim((string) $dados["data_saida"]);

    if (!validarData($dataEntrada) || !validarData($dataSaida) || $dataSaida <= $dataEntrada) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "Período de datas inválido."]);
        exit;
    }

    $sql = "SELECT id FROM reservas
            WHERE quarto_id = ?
              AND data_entrada < ?
              AND data_saida > ?
              AND id != ?";
    $comando = $pdo->prepare($sql);
    $comando->execute([$quartoId, $dataSaida, $dataEntrada, $id]);

    if ($comando->fetchColumn()) {
        http_response_code(409);
        echo json_encode([
            "erro" => true,
            "Mensagem" => "Este quarto já está reservado nessas datas!"
        ]);
        exit;
    }

    $stmtQuarto = $pdo->prepare("SELECT valor_diaria FROM quartos WHERE id = ?");
    $stmtQuarto->execute([$quartoId]);
    $valorDiaria = $stmtQuarto->fetchColumn();

    if ($valorDiaria === false) {
        http_response_code(404);
        echo json_encode(["erro" => true, "Mensagem" => "Quarto não encontrado."]);
        exit;
    }

    $diarias = calcularDiarias($dataEntrada, $dataSaida);
    $valorTotal = round($diarias * (float) $valorDiaria, 2);

    $sql = "UPDATE reservas SET usuario_id=?, quarto_id=?, data_entrada=?, data_saida=?, valor_total=? WHERE id=?";
    $comando = $pdo->prepare($sql);
    $comando->execute([
        (int) $dados["usuario_id"],
        $quartoId,
        $dataEntrada,
        $dataSaida,
        $valorTotal,
        $id
    ]);

    echo json_encode([
        "erro" => false,
        "Mensagem" => "Reserva atualizada com sucesso!"
    ]);
    exit;
}

if ($metodo === "DELETE") {
    $dados = json_decode(file_get_contents("php://input"), true);
    $id = $dados["id"] ?? ($_GET["id"] ?? null);

    if (empty($id)) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "ID da reserva é obrigatório."]);
        exit;
    }

    $sql = "DELETE FROM reservas WHERE id = ?";
    $comando = $pdo->prepare($sql);
    $comando->execute([(int) $id]);

    echo json_encode([
        "erro" => false,
        "Mensagem" => "Reserva deletada com sucesso!"
    ]);
    exit;
}
