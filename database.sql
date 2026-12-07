CREATE DATABASE IF NOT EXISTS petite_caisse
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE petite_caisse;

CREATE TABLE IF NOT EXISTS operations (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date_operation DATE NOT NULL,
    designation VARCHAR(180) NOT NULL,
    categorie VARCHAR(100) NOT NULL,
    entree BIGINT UNSIGNED NOT NULL DEFAULT 0,
    sortie BIGINT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date_operation (date_operation)
);

-- Solde initial : 4 200 000 Ar
-- Ces trois lignes reproduisent les exemples affichés dans l'interface.
INSERT INTO operations (date_operation, designation, categorie, entree, sortie)
SELECT '2026-12-07', 'Vente produits', 'Vente', 500000, 0
WHERE NOT EXISTS (SELECT 1 FROM operations WHERE designation = 'Vente produits');

INSERT INTO operations (date_operation, designation, categorie, entree, sortie)
SELECT '2026-12-06', 'Achat fournitures', 'Achat', 0, 200000
WHERE NOT EXISTS (SELECT 1 FROM operations WHERE designation = 'Achat fournitures');

INSERT INTO operations (date_operation, designation, categorie, entree, sortie)
SELECT '2026-12-05', 'Apport caisse', 'Apport', 1000000, 0
WHERE NOT EXISTS (SELECT 1 FROM operations WHERE designation = 'Apport caisse');
