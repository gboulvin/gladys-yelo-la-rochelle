# Yélo La Rochelle

Stations de vélos du réseau Yélo (La Rochelle, France) : vélos et places libres, lus dans les données ouvertes de l'agglomération de La Rochelle. Accès cloud, sans compte ni clé d'API. Disponible en France uniquement.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Yélo La Rochelle** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**. Le seul réglage est l'intervalle de rafraîchissement (300 s par défaut, 60 s minimum). Le bouton **Tester les données ouvertes Yélo** vérifie que le flux répond.

## Utilisation

Lancez une découverte : chaque station de vélos en libre-service Yélo est proposée comme appareil avec deux compteurs, **Vélos disponibles** et **Places libres**. Ajoutez les stations que vous utilisez à vos tableaux de bord. L'historique des deux compteurs est conservé.

## Scènes et tableaux de bord

- **Déclencheurs** : _Station vide_ (le dernier vélo a été pris) et _Station pleine_ (la dernière place libre a été prise), avec les variables `station`, `bikes` et `docks`. Choisissez une station pour filtrer.
- **Action** : _Lire la disponibilité d'une station_ renvoie `bikes`, `docks` et `has_bikes` aux actions suivantes de la scène.
- **Widget** : _Réseau Yélo_ affiche les vélos et places libres de tout le réseau, les stations vides et pleines, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-yelo-la-rochelle/issues).
