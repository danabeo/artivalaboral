import { servicePages } from "./service-content.mjs";
export { servicePages };

const domain = "https://artivalaboral.com";
const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export const serviceFor = (file) => servicePages.find((page) => page.file === file || page.caFile === file);
export const languagesFor = (file) => serviceFor(file) ? ["es", "ca"] : ["es", "ca", "en"];
export const localizedFile = (lang, file) => lang === "ca" && serviceFor(file) ? serviceFor(file).caFile : file;

const resourceNames = {
  es: {"recurso-contrato-artistas.html":"Qué revisar en un contrato artístico", "recurso-periodo-prueba-2026.html":"Período de prueba: información y límites", "recurso-altas-bajas-calendario.html":"Altas, bajas y cambios de calendario", "recurso-nuevo-reglamento-artistas.html":"Preparar el nuevo reglamento de artistas"},
  ca: {"recurso-contrato-artistas.html":"Què revisar en un contracte artístic", "recurso-periodo-prueba-2026.html":"Període de prova: informació i límits", "recurso-altas-bajas-calendario.html":"Altes, baixes i canvis de calendari", "recurso-nuevo-reglamento-artistas.html":"Preparar el nou reglament d’artistes"},
};

export function audienceSection(lang, href) {
  if (lang === "en") return "";
  const ca = lang === "ca";
  return `<section class="seo-audiences" aria-labelledby="audience-title">
    <div class="seo-section-heading"><p class="section-kicker">${ca ? "A Catalunya, en català i castellà" : "En Cataluña, en catalán y castellano"}</p><h2 id="audience-title">${ca ? "Un punt de partida per al teu cas." : "Un punto de partida para tu caso."}</h2></div>
    <div class="seo-audience-grid">
      <article><h3>${ca ? "Soc artista o músic" : "Soy artista o músico"}</h3><p>${ca ? "Contractes, nòmines i condicions de treball: explica’ns la teva activitat i els dubtes que necessites resoldre." : "Contratos, nóminas y condiciones de trabajo: cuéntanos tu actividad y las dudas que necesitas resolver."}</p><a class="button" href="${href(lang, servicePages[0].file)}">${ca ? "Assessorament per a artistes" : "Asesoramiento para artistas"}</a></article>
      <article><h3>${ca ? "Gestiono una empresa o producció" : "Gestiono una empresa o producción"}</h3><p>${ca ? "Coordinem contractació, nòmines i Seguretat Social amb producció i administració." : "Coordinamos contratación, nóminas y Seguridad Social con producción y administración."}</p><a class="button" href="${href(lang, servicePages[1].file)}">${ca ? "Gestió per a productores" : "Gestión para productoras"}</a></article>
    </div>
  </section>`;
}

export function serviceDirectory(lang, href, currentFile = "") {
  if (lang === "en") return "";
  const ca = lang === "ca";
  return `<section class="seo-directory" aria-labelledby="service-directory-title"><div class="seo-section-heading"><p class="section-kicker">${ca ? "Serveis especialitzats" : "Servicios especializados"}</p><h2 id="service-directory-title">${ca ? "Troba la gestió que necessites." : "Encuentra la gestión que necesitas."}</h2></div><div class="seo-service-links">${servicePages.filter(page => page.file !== currentFile).map(page => `<a href="${href(lang,page.file)}"><strong>${escape(page[lang].label)}</strong><span>${escape(page[lang].lead)}</span></a>`).join("")}</div></section>`;
}

