# Ciudadanía Activa

Sitio web del movimiento ciudadano **Ciudadanía Activa** (Maicao, La Guajira): presentación, economía popular, propuesta, misión, visión, manifiesto, formulario de inscripción y código QR para compartir e imprimir.

- Sitio: https://edernavarrodev.github.io/ciudadania-activa/
- Inscripción directa: https://edernavarrodev.github.io/ciudadania-activa/#inscripcion
- Panel de inscritos (privado, con clave): https://edernavarrodev.github.io/ciudadania-activa/panel.html

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `index.html` | Página principal con el formulario y el QR |
| `panel.html` | Panel de consulta de inscritos para personas autorizadas |
| `config.js` | **Único lugar a editar**: URL del registro (`ENDPOINT`) y dirección pública (`SHARE_URL`) |
| `Code.gs` | Código para Google Apps Script que guarda las inscripciones en una hoja de Google |
| `logos/` | Alternativas del logo en alta resolución (color, azul, dorado, horizontal y emblemas) |
| `img/` | Imágenes usadas por el sitio |

## Activar el registro de inscripciones
1. Crea una hoja de Google y abre *Extensiones > Apps Script*.
2. Pega el contenido de `Code.gs` e implementa como *Aplicación web* (Ejecutar como: Yo · Acceso: Cualquier usuario).
3. Copia la URL `/exec` y pégala en `ENDPOINT` dentro de `config.js`.

## Dar acceso al panel a una persona
En Apps Script: *Configuración del proyecto > Propiedades de la secuencia de comandos > Agregar*:
- Propiedad: `CLAVE_NombreDeLaPersona`
- Valor: una clave larga y difícil de adivinar

Pásale el enlace del panel y su clave. Para quitarle el acceso, borra su propiedad.
