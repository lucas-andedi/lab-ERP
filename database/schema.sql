-- Lab-ERP Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS lab_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lab_erp;

-- ==================== CATEGORIES ====================
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==================== PRODUITS ====================
CREATE TABLE IF NOT EXISTS produits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(50) NOT NULL UNIQUE,
  nom VARCHAR(200) NOT NULL,
  categorie VARCHAR(100),
  categorie_id INT,
  prix_achat DECIMAL(12,2) DEFAULT 0,
  prix_vente DECIMAL(12,2) DEFAULT 0,
  quantite INT DEFAULT 0,
  unite VARCHAR(20) DEFAULT 'pcs',
  seuil_alerte INT DEFAULT 0,
  emplacement VARCHAR(200),
  fournisseur VARCHAR(200),
  date_ajout DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==================== MOUVEMENTS STOCK ====================
CREATE TABLE IF NOT EXISTS mouvements_stock (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produit_id INT NOT NULL,
  produit VARCHAR(200),
  type ENUM('entree', 'sortie') NOT NULL,
  quantite INT NOT NULL,
  date DATE DEFAULT (CURRENT_DATE),
  motif TEXT,
  responsable VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produit_id) REFERENCES produits(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==================== CLIENTS ====================
CREATE TABLE IF NOT EXISTS clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  nom VARCHAR(200) NOT NULL,
  contact VARCHAR(150),
  email VARCHAR(150),
  telephone VARCHAR(50),
  adresse TEXT,
  ville VARCHAR(100),
  type ENUM('Entreprise', 'Particulier') DEFAULT 'Entreprise',
  statut ENUM('Actif', 'Inactif') DEFAULT 'Actif',
  ca_total DECIMAL(14,2) DEFAULT 0,
  solde DECIMAL(14,2) DEFAULT 0,
  date_creation DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==================== COMMANDES ====================
CREATE TABLE IF NOT EXISTS commandes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL UNIQUE,
  client_id INT,
  client VARCHAR(200),
  date DATE DEFAULT (CURRENT_DATE),
  montant DECIMAL(14,2) DEFAULT 0,
  statut ENUM('Nouvelle', 'En préparation', 'En cours', 'Livrée', 'Annulée') DEFAULT 'Nouvelle',
  paiement ENUM('En attente', 'Partielle', 'Payée') DEFAULT 'En attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==================== FOURNISSEURS ====================
CREATE TABLE IF NOT EXISTS fournisseurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  nom VARCHAR(200) NOT NULL,
  contact VARCHAR(150),
  email VARCHAR(150),
  telephone VARCHAR(50),
  adresse TEXT,
  ville VARCHAR(100),
  categorie VARCHAR(100),
  statut ENUM('Actif', 'Inactif') DEFAULT 'Actif',
  note DECIMAL(3,1) DEFAULT 0,
  total_achats DECIMAL(14,2) DEFAULT 0,
  solde_du DECIMAL(14,2) DEFAULT 0,
  delai_moyen VARCHAR(50),
  date_creation DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==================== BONS DE COMMANDE ====================
CREATE TABLE IF NOT EXISTS bons_commande (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL UNIQUE,
  fournisseur_id INT,
  fournisseur VARCHAR(200),
  date DATE DEFAULT (CURRENT_DATE),
  montant DECIMAL(14,2) DEFAULT 0,
  statut ENUM('Brouillon', 'Envoyée', 'En transit', 'Reçue', 'Annulée') DEFAULT 'Brouillon',
  paiement ENUM('En attente', 'Payé') DEFAULT 'En attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (fournisseur_id) REFERENCES fournisseurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==================== COMPTES BANCAIRES ====================
CREATE TABLE IF NOT EXISTS comptes_bancaires (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(200) NOT NULL,
  banque VARCHAR(100),
  numero VARCHAR(100),
  solde DECIMAL(14,2) DEFAULT 0,
  type ENUM('Courant', 'Épargne') DEFAULT 'Courant',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==================== TRANSACTIONS ====================
CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date DATE DEFAULT (CURRENT_DATE),
  description TEXT NOT NULL,
  type ENUM('entree', 'sortie') NOT NULL,
  categorie VARCHAR(100),
  montant DECIMAL(14,2) NOT NULL,
  compte_id INT,
  compte VARCHAR(200),
  reference VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (compte_id) REFERENCES comptes_bancaires(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==================== DEPARTEMENTS ====================
CREATE TABLE IF NOT EXISTS departements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  responsable VARCHAR(150),
  effectif INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==================== EMPLOYES ====================
CREATE TABLE IF NOT EXISTS employes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  matricule VARCHAR(50) NOT NULL UNIQUE,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  telephone VARCHAR(50),
  poste VARCHAR(150),
  departement_id INT,
  departement VARCHAR(100),
  date_embauche DATE,
  type_contrat ENUM('CDI', 'CDD', 'Stage', 'Intérim') DEFAULT 'CDI',
  salaire DECIMAL(12,2) DEFAULT 0,
  statut VARCHAR(50) DEFAULT 'Actif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (departement_id) REFERENCES departements(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ==================== CONGES ====================
CREATE TABLE IF NOT EXISTS conges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employe_id INT,
  employe VARCHAR(200),
  type VARCHAR(100) NOT NULL,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  jours INT DEFAULT 1,
  statut ENUM('En attente', 'Approuvé', 'Refusé') DEFAULT 'En attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employe_id) REFERENCES employes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==================== SEED DATA ====================

INSERT INTO categories (nom, description) VALUES
('Matières premières', 'Matériaux bruts pour production'),
('Produits finis', 'Produits prêts à la vente'),
('Emballages', 'Matériaux d''emballage'),
('Pièces détachées', 'Pièces de rechange'),
('Consommables', 'Fournitures de bureau et consommables');

INSERT INTO comptes_bancaires (nom, banque, numero, solde, type) VALUES
('Compte courant principal', 'BNP Paribas', 'FR76 3000 4012 3456 7890 1234 567', 285400.00, 'Courant'),
('Compte épargne entreprise', 'Société Générale', 'FR76 3000 3012 3456 7890 1234 568', 150000.00, 'Épargne'),
('Compte opérationnel', 'Crédit Agricole', 'FR76 3006 0012 3456 7890 1234 569', 42800.00, 'Courant');

INSERT INTO departements (nom, responsable, effectif) VALUES
('Direction générale', 'Jean-Marc Dubois', 3),
('Production', 'Sophie Bernard', 18),
('Commercial', 'Marie Laurent', 8),
('Logistique', 'Paul Martin', 12),
('Ressources Humaines', 'Claire Petit', 4),
('Comptabilité & Finance', 'Antoine Roux', 5),
('Informatique', 'Nicolas Garnier', 6);
