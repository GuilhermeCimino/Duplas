<?php
// Permite que o Expo acesse esse script de fora
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Responde às requisições de teste do Axios
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// CONFIGURAÇÃO DA CONEXÃO COM O XAMPP
$host = "localhost";
$user = "root";       // Padrão do XAMPP
$pass = "";           // Padrão do XAMPP (vazio)
$dbname = "torneio_db"; // Nome do banco de dados

$conn = new mysqli($host, $user, $pass, $dbname);

// Verifica se a conexão falhou
if ($conn->connect_error) {
    die(json_encode(["error" => "Falha na conexão: " . $conn->connect_error]));
}

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // LISTAR DUPLAS (Puxa tudo do banco, incluindo a foto_dupla)
        $sql = "SELECT * FROM duplas ORDER BY id DESC";
        $result = $conn->query($sql);
        $duplas = [];
        while($row = $result->fetch_assoc()) {
            $row['id'] = (string)$row['id']; // Garante que o ID vá como Texto para o React Native
            $row['ranking'] = (int)$row['ranking'];
            $duplas[] = $row;
        }
        echo json_encode($duplas);
        break;

    case 'POST':
        // CADASTRAR DUPLA
        $data = json_decode(file_get_contents("php://input"), true);
        $nome = $conn->real_escape_string($data['nome_dupla']);
        $integrante = $conn->real_escape_string($data['integrante_2']);
        $competicao = $conn->real_escape_string($data['competicao']);
        $ranking = (int)$data['ranking'];
        $data_criacao = $conn->real_escape_string($data['data_criacao']);
        
        // 🌟 NOVA LINHA: Lê a foto gigante enviada pelo celular
        $foto_dupla = isset($data['foto_dupla']) ? $conn->real_escape_string($data['foto_dupla']) : '';
        
        // 🌟 SQL ATUALIZADO: Incluindo a coluna foto_dupla e seu valor correspondente
        $sql = "INSERT INTO duplas (nome_dupla, integrante_2, competicao, ranking, data_criacao, foto_dupla) 
                VALUES ('$nome', '$integrante', '$competicao', $ranking, '$data_criacao', '$foto_dupla')";
        
        if($conn->query($sql)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;

    case 'PUT':
        // ATUALIZAR DUPLA
        $id = intval($_GET['id']);
        $data = json_decode(file_get_contents("php://input"), true);
        $nome = $conn->real_escape_string($data['nome_dupla']);
        $integrante = $conn->real_escape_string($data['integrante_2']);
        $competicao = $conn->real_escape_string($data['competicao']);
        $ranking = (int)$data['ranking'];
        
        // 🌟 NOVA LINHA: Captura a foto (nova ou modificada) para a atualização
        $foto_dupla = isset($data['foto_dupla']) ? $conn->real_escape_string($data['foto_dupla']) : '';

        // 🌟 SQL ATUALIZADO: Altera também o campo foto_dupla na edição
        $sql = "UPDATE duplas SET nome_dupla='$nome', integrante_2='$integrante', 
                competicao='$competicao', ranking=$ranking, foto_dupla='$foto_dupla' WHERE id=$id";
        
        if($conn->query($sql)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;

    case 'DELETE':
        // DELETAR DUPLA
        $id = intval($_GET['id']);
        $sql = "DELETE FROM duplas WHERE id=$id";
        
        if($conn->query($sql)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
}

$conn->close();
?>