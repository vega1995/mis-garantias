# SQLite

La migración de SQLite crea y versiona el esquema compartido. Las claves foráneas mantienen las relaciones y eliminan los registros dependientes como parte de la misma operación de borrado.

La composición en `src/app.composition.ts` abre una conexión para los repositorios y la expone cuando termina la migración.