export function serviceBody(lang, page, href) {
  const t = page[lang];
  const ca = lang === "ca";
  const contact = `${href(lang,"contacto.html")}?perfil=${page.audience}&servicio=${page.service}&origen=${encodeURIComponent(href(lang,page.file))}`;
  return `<section class="seo-service-hero">
    <nav class="seo-breadcrumb" aria-label="${ca ? "Fil d’Ariadna" : "Ruta de navegación"}"><a href="${href(lang,"index.html")}">${ca ? "Inici" : "Inicio"}</a><span aria-hidden="true">/</span><span>${escape(t.label)}</span></nav>
    <p class="eyebrow">${escape(t.kicker)}</p><h1>${escape(t.h1)}</h1><p class="seo-service-lead">${escape(t.lead)}</p><a class="button" href="${contact}">${escape(t.cta)}</a>
  </section>
  <section class="seo-service-intro"><h2>${escape(t.introTitle)}</h2><p>${escape(t.intro)}</p></section>
  <section class="seo-service-cards" aria-label="${ca ? "Àrees de treball" : "Áreas de trabajo"}">${t.cards.map(([title,text]) => `<article><h2>${escape(title)}</h2><p>${escape(text)}</p></article>`).join("")}</section>
  <section class="seo-service-detail"><div><p class="section-kicker">${ca ? "Preparem la consulta" : "Preparamos la consulta"}</p><h2>${escape(t.checklistTitle)}</h2><ul>${t.checklist.map(text=>`<li>${escape(text)}</li>`).join("")}</ul></div><div><h2>${escape(t.scopeTitle)}</h2><p>${escape(t.scope)}</p><a href="${href(lang, page.audience === "artist" ? "regimen-artistas.html" : servicePages[0].file)}">${page.audience === "artist" ? (ca ? "Conèixer l’especialitat en règim d’artistes" : "Conocer la especialidad en régimen de artistas") : (ca ? "Consulta individual per a artistes i músics" : "Consulta individual para artistas y músicos")}</a></div></section>
  <section class="seo-faq"><h2>${ca ? "Preguntes que ens pots plantejar" : "Preguntas que puedes plantearnos"}</h2>${t.faqs.map(([question,answer])=>`<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join("")}</section>
  <section class="seo-reading"><h2>${ca ? "Guies per preparar-te" : "Guías para prepararte"}</h2><ul>${page.resources.map(file=>`<li><a href="${href(lang,file)}">${escape(resourceNames[lang][file])}</a></li>`).join("")}</ul></section>
  ${serviceDirectory(lang,href,page.file)}
  <section class="seo-service-cta"><h2>${ca ? "Parlem del teu cas." : "Hablemos de tu caso."}</h2><p>${escape(t.closing)}</p><a class="button" href="${contact}">${escape(t.cta)}</a></section>`;
}

export function structuredData(lang, file, title, description, canonical) {
  const org = `${domain}/#organization`;
  const web = `${domain}/#website`;
  const graph = [
    {"@type":"Organization","@id":org,"name":"Artiva Laboral","url":`${domain}/`,"email":"info@artivalaboral.com","telephone":"+34624137845","knowsLanguage":["es","ca"],"areaServed":{"@type":"AdministrativeArea","name":"Cataluña"}},
    {"@type":"WebSite","@id":web,"url":`${domain}/`,"name":"Artiva Laboral","publisher":{"@id":org},"inLanguage":["es","ca","en"]},
    {"@type":"WebPage","@id":`${canonical}#webpage`,"url":canonical,"name":title,"description":description,"inLanguage":lang,"isPartOf":{"@id":web},"about":{"@id":org}},
  ];
  const service = serviceFor(file);
  if (service) {
    graph.push({"@type":"Service","@id":`${canonical}#service`,"name":service[lang].label,"description":description,"provider":{"@id":org},"areaServed":{"@type":"AdministrativeArea","name":"Cataluña"},"url":canonical});
    graph[2].mainEntity={"@id":`${canonical}#service`};
    graph.push({"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":lang==="ca"?"Inici":"Inicio","item":`${domain}${lang==="ca"?"/ca/":"/"}`},{"@type":"ListItem","position":2,"name":service[lang].label,"item":canonical}]});
  }
  if (file.startsWith("recurso-")) {
    const published = /periodo-prueba|altas-bajas/.test(file) ? "2026-10-09" : "2026-09-09";
    graph.push({"@type":"Article","@id":`${canonical}#article`,"headline":title.replace(/ — Artiva Laboral$/, ""),"description":description,"mainEntityOfPage":{"@id":`${canonical}#webpage`},"author":{"@id":org},"publisher":{"@id":org},"datePublished":published,"dateModified":file.includes("periodo-prueba")?"2026-11-30":published,"inLanguage":lang});
  }
  return JSON.stringify({"@context":"https://schema.org","@graph":graph}).replaceAll("<","\\u003c");
}
