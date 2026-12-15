# Yélo La Rochelle

Estaciones de bicicletas de la red Yélo (La Rochelle, Francia): bicicletas y anclajes libres, leídos de los datos abiertos de la aglomeración de La Rochelle. Acceso cloud, sin cuenta ni clave de API. Disponible solo en Francia.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Yélo La Rochelle** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración**. El único ajuste es el intervalo de actualización (300 s por defecto, mínimo 60 s). El botón **Probar los datos abiertos de Yélo** comprueba que el flujo responde.

## Uso

Lanza una búsqueda: cada estación de bicicletas Yélo se ofrece como dispositivo con dos contadores, **Bicicletas disponibles** y **Anclajes libres**. Añade las estaciones que uses a tus paneles. Se conserva el historial de ambos contadores.

## Escenas y paneles

- **Disparadores**: _Estación vacía_ (se cogió la última bicicleta) y _Estación llena_ (se ocupó el último anclaje libre), con las variables `station`, `bikes` y `docks`. Elige una estación para filtrar.
- **Acción**: _Leer la disponibilidad de una estación_ devuelve `bikes`, `docks` y `has_bikes` a las siguientes acciones de la escena.
- **Widget**: _Red Yélo_ muestra las bicicletas y anclajes libres de toda la red, las estaciones vacías y llenas, y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-yelo-la-rochelle/issues).
