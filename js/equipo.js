"use strict";

class Ciclista {

    constructor(
        dorsal,
        nacionalidad,
        nacionalidadCodigo,
        nombre,
        apellidos,
        fechaNacimiento
    ) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fechaNacimiento +
            ", " +
            this.nacionalidad;
    }
}


class Equipo {

    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.alineacion = [];
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return this.nombre +
            " (" +
            this.codigoUCI +
            ")";
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Director: " +
            this.director +
            "</li>" +
            "<li>Categoría: " +
            this.categoria +
            "</li>" +
            "</ul>";
    }

    getPaginaWeb() {
        const seccion = document.querySelector(
            "main > section:first-of-type"
        );

        const parrafo = document.createElement("p");

        const enlace = document.createElement("a");

        enlace.href = this.paginaWeb;
        enlace.textContent =
            "Ficha del equipo en La Vuelta";

        parrafo.appendChild(enlace);
        seccion.appendChild(parrafo);
    }

    async leerEquipo() {
        try {
            const respuesta = await fetch(
                "../JS/lavuelta.json"
            );

            if (!respuesta.ok) {
                throw new Error(
                    "No se pudo leer el fichero JSON: " +
                    respuesta.status
                );
            }

            const datos = await respuesta.json();

            const informacionEquipo =
                datos.equipos.find(
                    equipoLeido =>
                        equipoLeido.codigo_uci ===
                        this.codigoUCI
                );

            if (informacionEquipo === undefined) {
                throw new Error(
                    "No se encontró el equipo con código UCI " +
                    this.codigoUCI
                );
            }

            this.alinearCiclistas(informacionEquipo);
            this.mostrarAlineacion();

        } catch (error) {
            console.error(error);

            const mensaje =
                document.createElement("p");

            mensaje.textContent =
                "No se ha podido cargar la alineación " +
                "del equipo.";

            const seccionAlineacion =
                document.querySelector(
                    "main > section:last-of-type"
                );

            if (seccionAlineacion !== null) {
                seccionAlineacion.appendChild(mensaje);
            }
        }
    }

    alinearCiclistas(informacionEquipo) {
        this.alineacion = [];

        informacionEquipo.corredores.forEach(
            corredor => {
                const ciclista = new Ciclista(
                    corredor.dorsal,
                    corredor.nacionalidad,
                    corredor.nacionalidad_codigo,
                    corredor.nombre,
                    corredor.apellidos,
                    corredor.fecha_nacimiento
                );

                this.alineacion.push(ciclista);
            }
        );

        this.alineacion.sort(
            (primerCiclista, segundoCiclista) =>
                primerCiclista.getDorsal() -
                segundoCiclista.getDorsal()
        );
    }

    mostrarAlineacion() {
        const secciones =
            document.querySelectorAll(
                "main > section"
            );

        const seccionAlineacion =
            secciones[secciones.length - 1];

        if (seccionAlineacion === undefined) {
            return;
        }

        this.alineacion.forEach(
            ciclista => {
                const articulo =
                    document.createElement("article");

                const encabezado =
                    document.createElement("h4");

                encabezado.textContent =
                    ciclista.getNombreCompleto();

                const imagen =
                    document.createElement("img");

                imagen.src =
                    "../multimedia/ciclista.png";

                imagen.alt =
                    "Icono genérico de ciclista";

                imagen.width = 128;
                imagen.height = 128;

                const dorsal =
                    document.createElement("p");

                dorsal.textContent =
                    "Dorsal: " +
                    ciclista.getDorsal();

                const informacion =
                    document.createElement("p");

                informacion.textContent =
                    ciclista.getInformacionAdicional();

                articulo.appendChild(encabezado);
                articulo.appendChild(imagen);
                articulo.appendChild(dorsal);
                articulo.appendChild(informacion);

                seccionAlineacion.appendChild(
                    articulo
                );
            }
        );
    }
}


/* Crear el objeto que representa al equipo */

const equipo = new Equipo(
    "PINARELLO-Q36.5 PRO CYCLING TEAM",
    "Q36",
    "Suiza"
);


/* Completar los atributos del equipo */

equipo.rellenarAtributos(
    "Alex Sans Vega",
    "UCI ProTeam",
    "https://www.lavuelta.es/es/equipo/PQT/" +
    "pinarello-q36-5-pro-cycling-team"
);


/* Crear la sección de información del equipo */

const seccion = document.createElement("section");


/* Añadir los datos básicos */

const encabezado = document.createElement("h3");

encabezado.textContent = equipo.datosBasicos();

seccion.appendChild(encabezado);


/* Añadir el país */

const pais = document.createElement("p");

pais.textContent =
    "País: " +
    equipo.getPais();

seccion.appendChild(pais);


/* Añadir el director y la categoría */

seccion.insertAdjacentHTML(
    "beforeend",
    equipo.getInformacionSecundaria()
);


/* Localizar la sección de la alineación */

const mosaico =
    document.querySelector("main > section");


/* Insertar la información antes de la alineación */

mosaico.insertAdjacentElement(
    "beforebegin",
    seccion
);


/* Escribir el enlace a la página del equipo */

equipo.getPaginaWeb();


/* Leer y mostrar la alineación desde el JSON */

equipo.leerEquipo();