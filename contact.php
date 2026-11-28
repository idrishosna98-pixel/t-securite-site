<?php
/* ====================================================================
   T-Sécurité — Réception du formulaire de devis et envoi par email
   Appelé en AJAX par script.js (fetch POST). Répond en JSON.
   ==================================================================== */

mb_internal_encoding('UTF-8');   // évite les accents illisibles sur les anciennes versions de PHP
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// --- Réglages (à modifier ici si besoin) ---------------------------------
$destinataire = 'idrishosna98@gmail.com';       // où tu reçois les demandes
$expediteur   = 'contact@t-securite.fr';        // adresse d'envoi (doit être de ton domaine)
$delaiMinimum = 60;                             // secondes minimum entre 2 envois par visiteur

function reponse($ok, $message, $code = 200) {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Lit un champ POST (chaîne vide s'il est absent) — compatible PHP 5.4
function champ($nom) {
    return isset($_POST[$nom]) ? (string) $_POST[$nom] : '';
}

// Supprime les retours à la ligne (empêche l'injection d'en-têtes email)
function ligne($v) {
    return trim(preg_replace('/[\r\n\t]+/', ' ', $v));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reponse(false, 'Méthode non autorisée.', 405);
}

$messageOk = 'Merci, votre demande a bien été envoyée. Je vous réponds très vite.';

// Champ piège invisible : un humain ne le remplit jamais, un robot si.
if (!empty($_POST['website'])) {
    reponse(true, $messageOk);
}

// Délai minimum de remplissage (3 secondes). Horodatage invalide ou trop rapide = succès silencieux.
$debut = champ('form_started');
$maintenant = time();
$delaiValide = false;
if ($debut !== '' && preg_match('/^[0-9]+$/', $debut)) {
    $debut = (int) $debut;
    $ecoule = $maintenant - $debut;
    if ($ecoule >= 3 && $ecoule <= 86400 && $debut <= ($maintenant + 10)) {
        $delaiValide = true;
    }
}
if (!$delaiValide) {
    reponse(true, $messageOk);
}

$nom     = ligne(champ('name'));
$tel     = ligne(champ('phone'));
$email   = ligne(champ('email'));
$projet  = ligne(champ('project-type'));
$message = trim(champ('message'));

if ($nom === '' || $tel === '' || $projet === '' || $message === '') {
    reponse(false, 'Merci de remplir tous les champs.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reponse(false, 'Adresse email invalide.', 422);
}
if (mb_strlen($nom) > 100 || mb_strlen($tel) > 30 || mb_strlen($projet) > 100 || mb_strlen($message) > 5000) {
    reponse(false, 'Un des champs est trop long.', 422);
}

// Limite simple anti-spam : 1 envoi par minute et par adresse IP
$ip = (isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'inconnu');
$fichier = sys_get_temp_dir() . '/tsecure_' . md5($ip) . '.txt';
if (is_file($fichier) && (time() - (int) @file_get_contents($fichier)) < $delaiMinimum) {
    reponse(false, 'Merci de patienter une minute avant un nouvel envoi.', 429);
}

$sujet = 'Demande de devis - ' . $projet;
$corps = "Nouvelle demande de devis depuis t-securite.fr\n\n"
       . "Nom : $nom\n"
       . "Téléphone : $tel\n"
       . "Email : $email\n"
       . "Type de projet : $projet\n\n"
       . "Message :\n$message\n";

$entetes = [
    'From: =?UTF-8?B?' . base64_encode('T-Sécurité') . '?= <' . $expediteur . '>',
    'Reply-To: ' . $email,   // "Répondre" écrit directement au client
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$envoye = mail(
    $destinataire,
    mb_encode_mimeheader($sujet, 'UTF-8', 'B'),
    $corps,
    implode("\r\n", $entetes),
    '-f' . $expediteur
);

if ($envoye) {
    @file_put_contents($fichier, (string) time());
    reponse(true, $messageOk);
}

reponse(false, "L'envoi a échoué.", 500);
