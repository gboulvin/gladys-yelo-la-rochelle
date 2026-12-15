# Yélo La Rochelle

Fahrradstationen des Yélo-Netzes (La Rochelle, Frankreich): freie Fahrräder und freie Stellplätze, gelesen aus den Open Data der Agglomeration La Rochelle. Cloud-Zugriff, kein Konto und kein API-Schlüssel. Nur in Frankreich verfügbar.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Yélo La Rochelle** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffne den Tab **Konfiguration**. Die einzige Einstellung ist das Aktualisierungsintervall (standardmäßig 300 s, mindestens 60 s). Die Schaltfläche **Yélo-Open-Data testen** prüft, ob der Feed antwortet.

## Verwendung

Starte eine Suche: Jede Yélo-Leihradstation wird als Gerät mit zwei Zählern angeboten, **Verfügbare Fahrräder** und **Freie Stellplätze**. Füge die genutzten Stationen deinen Dashboards hinzu. Der Verlauf beider Zähler wird gespeichert.

## Szenen und Dashboards

- **Auslöser**: _Station leer_ (das letzte Fahrrad wurde genommen) und _Station voll_ (der letzte freie Stellplatz wurde belegt), mit den Variablen `station`, `bikes` und `docks`. Wähle eine Station als Filter.
- **Aktion**: _Verfügbarkeit einer Station lesen_ liefert `bikes`, `docks` und `has_bikes` an die nächsten Aktionen der Szene.
- **Widget**: _Yélo-Netz_ zeigt Fahrräder und freie Plätze des gesamten Netzes, leere und volle Stationen sowie eine Aktualisieren-Schaltfläche.

## Hilfe

Fragen oder Probleme? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-yelo-la-rochelle/issues).
