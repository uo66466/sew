"use strict";


class Etapa {

    constructor() {
        this.xml = null;

        const selector =
            document.querySelector("#archivoXML");

        if (selector !== null) {
            selector.addEventListener(
                "change",
                this.cargarArchivo.bind(this)
            );
        }
    }


    cargarArchivo(evento) {
        const archivo =
            evento.target.files[0];

        if (archivo === undefined) {
            return;
        }

        const lector =
            new FileReader();

        lector.onload =
            (eventoLectura) => {
                this.xml =
                    eventoLectura.target.result;

                this.procesarXML();
            };

        lector.readAsText(archivo);
    }


    procesarXML() {
        const parser =
            new DOMParser();

        this.xml =
            parser.parseFromString(
                this.xml,
                "text/xml"
            );

        const errorXML =
            this.xml.querySelector(
                "parsererror"
            );

        if (errorXML !== null) {
            console.error(
                "El archivo XML seleccionado no es válido."
            );

            return;
        }

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML =
            new CargadorKML();

        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }


    actualizarTitulo() {
        const etapa =
            this.xml.querySelector("etapa");

        const numero =
            etapa.getAttribute("numero");

        const salida =
            etapa.querySelector(
                "salida lugar"
            ).textContent;

        const meta =
            etapa.querySelector(
                "meta lugar"
            ).textContent;

        const fecha =
            etapa.querySelector(
                "fecha"
            ).textContent;

        const titulo =
            document.querySelector(
                "main > h2"
            );

        titulo.textContent =
            "Etapa " +
            numero +
            ": " +
            salida +
            " a " +
            meta +
            " (" +
            fecha +
            ")";
    }


    generarInformacionGeneral() {
        const etapa =
            this.xml.querySelector("etapa");

        const longitud =
            etapa.querySelector(
                "longitud"
            ).textContent;

        const desnivel =
            etapa.querySelector(
                "desnivel"
            ).textContent;

        const tiempoGanador =
            etapa.querySelector(
                "tiempoGanador"
            ).textContent;

        const latitudSalida =
            etapa.querySelector(
                "salida coordenadas latitud"
            ).textContent;

        const longitudSalida =
            etapa.querySelector(
                "salida coordenadas longitud"
            ).textContent;

        const latitudMeta =
            etapa.querySelector(
                "meta coordenadas latitud"
            ).textContent;

        const longitudMeta =
            etapa.querySelector(
                "meta coordenadas longitud"
            ).textContent;


        const seccion =
            document.createElement("section");

        const titulo =
            document.createElement("h3");

        titulo.textContent = "Datos";

        seccion.appendChild(titulo);


        const lista =
            document.createElement("ul");


        const itemLongitud =
            document.createElement("li");

        itemLongitud.textContent =
            "Longitud: " +
            longitud;

        lista.appendChild(itemLongitud);


        const itemDesnivel =
            document.createElement("li");

        itemDesnivel.textContent =
            "Desnivel: " +
            desnivel;

        lista.appendChild(itemDesnivel);


        const itemTiempo =
            document.createElement("li");

        itemTiempo.textContent =
            "Tiempo ganador: " +
            tiempoGanador;

        lista.appendChild(itemTiempo);


        const itemSalida =
            document.createElement("li");

        itemSalida.textContent =
            "Coordenadas de salida: " +
            latitudSalida +
            ", " +
            longitudSalida;

        lista.appendChild(itemSalida);


        const itemMeta =
            document.createElement("li");

        itemMeta.textContent =
            "Coordenadas de meta: " +
            latitudMeta +
            ", " +
            longitudMeta;

        lista.appendChild(itemMeta);


        seccion.appendChild(lista);


        const tituloReferencias =
            document.createElement("h4");

        tituloReferencias.textContent =
            "Referencias";

        seccion.appendChild(
            tituloReferencias
        );


        const listaReferencias =
            document.createElement("ul");

        const referencias =
            etapa.querySelectorAll(
                "bibliografia referencia"
            );

        referencias.forEach(
            function (referencia) {
                const item =
                    document.createElement("li");

                const enlace =
                    document.createElement("a");

                enlace.href =
                    referencia.textContent.trim();

                enlace.textContent =
                    referencia.textContent.trim();

                enlace.target = "_blank";

                enlace.rel =
                    "noopener noreferrer";

                item.appendChild(enlace);

                listaReferencias.appendChild(
                    item
                );
            }
        );


        seccion.appendChild(
            listaReferencias
        );


        const tituloPrincipal =
            document.querySelector(
                "main > h2"
            );

        tituloPrincipal.insertAdjacentElement(
            "afterend",
            seccion
        );
    }


