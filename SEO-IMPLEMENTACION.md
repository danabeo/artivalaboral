# Primera implementación SEO - 30/11/2026

Mercado: Cataluña. Públicos: artistas y músicos; empresas culturales y productoras.

## Cambios

- Portadas ES/CA con cobertura y dos recorridos de consulta.
- Cuatro servicios nuevos en ES/CA: artistas, productoras, contratación y nóminas. Las rutas catalanas están traducidas; sus alternancias solo apuntan a versiones publicadas.
- Navegación, pie y enlaces desde especialidad, servicios y guías hacia las páginas comerciales.
- Formulario con perfil, servicio e idioma; contexto de origen limitado a las ocho páginas comerciales. No se copian URLs de referencia ni parámetros arbitrarios.
- El éxito del formulario requiere confirmación expresa de FormSubmit. Se emite `artiva:contact-success` con códigos de perfil y servicio, sin datos de contacto. No se ha instalado un recolector de analítica, ni se almacenan conversiones automáticamente.
- Política de privacidad alineada con los campos nuevos.
- Guía del período de prueba actualizada en ES/CA/EN según el artículo 2 del RD 723/2026 consolidado y su modificación vigente desde el 19/11/2026. Fuente: <https://www.boe.es/buscar/act.php?id=BOE-A-2026-19200#a2>.
- JSON-LD de entidad y sitio, artículos y servicios. Las páginas de servicio incluyen migas visibles. No se añaden personas, acreditaciones, reseñas, precios ni resultados comerciales ficticios.
- Sitemap: 47 URLs canónicas, frente a las 39 anteriores. Se mantienen las rutas de las páginas ya existentes.

## Validación reproducible

```sh
node scripts/generate-site.mjs
node --check scripts/generate-site.mjs
node --check scripts/seo-pages.mjs
node --check scripts/service-content.mjs
node --check dist/site.js
node scripts/check-site.mjs
node --test scripts/contact-form.test.mjs
```

`npm run check` ejecuta las comprobaciones. La compilación y las pruebas deben dejar `dist` reproducible. El comprobador verifica enlaces internos, fragmentos, canonical, alternancias recíprocas, JSON-LD, sitemap y exclusión de las páginas de agradecimiento.

Las pruebas de entrega usan respuestas simuladas y no envían correos de prueba al negocio. El evento de éxito no sustituye la medición de consultas y clientes.

## Pendiente de información o acceso

- Aclarar si Maclaboral desaparece o mantiene una oferta distinta y comprobar su administración antes de migrar. No se modifica ese dominio desde este repositorio.
- Obtener nombres, acreditaciones y permisos para publicar equipo, testimonios y casos reales.
- Comprobar el perfil local y la elegibilidad presencial antes de editar Google Business Profile.
- Seleccionar una solución de medición y su configuración de privacidad antes de activar recolección externa.
- Medir rendimiento real y revisar el crecimiento por consulta y página en Search Console.

El despliegue vigente usa Cloudflare Workers Builds conectado a `main`. Un rollback debe hacerse mediante un nuevo commit que revierta el cambio, sin reescribir el historial.
