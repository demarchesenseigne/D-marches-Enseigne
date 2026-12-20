import {sqliteTable, text, integer} from "drizzle-orm/sqlite-core";
export const requests=sqliteTable('demandes',{
  id:text('id').primaryKey(), created:integer('created').notNull(),
  name:text('nom').notNull(), email:text('email').notNull(), address:text('adresse').notNull(),
  mode:text('formule').notNull(), services:text('prestations').notNull(),
  extra:text('autre'), message:text('message'), files:text('fichiers').notNull()
});
