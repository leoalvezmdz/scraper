# Google Maps Scraper 🗺️🤖

Un scraper automatizado construido con **Node.js** y **Playwright** que permite extraer información de negocios directamente desde Google Maps basándose en búsquedas personalizadas.

## ✨ Características

- **Extracción de Datos:** Obtiene el Nombre, Dirección, Teléfono y Sitio Web/Red Social de los negocios listados en Google Maps.
- **Búsqueda Masiva:** Lee automáticamente múltiples términos de búsqueda desde un archivo de texto (`queries.txt`) y los procesa uno por uno.
- **Exportación a CSV:** Guarda todos los resultados limpios y tabulados en un archivo `resultados_finales.csv` listo para usar en Excel o Google Sheets.
- **Comportamiento Humano Simulado:** Incluye pausas y delays aleatorios entre acciones (clicks, scrolls, y búsquedas) para minimizar el riesgo de bloqueos por parte de Google.
- **Filtrado Inteligente:** Excluye automáticamente agencias de alquiler u otros resultados irrelevantes según configuraciones predefinidas.

## 📋 Requisitos Previos

Asegúrate de tener instalado en tu computadora:
- [Node.js](https://nodejs.org/es/) (Versión 16 o superior recomendada).

## 🚀 Instalación

1. Clona este repositorio o descarga los archivos.
2. Abre tu terminal y navega hasta la carpeta del scraper:
   ```bash
   cd nodejs-scraper
   ```
3. Instala las dependencias necesarias (`playwright` y `csv-writer`):
   ```bash
   npm install
   ```

## 🛠️ Cómo utilizarlo

1. **Configurar las búsquedas:**
   Abre el archivo `queries.txt` ubicado dentro de la carpeta `nodejs-scraper` y escribe las búsquedas que deseas realizar, **una por línea**. 
   Ejemplo:
   ```text
   peluquerias en mendoza
   concesionarias en cordoba
   restaurantes en buenos aires
   ```

2. **Ejecutar el Scraper:**
   Abre la terminal en la carpeta `nodejs-scraper` y ejecuta:
   ```bash
   node scraper.js
   ```

3. **Ver el proceso:**
   Se abrirá una ventana del navegador de forma automática (modo "no headless") para que puedas ver cómo el bot realiza las búsquedas, hace scroll para cargar los resultados y entra a cada negocio. **Por favor, no interactúes con el navegador mientras el script esté corriendo.**

4. **Resultados:**
   Una vez que el proceso finalice (o incluso mientras se ejecuta, ya que guarda por cada búsqueda completada), encontrarás un archivo llamado `resultados_finales.csv` en la carpeta `nodejs-scraper`.

## ⚠️ Advertencias y Buenas Prácticas

- **Paciencia:** El script está diseñado para tomar pausas aleatorias de varios segundos entre acciones. Esto hace que sea más lento que un scraper tradicional, pero es **vital** para evitar que Google Maps bloquee tu dirección IP.
- **No abuses:** Si vas a extraer miles de datos, te recomendamos dividir el archivo `queries.txt` y hacerlo en tandas en distintos momentos del día.
- **Uso Responsable:** Esta herramienta está diseñada con fines educativos. Asegúrate de cumplir con los términos y condiciones de uso de Google.

---
*Desarrollado con ❤️ para automatizar la recolección de datos.*