    generarClasificaciones() {
        const etapa =
            this.xml.querySelector("etapa");

        const seccion =
            document.createElement("section");

        const titulo =
            document.createElement("h3");

        titulo.textContent =
            "Clasificaciones";

        seccion.appendChild(titulo);


        this.generarClasificacionCorredores(
            etapa.querySelector(
                "clasificacionEtapa"
            ),
            "Clasificación de la etapa",
            seccion
        );


        this.generarClasificacionCorredores(
            etapa.querySelector(
                "clasificacionGeneral"
            ),
            "Clasificación general",
            seccion
        );


        const tituloEquipos =
            document.createElement("h4");

        tituloEquipos.textContent =
            "Clasificación general por equipos";

        seccion.appendChild(
            tituloEquipos
        );


        const listaEquipos =
            document.createElement("ol");

        const equipos =
            etapa.querySelectorAll(
                "clasificacionEquipos " +
                "equipoClasificado"
            );

        equipos.forEach(
            function (equipo) {
                const item =
                    document.createElement("li");

                const puesto =
                    equipo.getAttribute(
                        "puesto"
                    );

                const nombre =
                    equipo.querySelector(
                        "nombre"
                    ).textContent;

                const tiempo =
                    equipo.querySelector(
                        "tiempo"
                    ).textContent;

                const diferencia =
                    equipo.querySelector(
                        "diferencia"
                    ).textContent;

                item.textContent =
                    puesto +
                    ". " +
                    nombre +
                    " - Tiempo: " +
                    tiempo +
                    " - Diferencia: " +
                    diferencia;

                listaEquipos.appendChild(
                    item
                );
            }
        );


        seccion.appendChild(
            listaEquipos
        );

        document.querySelector("main")
            .appendChild(seccion);
    }


    generarClasificacionCorredores(
        clasificacion,
        textoTitulo,
        seccion
    ) {
        if (clasificacion === null) {
            return;
        }

        const titulo =
            document.createElement("h4");

        titulo.textContent =
            textoTitulo;

        seccion.appendChild(titulo);


        const lista =
            document.createElement("ol");

        const corredores =
            clasificacion.querySelectorAll(
                "corredor"
            );

        corredores.forEach(
            function (corredor) {
                const item =
                    document.createElement("li");

                const puesto =
                    corredor.getAttribute(
                        "puesto"
                    );

                const nombre =
                    corredor.querySelector(
                        "nombre"
                    ).textContent;

                const equipo =
                    corredor.querySelector(
                        "equipo"
                    ).textContent;

                const tiempo =
                    corredor.querySelector(
                        "tiempo"
                    ).textContent;

                const diferencia =
                    corredor.querySelector(
                        "diferencia"
                    ).textContent;

                item.textContent =
                    puesto +
                    ". " +
                    nombre +
                    " - " +
                    equipo +
                    " - Tiempo: " +
                    tiempo +
                    " - Diferencia: " +
                    diferencia;

                lista.appendChild(item);
            }
        );


        seccion.appendChild(lista);
    }


    generarMultimedia() {
        const etapa =
            this.xml.querySelector("etapa");

        const seccion =
            document.createElement("section");

        const titulo =
            document.createElement("h3");

        titulo.textContent =
            "Multimedia";

        seccion.appendChild(titulo);


        const fotografias =
            etapa.querySelectorAll(
                "fotografias foto"
            );

        fotografias.forEach(
            function (fotografia) {
                const imagen =
                    document.createElement("img");

                imagen.src =
                    this.obtenerRutaRecurso(
                        fotografia.textContent
                    );

                imagen.alt =
                    "Fotografía de la etapa";

                seccion.appendChild(imagen);
            },
            this
        );


        const videos =
            etapa.querySelectorAll(
                "videos video"
            );

        videos.forEach(
            function (videoXML) {
                const video =
                    document.createElement("video");

                video.src =
                    this.obtenerRutaRecurso(
                        videoXML.textContent
                    );

                video.controls = true;

                seccion.appendChild(video);
            },
            this
        );


        const podcasts =
            etapa.querySelectorAll(
                "podcasts podcast"
            );

        podcasts.forEach(
            function (podcastXML) {
                const audio =
                    document.createElement("audio");

                audio.src =
                    this.obtenerRutaRecurso(
                        podcastXML.textContent
                    );

                audio.controls = true;

                seccion.appendChild(audio);
            },
            this
        );


        document.querySelector("main")
            .appendChild(seccion);
    }


    obtenerRutaRecurso(rutaXML) {
        const ruta =
            rutaXML.trim();

        if (
            ruta.startsWith(
                "multimedia/"
            )
        ) {
            return "../" + ruta;
        }

        return ruta;
    }


