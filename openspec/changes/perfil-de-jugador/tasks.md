# Tasks

## 1. Base de datos y almacenamiento

- [x] 1.1 Confirmar que `ingreso-con-google` está archivado. Verificar que `openspec list --specs` muestra `cuentas`
- [x] 1.2 Crear `supabase/migrations/0003_perfil.sql` con las columnas, el espacio `fotos` y la vista `ranking` con foto. Verificar en `tests/sql.test.ts` que las tres migraciones se pueden repetir en orden, que el ranking trae la foto y que `anon` sigue sin acceso
- [x] 1.3 Agregar en `server/datos.ts` la lectura y el guardado del perfil, y subir y borrar fotos, en Supabase y en memoria. Verificar con pruebas que al reemplazar se borra la anterior y que una falla la conserva

## 2. Servidor

- [x] 2.1 Implementar la revisión de imágenes por contenido y tamaño. Verificar con pruebas de JPG, PNG, WebP, SVG, texto disfrazado y exceso de tamaño
- [x] 2.2 Implementar la copia de la foto de Google. Verificar con pruebas que rechaza otros dominios, `http` y redirecciones, y que una falla deja el perfil sin foto
- [x] 2.3 Agregar las rutas del perfil con validación de sesión y rechazo dentro de una sala. Verificar con pruebas cada escenario de `perfil-de-jugador`
- [x] 2.4 Rechazar crear y unirse con una cuenta sin confirmar. Verificar con una prueba que un invitado no se ve afectado
- [x] 2.5 Incluir la foto en los miembros de la sala y en el ranking. Verificar con pruebas que invitados y bots llegan sin foto

## 3. Web

- [x] 3.1 Crear el componente `Avatar` con foto, inicial y reemplazo si la imagen falla. Verificar en el navegador los tres casos
- [x] 3.2 Crear la página de perfil con recorte, vista previa, quitar foto y mensajes de error. Verificar en el navegador con una foto grande, una vertical y un archivo que no es imagen
- [x] 3.3 Abrir el perfil en el primer ingreso y desde el inicio. Verificar que con una invitación se llega a la sala después de confirmar
- [x] 3.4 Mostrar `Avatar` en la mesa, la sala de espera, el resumen y el ranking. Verificar en el navegador con 2 y con 8 jugadores, en escritorio y en móvil

## 4. Documentación

- [ ] 4.1 Actualizar el README con la migración y el orden de ejecución. Verificar que los pasos bastan en un proyecto de Supabase nuevo

## 5. Comprobación final

- [ ] 5.1 Con una cuenta real, confirmar el perfil, cambiar la foto y jugar contra un invitado en otro navegador. Verificar que el invitado ve la foto
- [x] 5.2 Ejecutar `npm test` y `npm run build`, y verificar que terminan sin errores
