# Tasks

## 1. Base de datos y acceso a datos

- [x] 1.1 Crear `supabase/migrations/0002_cuentas.sql` para permitir jugadores sin `token_hash`. Verificar en `tests/sql.test.ts` que se puede ejecutar dos veces, que conserva los datos, que `usuario_id` no se repite y que `anon` sigue sin acceso
- [x] 1.2 Agregar en `server/datos.ts` la búsqueda por cuenta, la creación con cuenta, la vinculación condicionada y el conteo de partidas, en Supabase y en memoria. Verificar con pruebas de la versión en memoria, incluida la vinculación con una clave que no corresponde

## 2. Identificación en el servidor

- [x] 2.1 Mover `identificar` a un módulo que reciba los datos y el validador, sin cambiar su comportamiento. Verificar que las pruebas actuales pasan
- [x] 2.2 Agregar el validador con `getClaims` y las comprobaciones de rol, `sub` y proveedor Google. Verificar con pruebas de sesión válida, vencida, de otro proveedor y falla temporal
- [x] 2.3 Extender `hola` en `shared/tipos.ts` e implementar el ingreso, la pregunta de herencia y el rechazo de un invitado en sala. Verificar con pruebas cada escenario de "Un jugador por cuenta", "Herencia del invitado" y "Cambio de identidad fuera de las salas"
- [x] 2.4 Impedir el acceso por clave a un invitado heredado, también si su sesión sigue en memoria. Verificar con una prueba que recibe una identidad nueva
- [x] 2.5 Cerrar con 4003 una sesión no válida y con 1011 una falla temporal. Verificar los códigos con pruebas
- [x] 2.6 Agregar `GET /api/config`. Verificar con pruebas que responde sin configuración si falta una variable y que nunca entrega una llave secreta

## 3. Web

- [x] 3.1 Cargar la librería solo cuando hay configuración e implementar entrar, renovar y cerrar sesión. Verificar en el navegador que sin Supabase no se descarga
- [x] 3.2 Integrar la cuenta en `src/conexion.ts`: token vigente en cada conexión, olvido del invitado, y manejo de 4003 y 1011. Verificar en el navegador que al recargar se conserva la cuenta
- [x] 3.3 Mostrar en el inicio el ingreso, el nombre de la cuenta y el cierre de sesión. Verificar en el navegador con y sin sesión, en escritorio y en móvil
- [x] 3.4 Mostrar la pregunta de herencia con el nombre y las partidas del invitado. Verificar en el navegador ambas respuestas
- [x] 3.5 Conservar el código de invitación durante el ingreso. Verificar entrando desde un enlace con `?sala=`
- [x] 3.6 Cambiar el aviso de conexión reemplazada para que sirva también con otro equipo. Verificar abriendo la misma cuenta en dos navegadores

## 4. Configuración y documentación

- [x] 4.1 Actualizar `.env.example`, `supabase/config.toml` y el README con las variables, la migración y las direcciones de retorno. Verificar que los pasos bastan para activar el ingreso

## 5. Comprobación final

- [x] 5.1 Entrar con una cuenta real de Google, heredar un invitado, cerrar sesión y entrar desde otro navegador. Verificar que el jugador y su historial son los mismos
- [x] 5.2 Ejecutar `npm test` y `npm run build`, y verificar que terminan sin errores
