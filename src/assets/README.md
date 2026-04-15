# Carpeta de assets del MFE dashboard-widget

## Estructura

- **`images/`**: Imágenes (logos, iconos, ilustraciones)
- **`fonts/`**: Fuentes personalizadas (si aplica)
- **`data/`**: JSON estáticos o fixtures (si aplica)

## Uso en componentes

```typescript
// Ruta desde la raíz del MFE servido
const logoUrl = '/assets/images/logo.png';

// En template
<img src="/assets/images/logo.png" alt="Logo">
```

## Nota importante para single-spa

En el contexto de un MFE con `publicPath: 'auto'`, las rutas absolutas `/assets/...` 
resolverán correctamente en el servidor de desarrollo local (`localhost:4201/assets/...`)
y en producción si el MFE se sirve desde su propio dominio.

Si el MFE se sirve desde un path (ej. `cdn.example.com/mfe/dashboard/`), 
considera usar rutas relativas o configurar `deployUrl` en `angular.json`.
