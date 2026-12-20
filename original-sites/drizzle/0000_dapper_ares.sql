CREATE TABLE `demandes` (
	`id` text PRIMARY KEY NOT NULL,
	`created` integer NOT NULL,
	`nom` text NOT NULL,
	`email` text NOT NULL,
	`adresse` text NOT NULL,
	`formule` text NOT NULL,
	`prestations` text NOT NULL,
	`autre` text,
	`message` text,
	`fichiers` text NOT NULL
);
