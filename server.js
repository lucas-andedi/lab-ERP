import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createPool } from 'mysql2/promise';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'lab_erp',
  waitForConnections: true,
  connectionLimit: 10,
});

// Helper for route handlers
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ==================== PRODUITS ====================
app.get('/api/produits', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM produits ORDER BY id DESC');
  res.json(rows);
}));

app.get('/api/produits/:id', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM produits WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Produit non trouvé' });
  res.json(rows[0]);
}));

app.post('/api/produits', asyncHandler(async (req, res) => {
  const { reference, nom, categorie, prix_achat, prix_vente, quantite, unite, seuil_alerte, emplacement, fournisseur } = req.body;
  const [result] = await pool.query(
    'INSERT INTO produits (reference, nom, categorie, prix_achat, prix_vente, quantite, unite, seuil_alerte, emplacement, fournisseur) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [reference, nom, categorie, prix_achat, prix_vente || 0, quantite, unite, seuil_alerte, emplacement, fournisseur]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

app.put('/api/produits/:id', asyncHandler(async (req, res) => {
  const { reference, nom, categorie, prix_achat, prix_vente, quantite, unite, seuil_alerte, emplacement, fournisseur } = req.body;
  await pool.query(
    'UPDATE produits SET reference=?, nom=?, categorie=?, prix_achat=?, prix_vente=?, quantite=?, unite=?, seuil_alerte=?, emplacement=?, fournisseur=? WHERE id=?',
    [reference, nom, categorie, prix_achat, prix_vente, quantite, unite, seuil_alerte, emplacement, fournisseur, req.params.id]
  );
  res.json({ id: parseInt(req.params.id), ...req.body });
}));

app.delete('/api/produits/:id', asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM produits WHERE id = ?', [req.params.id]);
  res.json({ message: 'Produit supprimé' });
}));

// ==================== MOUVEMENTS STOCK ====================
app.get('/api/mouvements', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM mouvements_stock ORDER BY date DESC, id DESC');
  res.json(rows);
}));

app.post('/api/mouvements', asyncHandler(async (req, res) => {
  const { produit_id, produit, type, quantite, motif, responsable } = req.body;
  const [result] = await pool.query(
    'INSERT INTO mouvements_stock (produit_id, produit, type, quantite, date, motif, responsable) VALUES (?, ?, ?, ?, CURDATE(), ?, ?)',
    [produit_id, produit, type, quantite, motif, responsable]
  );
  // Update stock quantity
  const op = type === 'entree' ? '+' : '-';
  await pool.query(`UPDATE produits SET quantite = quantite ${op} ? WHERE id = ?`, [quantite, produit_id]);
  res.status(201).json({ id: result.insertId, ...req.body });
}));

// ==================== CLIENTS ====================
app.get('/api/clients', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM clients ORDER BY id DESC');
  res.json(rows);
}));

app.get('/api/clients/:id', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Client non trouvé' });
  res.json(rows[0]);
}));

app.post('/api/clients', asyncHandler(async (req, res) => {
  const { code, nom, contact, email, telephone, adresse, ville, type, statut } = req.body;
  const [result] = await pool.query(
    'INSERT INTO clients (code, nom, contact, email, telephone, adresse, ville, type, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [code, nom, contact, email, telephone, adresse, ville, type, statut]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

app.put('/api/clients/:id', asyncHandler(async (req, res) => {
  const { code, nom, contact, email, telephone, adresse, ville, type, statut } = req.body;
  await pool.query(
    'UPDATE clients SET code=?, nom=?, contact=?, email=?, telephone=?, adresse=?, ville=?, type=?, statut=? WHERE id=?',
    [code, nom, contact, email, telephone, adresse, ville, type, statut, req.params.id]
  );
  res.json({ id: parseInt(req.params.id), ...req.body });
}));

app.delete('/api/clients/:id', asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM clients WHERE id = ?', [req.params.id]);
  res.json({ message: 'Client supprimé' });
}));

// ==================== COMMANDES ====================
app.get('/api/commandes', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM commandes ORDER BY date DESC, id DESC');
  res.json(rows);
}));

app.post('/api/commandes', asyncHandler(async (req, res) => {
  const { numero, client_id, client, date, montant, statut, paiement } = req.body;
  const [result] = await pool.query(
    'INSERT INTO commandes (numero, client_id, client, date, montant, statut, paiement) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [numero, client_id, client, date, montant, statut, paiement]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

// ==================== FOURNISSEURS ====================
app.get('/api/fournisseurs', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM fournisseurs ORDER BY id DESC');
  res.json(rows);
}));

app.get('/api/fournisseurs/:id', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM fournisseurs WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Fournisseur non trouvé' });
  res.json(rows[0]);
}));

