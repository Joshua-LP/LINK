import fs from "fs"

console.log("\n" + "=".repeat(70))
console.log("🔐 PREPARACIÓN PARA DESPLIEGUE EN RENDER")
console.log("=".repeat(70))

// 1. Leer credentials.json
if (!fs.existsSync("credentials.json")) {
    console.error("\n❌ No se encontró el archivo credentials.json")
    console.log("   Asegúrate de que esté en la carpeta del proyecto")
    process.exit(1)
}

const credentials = JSON.parse(fs.readFileSync("credentials.json", "utf8"))
const credentialsString = JSON.stringify(credentials)

console.log("\n✅ Archivo credentials.json encontrado")
console.log("\n📋 COPIA ESTA LÍNEA PARA LA VARIABLE GOOGLE_CREDENTIALS:")
console.log("─".repeat(70))
console.log(credentialsString)
console.log("─".repeat(70))

// 2. Mostrar IDs de Google Sheets del .env
console.log("\n📊 VARIABLES DE ENTORNO PARA RENDER:")
console.log("─".repeat(70))

if (fs.existsSync(".env")) {
    const envContent = fs.readFileSync(".env", "utf8")
    const lines = envContent.split("\n")
    
    lines.forEach(line => {
        line = line.trim()
        if (line && !line.startsWith("#") && line.includes("=")) {
            const [key, value] = line.split("=")
            if (key && value) {
                console.log(`${key.trim()} = ${value.trim()}`)
            }
        }
    })
} else {
    console.log("⚠️ No se encontró el archivo .env")
    console.log("   Agrega manualmente las variables en Render")
}

console.log("─".repeat(70))

console.log("\n💡 PRÓXIMOS PASOS:")
console.log("   1. Crea un repositorio en GitHub (privado)")
console.log("   2. Sube el código con git:")
console.log("      git init")
console.log("      git add .")
console.log('      git commit -m "Initial commit"')
console.log("      git remote add origin https://github.com/TU_USUARIO/bot-leads.git")
console.log("      git push -u origin main")
console.log("   3. Ve a https://render.com y crea un Web Service")
console.log("   4. Conecta tu repositorio de GitHub")
console.log("   5. Agrega todas las variables de entorno mostradas arriba")
console.log("   6. Deploy! 🚀")

console.log("\n" + "=".repeat(70))
console.log("📖 Lee DEPLOY.md para instrucciones detalladas")
console.log("=".repeat(70) + "\n")
