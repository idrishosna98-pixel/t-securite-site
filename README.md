# Site T-Sécurité

Code source du site [t-securite.fr](https://t-securite.fr).

Ce dépôt est privé. Il contient uniquement les fichiers du site destinés au dossier d'hébergement public. Aucun mot de passe ni identifiant de déploiement n'y est enregistré.

## Mise en ligne automatique

Chaque push sur `main` envoie le site en SFTP (port 22) vers le dossier `www` du compte d'hébergement OVH, à partir de son dossier personnel. Le même envoi peut être lancé à la main depuis l'onglet Actions : « Deploy to OVH », puis « Run workflow ».

Trois secrets sont nécessaires, dans **Settings > Secrets and variables > Actions** :

- `OVH_FTP_HOST` — serveur FTP (`ftp.cluster129.hosting.ovh.net`)
- `OVH_FTP_USER` — identifiant FTP
- `OVH_FTP_PASSWORD` — mot de passe FTP

Le mot de passe n'est pas dans ce dépôt. Il est passé à lftp par la variable `LFTP_PASSWORD` et n'est jamais affiché dans les journaux.

Rien n'est jamais supprimé sur le serveur. Un fichier retiré du dépôt reste dans `www` tant qu'il n'est pas effacé à la main.