    generarAltimetria() {
        const seccion =
            document.createElement("section");

        const titulo =
            document.createElement("h3");

        titulo.textContent =
            "Altimetría";

        seccion.appendChild(titulo);


        const imagen =
            document.createElement("img");

        imagen.src =
            "../xml/altimetria.svg";

        imagen.alt =
            "Gráfico de altimetría de la etapa";

        seccion.appendChild(imagen);


        document.querySelector("main")
            .appendChild(seccion);
    }


    limpiarSelector() {
        const selector =
            document.querySelector(
                "#archivoXML"
            );

        const etiqueta =
            document.querySelector(
                'label[for="archivoXML"]'
            );

        if (etiqueta !== null) {
            etiqueta.remove();
        }

        if (selector !== null) {
            selector.remove();
        }
    }
}



/* ======================================== */
/*               CARGADOR KML               */
/* ======================================== */

class CargadorKML {

    constructor() {
        this.ruta_kml =
            "../xml/etapa.kml";

        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }


    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then(
                function (respuesta) {
                    if (!respuesta.ok) {
                        throw new Error(
                            "Error al cargar el KML: " +
                            respuesta.status
                        );
                    }

                    return respuesta.text();
                }
            )
            .then(
                (contenido) => {
                    this.xml = contenido;

                    this.procesarArchivoKML();
                    this.insertarCapaKML();
                }
            )
            .catch(
                function (error) {
                    console.error(
                        "No se pudo cargar " +
                        "el archivo etapa.kml:",
                        error
                    );
                }
            );
    }


    procesarArchivoKML() {
        const parser =
            new DOMParser();

        const documentoKML =
            parser.parseFromString(
                this.xml,
                "application/xml"
            );

        const errorXML =
            documentoKML.querySelector(
                "parsererror"
            );

        if (errorXML !== null) {
            throw new Error(
                "El archivo etapa.kml " +
                "no es válido."
            );
        }


        this.puntos_kml = [];
        this.salida = null;


        /*
         * El guion indica que todos los
         * puntos incluidos en el KML deben
         * almacenarse en puntos_kml.
         */

        const puntos =
            documentoKML.querySelectorAll(
                "Point coordinates"
            );


        puntos.forEach(
            function (punto) {
                const valores =
                    punto.textContent
                        .trim()
                        .split(",");

                /*
                 * En KML el orden es:
                 * longitud, latitud, altitud.
                 */

                const longitud =
                    Number.parseFloat(
                        valores[0]
                    );

                const latitud =
                    Number.parseFloat(
                        valores[1]
                    );


                if (
                    Number.isFinite(longitud) &&
                    Number.isFinite(latitud)
                ) {
                    /*
                     * Leaflet utiliza:
                     * latitud, longitud.
                     */

                    this.puntos_kml.push([
                        latitud,
                        longitud
                    ]);
                }
            },
            this
        );


        /*
         * El primer punto del recorrido
         * corresponde al punto de salida.
         */

        if (this.puntos_kml.length > 0) {
            this.salida =
                this.puntos_kml[0];
        }
    }


    insertarCapaKML() {
        if (
            this.puntos_kml.length === 0 ||
            this.salida === null
        ) {
            console.error(
                "El archivo KML no contiene " +
                "puntos válidos."
            );

            return;
        }


        const main =
            document.querySelector("main");


        const titulo =
            document.createElement("h3");

        titulo.textContent =
            "Mapa dinámico";


        const contenedorMapa =
            document.createElement("div");

        contenedorMapa.id =
            "mapa";


        main.appendChild(titulo);
        main.appendChild(
            contenedorMapa
        );


        const mapa =
            L.map("mapa");


        L.tileLayer(
            "https://tile.openstreetmap.org/" +
            "{z}/{x}/{y}.png",
            {
                maxZoom: 19,

                attribution:
                    "&copy; OpenStreetMap " +
                    "contributors"
            }
        ).addTo(mapa);


        /*
         * El recorrido se representa pasando
         * por todos los puntos almacenados
         * en puntos_kml.
         */

        const recorrido =
            L.polyline(
                this.puntos_kml,
                {
                    color: "red",
                    weight: 5
                }
            );


        recorrido.addTo(mapa);


        /*
         * Marcador correspondiente al
         * punto de salida.
         */

        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup(
                "Salida de la etapa"
            );


        /*
         * Ajustar automáticamente la vista
         * para mostrar todo el recorrido.
         */

        mapa.fitBounds(
            recorrido.getBounds()
        );


        /*
         * El mapa se ha creado dentro de un
         * elemento insertado dinámicamente.
         */

        setTimeout(
            function () {
                mapa.invalidateSize();

                mapa.fitBounds(
                    recorrido.getBounds()
                );
            },
            100
        );
    }
}


const etapa = new Etapa();