app.post('/api/fournisseurs', asyncHandler(async (req, res) => {
  const { code, nom, contact, email, telephone, adresse, ville, categorie, statut, delai_moyen } = req.body;
  const [result] = await pool.query(
    'INSERT INTO fournisseurs (code, nom, contact, email, telephone, adresse, ville, categorie, statut, delai_moyen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [code, nom, contact, email, telephone, adresse, ville, categorie, statut, delai_moyen]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

app.put('/api/fournisseurs/:id', asyncHandler(async (req, res) => {
  const { code, nom, contact, email, telephone, adresse, ville, categorie, statut, delai_moyen } = req.body;
  await pool.query(
    'UPDATE fournisseurs SET code=?, nom=?, contact=?, email=?, telephone=?, adresse=?, ville=?, categorie=?, statut=?, delai_moyen=? WHERE id=?',
    [code, nom, contact, email, telephone, adresse, ville, categorie, statut, delai_moyen, req.params.id]
  );
  res.json({ id: parseInt(req.params.id), ...req.body });
}));

app.delete('/api/fournisseurs/:id', asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM fournisseurs WHERE id = ?', [req.params.id]);
  res.json({ message: 'Fournisseur supprimé' });
}));

// ==================== BONS DE COMMANDE ====================
app.get('/api/bons-commande', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM bons_commande ORDER BY date DESC, id DESC');
  res.json(rows);
}));

app.post('/api/bons-commande', asyncHandler(async (req, res) => {
  const { numero, fournisseur_id, fournisseur, date, montant, statut, paiement } = req.body;
  const [result] = await pool.query(
    'INSERT INTO bons_commande (numero, fournisseur_id, fournisseur, date, montant, statut, paiement) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [numero, fournisseur_id, fournisseur, date, montant, statut, paiement]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

// ==================== TRANSACTIONS ====================
app.get('/api/transactions', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM transactions ORDER BY date DESC, id DESC');
  res.json(rows);
}));

app.post('/api/transactions', asyncHandler(async (req, res) => {
  const { date, description, type, categorie, montant, compte_id, compte, reference } = req.body;
  const [result] = await pool.query(
    'INSERT INTO transactions (date, description, type, categorie, montant, compte_id, compte, reference) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [date, description, type, categorie, montant, compte_id, compte, reference]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

// ==================== COMPTES BANCAIRES ====================
app.get('/api/comptes', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM comptes_bancaires');
  res.json(rows);
}));

// ==================== EMPLOYES ====================
app.get('/api/employes', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM employes ORDER BY id DESC');
  res.json(rows);
}));

app.get('/api/employes/:id', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM employes WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Employé non trouvé' });
  res.json(rows[0]);
}));

app.post('/api/employes', asyncHandler(async (req, res) => {
  const { matricule, nom, prenom, email, telephone, poste, departement_id, departement, date_embauche, type_contrat, salaire, statut } = req.body;
  const [result] = await pool.query(
    'INSERT INTO employes (matricule, nom, prenom, email, telephone, poste, departement_id, departement, date_embauche, type_contrat, salaire, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [matricule, nom, prenom, email, telephone, poste, departement_id, departement, date_embauche, type_contrat, salaire, statut]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

app.put('/api/employes/:id', asyncHandler(async (req, res) => {
  const { matricule, nom, prenom, email, telephone, poste, departement_id, departement, date_embauche, type_contrat, salaire, statut } = req.body;
  await pool.query(
    'UPDATE employes SET matricule=?, nom=?, prenom=?, email=?, telephone=?, poste=?, departement_id=?, departement=?, date_embauche=?, type_contrat=?, salaire=?, statut=? WHERE id=?',
    [matricule, nom, prenom, email, telephone, poste, departement_id, departement, date_embauche, type_contrat, salaire, statut, req.params.id]
  );
  res.json({ id: parseInt(req.params.id), ...req.body });
}));

app.delete('/api/employes/:id', asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM employes WHERE id = ?', [req.params.id]);
  res.json({ message: 'Employé supprimé' });
}));

// ==================== DEPARTEMENTS ====================
app.get('/api/departements', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM departements');
  res.json(rows);
}));

// ==================== CONGES ====================
app.get('/api/conges', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM conges ORDER BY id DESC');
  res.json(rows);
}));

app.post('/api/conges', asyncHandler(async (req, res) => {
  const { employe_id, employe, type, date_debut, date_fin, jours, statut } = req.body;
  const [result] = await pool.query(
    'INSERT INTO conges (employe_id, employe, type, date_debut, date_fin, jours, statut) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [employe_id, employe, type, date_debut, date_fin, jours, statut]
  );
  res.status(201).json({ id: result.insertId, ...req.body });
}));

app.put('/api/conges/:id', asyncHandler(async (req, res) => {
  const { statut } = req.body;
  await pool.query('UPDATE conges SET statut=? WHERE id=?', [statut, req.params.id]);
  res.json({ id: parseInt(req.params.id), statut });
}));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur serveur interne', details: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Lab-ERP API running on port ${PORT}`);
});
