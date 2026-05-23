const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { createObjectCsvWriter } = require('csv-writer');

// Función para generar una demora aleatoria (simulando comportamiento humano)
function randomDelay(minMs, maxMs) {
    const delay = Math.floor(Math.random() * (maxMs - minMs + 1) + minMs);
    return new Promise(resolve => setTimeout(resolve, delay));
}

async function scrapeGoogleMaps(query, browser, csvWriter) {
    console.log(`\n========================================`);
    console.log(`Iniciando búsqueda de: "${query}"`);
    console.log(`========================================`);

    const context = await browser.newContext({ locale: 'es-AR' });
    const page = await context.newPage();

    // Pequeña pausa antes de escribir la url
    await randomDelay(1000, 3000);
    await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(query)}`);

    try {
        await page.waitForSelector('div[role="feed"]', { timeout: 15000 });
    } catch (e) {
        console.log("No se encontró el feed de resultados. Saltando búsqueda...");
        await page.close();
        return [];
    }

    console.log("Haciendo scroll aleatorio para cargar todos los resultados...");
    let previousHeight = 0;
    let retries = 0;
    while (true) {
        const feed = await page.$('div[role="feed"]');
        if (!feed) break;

        const scrollHeight = await feed.evaluate(el => el.scrollHeight);
        await feed.evaluate(el => el.scrollTo(0, el.scrollHeight));

        // Pausa aleatoria durante el scroll para parecer humano
        await randomDelay(1200, 2500);

        if (scrollHeight === previousHeight) {
            retries++;
            if (retries > 3) break;
        } else {
            retries = 0;
        }
        previousHeight = scrollHeight;
    }

    const placeLinks = await page.$$eval('a[href*="/maps/place/"]', links => links.map(a => a.href));
    const uniqueLinks = [...new Set(placeLinks)];

    console.log(`Se encontraron ${uniqueLinks.length} resultados. Extrayendo detalles...`);

    const results = [];

    for (let i = 0; i < uniqueLinks.length; i++) {
        const link = uniqueLinks[i];
        console.log(`[${i + 1}/${uniqueLinks.length}] Analizando...`);

        // Pausa aleatoria antes de entrar a cada local (crítico para evitar baneos)
        await randomDelay(2000, 4500);

        await page.goto(link);

        // Pausa aleatoria simulando que el usuario lee la página
        await randomDelay(1500, 3000);

        let name = '';
        let address = '';
        let phone = '';
        let website = '';

        try { name = await page.$eval('h1', el => el.innerText); } catch (e) { }

        const lowerName = name.toLowerCase();
        if (lowerName.includes('rent') || lowerName.includes('alquiler') || lowerName.includes('renta')) {
            console.log(`[!] Excluyendo agencia de alquiler: ${name}`);
            continue;
        }
        try { address = await page.$eval('button[data-item-id="address"] div.fontBodyMedium', el => el.innerText); } catch (e) { }
        try { phone = await page.$eval('button[data-item-id^="phone:tel:"] div.fontBodyMedium', el => el.innerText); } catch (e) { }
        try { website = await page.$eval('a[data-item-id="authority"] div.fontBodyMedium', el => el.innerText); } catch (e) { }

        const record = {
            query: query,
            name: name,
            address: address,
            phone: phone,
            website: website
        };
        results.push(record);

        // Guardamos este único registro inmediatamente
        if (csvWriter) {
            await csvWriter.writeRecords([record]);
        }
    }

    await page.close();
    return results;
}

(async () => {
    // Leemos el archivo queries.txt
    const queriesPath = path.join(__dirname, 'queries.txt');
    let queries = [];
    if (fs.existsSync(queriesPath)) {
        const content = fs.readFileSync(queriesPath, 'utf-8');
        queries = content.split('\n').map(q => q.trim()).filter(q => q.length > 0);
    } else {
        console.log("No se encontró queries.txt en la carpeta anterior.");
        return;
    }

    console.log(`Se cargaron ${queries.length} búsquedas desde queries.txt`);

    const csvWriter = createObjectCsvWriter({
        path: 'resultados_finales.csv',
        header: [
            { id: 'query', title: 'Busqueda' },
            { id: 'name', title: 'Nombre' },
            { id: 'address', title: 'Direccion' },
            { id: 'phone', title: 'Telefono' },
            { id: 'website', title: 'Web_RedSocial' }
        ],
        append: false // Recrea el archivo al inicio
    });

    const browser = await chromium.launch({ headless: false });

    for (const query of queries) {
        const results = await scrapeGoogleMaps(query, browser, csvWriter);
        if (results.length > 0) {
            console.log(`Guardados ${results.length} registros para la búsqueda "${query}".`);
        }

        // Pausa MUY larga entre provincias distintas
        console.log("Tomando un respiro antes de la próxima búsqueda...");
        await randomDelay(5000, 10000);
    }

    await browser.close();
    console.log('¡Proceso masivo completado!');
})();
