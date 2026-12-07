<?php
// Configuration de la base de données MySQL
$host = "localhost";
$user = "root";
$password = "";
$database = "petite_caisse";

$conn = new mysqli($host, $user, $password, $database);
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(["success" => false, "message" => "Connexion MySQL impossible."]));
}
$conn->set_charset("utf8mb4");
