<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$method = $_SERVER["REQUEST_METHOD"];
$action = $_GET["action"] ?? "";

function response($success, $data = null, $message = "") {
    echo json_encode(["success" => $success, "data" => $data, "message" => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function readInput() {
    $input = json_decode(file_get_contents("php://input"), true);
    return is_array($input) ? $input : $_POST;
}

if ($method === "GET" && $action === "list") {
    $result = $conn->query("SELECT id, date_operation AS date, designation, categorie, entree, sortie
                            FROM operations ORDER BY date_operation DESC, id DESC");
    if (!$result) response(false, null, "Erreur lors du chargement.");
    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $row["entree"] = (int)$row["entree"];
        $row["sortie"] = (int)$row["sortie"];
        $rows[] = $row;
    }
    response(true, $rows);
}

if ($method === "POST" && $action === "create") {
    $data = readInput();
    $date = trim($data["date"] ?? date("Y-m-d"));
    $designation = trim($data["designation"] ?? "");
    $categorie = trim($data["categorie"] ?? "");
    $entree = (int)($data["entree"] ?? 0);
    $sortie = (int)($data["sortie"] ?? 0);

    if ($designation === "" || $categorie === "" || $entree < 0 || $sortie < 0 ||
        (($entree > 0) === ($sortie > 0)) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        response(false, null, "Données invalides. Saisissez une entrée OU une sortie.");
    }

    $stmt = $conn->prepare("INSERT INTO operations (date_operation, designation, categorie, entree, sortie) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssii", $date, $designation, $categorie, $entree, $sortie);
    if (!$stmt->execute()) response(false, null, "Impossible d'ajouter l'opération.");
    response(true, ["id" => $stmt->insert_id], "Opération ajoutée.");
}

if ($method === "POST" && $action === "update") {
    $data = readInput();
    $id = (int)($data["id"] ?? 0);
    $date = trim($data["date"] ?? "");
    $designation = trim($data["designation"] ?? "");
    $categorie = trim($data["categorie"] ?? "");
    $entree = (int)($data["entree"] ?? 0);
    $sortie = (int)($data["sortie"] ?? 0);

    if ($id <= 0 || $designation === "" || $categorie === "" || $entree < 0 || $sortie < 0 ||
        (($entree > 0) === ($sortie > 0)) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        response(false, null, "Données de modification invalides.");
    }

    $stmt = $conn->prepare("UPDATE operations SET date_operation=?, designation=?, categorie=?, entree=?, sortie=? WHERE id=?");
    $stmt->bind_param("sssiii", $date, $designation, $categorie, $entree, $sortie, $id);
    if (!$stmt->execute()) response(false, null, "Impossible de modifier l'opération.");
    response(true, null, "Opération modifiée.");
}

if ($method === "POST" && $action === "delete") {
    $data = readInput();
    $id = (int)($data["id"] ?? 0);
    if ($id <= 0) response(false, null, "Identifiant invalide.");
    $stmt = $conn->prepare("DELETE FROM operations WHERE id=?");
    $stmt->bind_param("i", $id);
    if (!$stmt->execute()) response(false, null, "Impossible de supprimer l'opération.");
    response(true, null, "Opération supprimée.");
}

http_response_code(404);
response(false, null, "Action inconnue.");
