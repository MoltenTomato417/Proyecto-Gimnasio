/* =========================
        BUSCADOR GLOBAL + SERVICIOS
========================= */

document.addEventListener("DOMContentLoaded", function() {

    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const searchResultsContainer = document.getElementById("searchResultsContainer");
    const mainContent = document.getElementById("mainContent");
    const resultadoServicios = document.getElementById("resultadoBusqueda");
    const servicios = document.querySelectorAll(".servicio");

    // Índice global de páginas
    const indicePaginas = [
        { url: "index.html", keywords: "inicio soluciones arquitectura microservicios apis sinergia inventory hardware innovación" },
        { url: "nosotros.html", keywords: "nosotros inteligencia computacional mision vision equipo expertos software escalable" },
        { url: "desarrollo-web.html", keywords: "desarrollo web arquitectura movil spa bootstrap microservicios ecosistemas frontend base de datos" },
        { url: "automatizacion.html", keywords: "automatizacion industrial iot fpgas gowin plc hardware tensorflow arduino edge ai matrices serial" },
        { url: "consultoria.html", keywords: "consultoria it infraestructura segura nube ciberseguridad auditorias crisp-dm inyecciones sql docker nginx vps correo postfix dovecot" },
        { url: "inventario.html", keywords: "sinergia inventory inventarios stock activos panel administracion proveedores reportes estadisticos" },
        { url: "blog.html", keywords: "blog dev tech articulos machine learning tensorflow arduino ciberseguridad crisp-dm docker nginx vps" },
        { url: "contacto.html", keywords: "contacto mensaje correo email sede villavicencio meta colombia formulario enrutamiento" }
    ];

    // Detectar búsqueda pendiente desde otra página
    const urlParams = new URLSearchParams(window.location.search);
    const busquedaPendiente = urlParams.get('buscar');

    if (busquedaPendiente) {
        searchInput.value = busquedaPendiente;
        ejecutarBusqueda(busquedaPendiente);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Evento del formulario
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault(); 
        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (searchTerm === "") {
            mostrarMensaje("Por favor, ingresa un término para buscar.", "warning");
            return;
        }
        ejecutarBusqueda(searchTerm);
    });

    // Lógica principal
    function ejecutarBusqueda(termino) {
        limpiarResaltados();
        searchResultsContainer.innerHTML = "";
        resultadoServicios.innerHTML = "";

        // Primero: buscador de servicios locales
        buscarServicios(termino);

        // Segundo: búsqueda en contenido actual
        const coincidencias = resaltarTexto(mainContent, termino);

        if (coincidencias > 0) {
            mostrarMensaje(`¡Búsqueda exitosa! Se encontraron resultados en esta página.`, "success");
            const primeraCoincidencia = document.querySelector(".highlight");
            if (primeraCoincidencia) {
                primeraCoincidencia.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            // Buscar en índice global
            const paginaDestino = buscarEnOtrasPaginas(termino);
            if (paginaDestino) {
                mostrarMensaje(`Redirigiendo a otra sección para encontrar tu búsqueda...`, "info");
                setTimeout(() => {
                    window.location.href = paginaDestino + "?buscar=" + encodeURIComponent(termino);
                }, 800);
            } else {
                mostrarMensaje(`No se encontraron resultados para "<strong>${termino}</strong>" en todo el sitio web.`, "danger");
            }
        }
        
        searchInput.value = "";
    }

    /* =========================
        BUSCADOR DE SERVICIOS
    ========================= */
    function buscarServicios(texto) {
        if (texto === "") {
            servicios.forEach(servicio => servicio.style.display = "block");
            return;
        }

        let encontrados = [];
        servicios.forEach(servicio => servicio.style.display = "none");

        // Entrenamiento
        if (texto.includes("entre") || texto.includes("pesas") || texto.includes("gym")) {
            document.getElementById("entrenamiento").style.display = "block";
            encontrados.push(`<a href="#entrenamiento" class="list-group-item list-group-item-action">🏋️ Entrenamiento Personalizado</a>`);
        }

        // Nutrición
        if (texto.includes("nutri") || texto.includes("dieta")) {
            document.getElementById("nutricion").style.display = "block";
            encontrados.push(`<a href="#nutricion" class="list-group-item list-group-item-action">🥗 Planes Nutricionales</a>`);
        }

        // Bienestar
        if (texto.includes("bien") || texto.includes("yoga")) {
            document.getElementById("bienestar").style.display = "block";
            encontrados.push(`<a href="#bienestar" class="list-group-item list-group-item-action">🧘 Bienestar Integral</a>`);
        }

        if (encontrados.length > 0) {
            resultadoServicios.innerHTML = `
                <div class="card shadow p-3">
                    <h5 class="mb-3">🔎 Resultados encontrados</h5>
                    <div class="list-group">${encontrados.join("")}</div>
                </div>
            `;
        } else {
            resultadoServicios.innerHTML = `
                <div class="alert alert-danger shadow">❌ No se encontraron resultados en servicios.</div>
            `;
        }
    }

    /* =========================
        FUNCIONES AUXILIARES
    ========================= */
    function buscarEnOtrasPaginas(termino) {
        let paginaActual = window.location.pathname.split("/").pop();
        if (paginaActual === "" || paginaActual === "/") paginaActual = "index.html";
        
        for (let i = 0; i < indicePaginas.length; i++) {
            if (indicePaginas[i].url !== paginaActual) {
                if (indicePaginas[i].keywords.includes(termino)) {
                    return indicePaginas[i].url; 
                }
            }
        }
        return null;
    }

    function mostrarMensaje(mensaje, tipoAlerta) {
        const alertaHTML = `
            <div class="alert alert-${tipoAlerta} alert-dismissible fade show shadow-sm" role="alert">
                ${mensaje}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
        searchResultsContainer.innerHTML = alertaHTML;
        setTimeout(() => {
            const currentAlert = searchResultsContainer.querySelector('.alert');
            if (currentAlert) {
                const bsAlert = new bootstrap.Alert(currentAlert);
                bsAlert.close();
            }
        }, 4000);
    }

    function resaltarTexto(elemento, textoBusqueda) {
        if (!elemento) return 0;
        let coincidencias = 0;
        const regex = new RegExp(`(${escapeRegExp(textoBusqueda)})`, 'gi');
        const treeWalker = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT, null, false);
        const nodosAProcesar = [];

        while (treeWalker.nextNode()) {
            nodosAProcesar.push(treeWalker.currentNode);
        }

        nodosAProcesar.forEach(nodo => {
            if (nodo.nodeValue.trim() !== "" && regex.test(nodo.nodeValue)) {
                const fragmento = document.createDocumentFragment();
                let ultimoIndice = 0;
                
                nodo.nodeValue.replace(regex, (match, p1, offset) => {
                    fragmento.appendChild(document.createTextNode(nodo.nodeValue.substring(ultimoIndice, offset)));
                    const span = document.createElement('span');
                    span.className = 'highlight';
                    span.textContent = match;
                    fragmento.appendChild(span);
                    ultimoIndice = offset + match.length;
                    coincidencias++;
                });
                
                fragmento.appendChild(document.createTextNode(nodo.nodeValue.substring(ultimoIndice)));
                nodo.parentNode.replaceChild(fragmento, nodo);
            }
        });

        return coincidencias;
    }

    function limpiarResaltados() {
        const resaltados = document.querySelectorAll('.highlight');
        resaltados.forEach(span => {
            const padre = span.parentNode;
            padre.replaceChild(document.createTextNode(span.textContent), span);
            padre.normalize();
        });
    }

    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); 
    }
});
