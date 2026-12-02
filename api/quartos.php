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

if ($metodo === "POST") {
    $dados = json_decode(file_get_contents("php://input"), true);

    if (
        !is_array($dados) ||
        empty($dados["numero"]) ||
        empty($dados["categoria"]) ||
        empty($dados["capacidade"]) ||
        empty($dados["valor_diaria"])
    ) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "Preencha todos os campos do quarto."]);
        exit;
    }

    $sql = "INSERT INTO quartos (numero, categoria, capacidade, valor_diaria, imagem) VALUES (?, ?, ?, ?, ?) RETURNING id";
    $comando = $pdo->prepare($sql);
    $comando->execute([
        (int) $dados["numero"],
        trim($dados["categoria"]),
        (int) $dados["capacidade"],
        (float) $dados["valor_diaria"],
        $dados["imagem"] ?? null
    ]);

    $id = $comando->fetchColumn();
    http_response_code(201);
    echo json_encode(["erro" => false, "Mensagem" => "Quarto cadastrado com sucesso!", "id" => (int) $id]);
    exit;
}

if ($metodo === "GET") {
    $dataEntrada = $_GET["data_entrada"] ?? null;
    $dataSaida = $_GET["data_saida"] ?? null;

    if ($dataEntrada && $dataSaida) {
        if (!validarData($dataEntrada) || !validarData($dataSaida) || $dataSaida <= $dataEntrada) {
            http_response_code(400);
            echo json_encode(["erro" => true, "Mensagem" => "Período de datas inválido."]);
            exit;
        }

        $sql = "SELECT q.*,
                       NOT EXISTS (
                           SELECT 1
                           FROM reservas r
                           WHERE r.quarto_id = q.id
                             AND r.data_entrada < ?
                             AND r.data_saida > ?
                       ) AS disponivel
                FROM quartos q
                ORDER BY q.numero, q.id";

        $comando = $pdo->prepare($sql);
        $comando->execute([$dataSaida, $dataEntrada]);
        $quartos = $comando->fetchAll();

        foreach ($quartos as &$quarto) {
            $quarto["disponivel"] = filter_var($quarto["disponivel"], FILTER_VALIDATE_BOOLEAN);
        }

        echo json_encode($quartos);
        exit;
    }

    $sql = "SELECT * FROM quartos ORDER BY numero, id";
    $comando = $pdo->query($sql);
    $quartos = $comando->fetchAll();

    echo json_encode($quartos);
    exit;
}

if ($metodo === "PUT") {
    $dados = json_decode(file_get_contents("php://input"), true);

    if (!is_array($dados) || empty($dados["id"])) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "ID do quarto é obrigatório."]);
        exit;
    }

    $sql = "UPDATE quartos SET numero=?, categoria=?, capacidade=?, valor_diaria=?, imagem=COALESCE(?, imagem) WHERE id=?";
    $comando = $pdo->prepare($sql);
    $comando->execute([
        (int) $dados["numero"],
        trim($dados["categoria"]),
        (int) $dados["capacidade"],
        (float) $dados["valor_diaria"],
        $dados["imagem"] ?? null,
        (int) $dados["id"]
    ]);

    echo json_encode([
        "erro" => false,
        "Mensagem" => "Quarto atualizado com sucesso!"
    ]);
    exit;
}

if ($metodo === "DELETE") {
    $dados = json_decode(file_get_contents("php://input"), true);
    $id = $dados["id"] ?? ($_GET["id"] ?? null);

    if (empty($id)) {
        http_response_code(400);
        echo json_encode(["erro" => true, "Mensagem" => "ID do quarto é obrigatório."]);
        exit;
    }

    $sql = "DELETE FROM quartos WHERE id = ?";
    $comando = $pdo->prepare($sql);
    $comando->execute([(int) $id]);

    echo json_encode([
        "erro" => false,
        "Mensagem" => "Quarto deletado com sucesso!"
    ]);
    exit;
}
