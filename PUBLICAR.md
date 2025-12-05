# Guía para Publicar Vetesoft DICOM en GitHub

## 1. Preparación Inicial

### 1.1 Crear Token de GitHub
1. Ve a GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Dale un nombre descriptivo (ej: "Vetesoft DICOM Releases")
4. Selecciona los permisos:
   - `repo` (todos los permisos de repositorio)
   - `write:packages`
5. Guarda el token en un lugar seguro

### 1.2 Crear Repositorio en GitHub
1. Ve a https://github.com/new
2. Nombre: `vetesoft-dicom`
3. Descripción: "Aplicación de captura y gestión de imágenes DICOM para clínicas veterinarias"
4. Puede ser público o privado
5. NO inicialices con README (ya tenemos archivos)

## 2. Configurar el Proyecto

### 2.1 Actualizar package.json
Edita `package.json` y reemplaza:
- `TU_USUARIO` por tu nombre de usuario de GitHub
- Los datos del autor (`author.name` y `author.email`)

```json
{
  "repository": {
    "url": "https://github.com/TU_USUARIO/vetesoft-dicom.git"
  },
  "build": {
    "publish": {
      "owner": "TU_USUARIO",
      "repo": "vetesoft-dicom"
    }
  }
}
```

### 2.2 Agregar Icono (Opcional)
1. Crea un icono de 256x256 píxeles mínimo en formato `.ico`
2. Guárdalo como `build/icon.ico`
3. Si no tienes icono, puedes comentar las líneas de `icon` en package.json

## 3. Subir a GitHub

### 3.1 Inicializar Git (si no está inicializado)
```bash
git init
git add .
git commit -m "Initial commit - Vetesoft DICOM v1.0.0"
```

### 3.2 Conectar con GitHub
```bash
git remote add origin https://github.com/TU_USUARIO/vetesoft-dicom.git
git branch -M main
git push -u origin main
```

## 4. Publicar Releases

### 4.1 Configurar Variable de Entorno
En PowerShell:
```powershell
$env:GH_TOKEN = "tu_token_de_github"
```

O en CMD:
```cmd
set GH_TOKEN=tu_token_de_github
```

### 4.2 Instalar Dependencias
```bash
npm install
```

### 4.3 Compilar y Publicar
```bash
npm run build:publish
```

Esto creará el instalador y lo subirá automáticamente como un Release en GitHub.

## 5. Crear Nuevas Versiones

### 5.1 Actualizar Versión
Edita `package.json` y cambia la versión:
```json
{
  "version": "1.1.0"
}
```

### 5.2 Commit y Push
```bash
git add .
git commit -m "Release v1.1.0 - Descripción de cambios"
git tag v1.1.0
git push
git push --tags
```

### 5.3 Publicar
```bash
$env:GH_TOKEN = "tu_token"
npm run build:publish
```

## 6. Cómo Funciona la Actualización

1. **Al abrir la app**: Verifica automáticamente si hay actualizaciones
2. **Botón manual**: El usuario puede hacer clic en "Buscar actualizaciones"
3. **Descarga**: Si hay actualización, muestra un modal para descargar
4. **Instalación**: Una vez descargada, el botón cambia a "Instalar"
5. **Reinicio**: La app se cierra, instala y vuelve a abrir

## 7. Estructura de Archivos para Build

```
vetesoft-dicom/
├── build/
│   └── icon.ico          # Icono de la app (opcional)
├── public_html/
│   └── index.html
├── config.json
├── main.js
├── package.json
├── preload.cjs
└── PUBLICAR.md
```

## 8. Verificar Release

1. Ve a tu repositorio en GitHub
2. Click en "Releases" en la barra lateral
3. Deberías ver el release con el archivo `.exe`
4. Los usuarios pueden descargar el instalador desde ahí

## Notas Importantes

- **Firma de código**: Para evitar advertencias de Windows, necesitarías un certificado de firma de código (costo adicional)
- **Repositorio privado**: Si es privado, asegúrate de que el token tenga permisos suficientes
- **Versiones semánticas**: Usa formato `MAJOR.MINOR.PATCH` (ej: 1.0.0, 1.1.0, 2.0.0)

