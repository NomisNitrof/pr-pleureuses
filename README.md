# pr-pleureuses

Un mod Claude Code qui ouvre, en marge droite, un panneau listant vos pull requests GitHub ouvertes (tous dépôts confondus, via `gh search prs --author @me`). Chaque PR a un visage qui sourit à sa création et se met graduellement à pleurer avec le temps, jusqu'à l'hystérie complète après un mois :

**31 expressions de J0 à J30.** Le visage change à chaque tranche de 24 h depuis la création, au prochain rendu. Après 30 jours, il reste hystérique.

Desktop, VS Code et mobile affichent un portrait vectoriel de 36 px. Le terminal affiche un émoji par jour, selon la police installée.

![Progression des expressions de J0 à J30](docs/visages.svg)

La liste se relit toutes les 10 minutes (bouton ↻ pour forcer). La commande `/pr-pleureuses` rouvre le panneau.

Prérequis : la CLI [`gh`](https://cli.github.com/) installée et connectée (`gh auth login`).

## Installation

À l'invite d'une session Claude Code dans un terminal :

```
/plugin install pr-pleureuses --marketplace NomisNitrof/pr-pleureuses
```

Répondre `y` pour ajouter le marketplace, puis choisir une portée.

Depuis un shell :

```
claude plugin install pr-pleureuses --marketplace NomisNitrof/pr-pleureuses
```

Dans l'app de bureau, où `/plugin` ne s'exécute pas : cliquer sur + à côté de la zone de saisie, puis Plugins, Add marketplace avec `NomisNitrof/pr-pleureuses`, puis Add plugin.
