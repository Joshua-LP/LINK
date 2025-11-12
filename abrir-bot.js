import { exec } from 'child_process';
import http from 'http';

const URL_PANEL = 'http://3.18.220.98:8000';

// Función para verificar si el bot está activo
function verificarBot() {
    http.get(URL_PANEL, (res) => {
        if (res.statusCode === 200) {
            console.log('✅ Bot activo. Abriendo navegador...');
            abrirNavegador();
        }
    }).on('error', (err) => {
        console.log('⏳ Esperando que el bot inicie...');
        setTimeout(verificarBot, 2000);
    });
}

// Función para abrir el navegador
function abrirNavegador() {
    const comando = process.platform === 'win32' 
        ? `start ${URL_PANEL}` 
        : process.platform === 'darwin' 
        ? `open ${URL_PANEL}` 
        : `xdg-open ${URL_PANEL}`;
    
    exec(comando, (err) => {
        if (!err) {
            console.log('🌐 Panel abierto en el navegador');
            process.exit(0);
        }
    });
}

console.log('🔍 Verificando bot en el servidor...');
verificarBot();
