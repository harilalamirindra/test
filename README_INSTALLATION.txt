INSTALLATION - PETITE CAISSE PHP / MYSQL

1. Installez et ouvrez XAMPP.
2. Démarrez Apache et MySQL.
3. Copiez tout le dossier "petite_caisse_backend" dans :
   C:\xampp\htdocs\
4. Ouvrez phpMyAdmin :
   http://localhost/phpmyadmin
5. Cliquez sur Importer, choisissez database.sql, puis Exécuter.
6. Ouvrez le projet dans Chrome :
   http://localhost/petite_caisse_backend/

IMPORTANT :
- N'ouvrez pas index.html en double-cliquant dessus.
- Il faut passer par http://localhost/ pour que PHP et MySQL fonctionnent.
- Le solde initial est défini à 4 200 000 Ar dans script.js.
- Les opérations ajoutées, modifiées et supprimées sont enregistrées dans MySQL.
- Le bouton Export Excel produit un fichier CSV ouvrable avec Excel.
- La rubrique Utilisateurs et un système de connexion ne sont pas encore développés.
