"use strict";

class Ciudad {

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;

        this.apikey = "c102c2c4d2addee575ebf13ba7dbf4d0";
        this.unidades = "&units=metric";
        this.idioma = "&lang=es";
        this.modo = "&mode=xml";

        this.url =
            "https://api.openweathermap.org/data/2.5/weather?q=";
    }


    rellenarAtributos(poblacion, latitud, longitud) {
        this.poblacion = poblacion;
        this.latitud = latitud;
        this.longitud = longitud;
    }


    getCiudad() {
        return this.nombre;
    }


    getPais() {
        return this.pais;
    }


    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " +
            this.gentilicio +
            "</li>" +
            "<li>Población: " +
            this.poblacion +
            "</li>" +
            "</ul>";
    }


    escribeCoordenadas() {
        const seccion =
            document.querySelector(
                "main > section:first-of-type"
            );

        const parrafo =
            document.createElement("p");

        parrafo.textContent =
            "Coordenadas: " +
            this.latitud +
            ", " +
            this.longitud;

        seccion.appendChild(parrafo);
    }


    getMeteorologia() {
        const urlCompleta =
            this.url +
            this.nombre +
            "&appid=" +
            this.apikey +
            this.unidades +
            this.idioma +
            this.modo;

        $.ajax({
            dataType: "xml",
            url: urlCompleta,
            method: "GET",

            success:
                this.procesarXML.bind(this),

            error: function () {
                console.error(
                    "Error al obtener los datos meteorológicos"
                );
            }
        });
    }


    procesarXML(datos) {
        const xml = $(datos);

        const temperatura =
            xml.find("temperature")
                .attr("value");

        const sensacion =
            xml.find("feels_like")
                .attr("value");

        const humedad =
            xml.find("humidity")
                .attr("value");

        const unidadHumedad =
            xml.find("humidity")
                .attr("unit");

        const presion =
            xml.find("pressure")
                .attr("value");

        const unidadPresion =
            xml.find("pressure")
                .attr("unit");

        const velocidadViento =
            xml.find("wind speed")
                .attr("value");

        const direccionViento =
            xml.find("wind direction")
                .attr("name");

        const salidaSol =
            xml.find("city sun")
                .attr("rise");

        const puestaSol =
            xml.find("city sun")
                .attr("set");

        const icono =
            xml.find("weather")
                .attr("icon");

        this.mostrarMeteorologia(
            temperatura,
            sensacion,
            humedad,
            unidadHumedad,
            presion,
            unidadPresion,
            velocidadViento,
            direccionViento,
            salidaSol,
            puestaSol,
            icono
        );
    }


    mostrarMeteorologia(
        temperatura,
        sensacion,
        humedad,
        unidadHumedad,
        presion,
        unidadPresion,
        velocidadViento,
        direccionViento,
        salidaSol,
        puestaSol,
        icono
    ) {

        const fecha = new Date();

        const fechaTexto =
            String(fecha.getDate()).padStart(2, "0") +
            "/" +
            String(fecha.getMonth() + 1).padStart(2, "0") +
            "/" +
            fecha.getFullYear();


        const horaSalida =
            new Date(salidaSol)
                .toLocaleTimeString(
                    "es-ES",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


        const horaPuesta =
            new Date(puestaSol)
                .toLocaleTimeString(
                    "es-ES",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


        const seccion =
            document.createElement("section");


        const titulo =
            document.createElement("h3");

        titulo.textContent =
            "El tiempo meteorológico hoy (" +
            fechaTexto +
            ")";

        seccion.appendChild(titulo);


        const imagen =
            document.createElement("img");

        imagen.src =
            "https://openweathermap.org/img/wn/" +
            icono +
            "@2x.png";

        imagen.alt =
            "Icono de las condiciones meteorológicas actuales";

        seccion.appendChild(imagen);


        const lista =
            document.createElement("ul");


        const itemTemperatura =
            document.createElement("li");

        itemTemperatura.textContent =
            "Temperatura actual: " +
            temperatura +
            " °C";


        const itemSensacion =
            document.createElement("li");

        itemSensacion.textContent =
            "Sensación térmica: " +
            sensacion +
            " °C";


        const itemHumedad =
            document.createElement("li");

        itemHumedad.textContent =
            "Humedad: " +
            humedad +
            " " +
            unidadHumedad;


        const itemPresion =
            document.createElement("li");

        itemPresion.textContent =
            "Presión atmosférica: " +
            presion +
            " " +
            unidadPresion;


        const itemViento =
            document.createElement("li");

        itemViento.textContent =
            "Viento: " +
            velocidadViento +
            " m/s, dirección " +
            direccionViento;


        const itemSalidaSol =
            document.createElement("li");

        itemSalidaSol.textContent =
            "Salida del sol: " +
            horaSalida;


        const itemPuestaSol =
            document.createElement("li");

        itemPuestaSol.textContent =
            "Puesta del sol: " +
            horaPuesta;


        lista.appendChild(
            itemTemperatura
        );

        lista.appendChild(
            itemSensacion
        );

        lista.appendChild(
            itemHumedad
        );

        lista.appendChild(
            itemPresion
        );

        lista.appendChild(
            itemViento
        );

        lista.appendChild(
            itemSalidaSol
        );

        lista.appendChild(
            itemPuestaSol
        );


        seccion.appendChild(lista);

        document.querySelector("main")
            .appendChild(seccion);
    }
}


/* ======================================== */
/*               MÓNACO                     */
/* ======================================== */

const monaco =
    new Ciudad(
        "Mónaco",
        "Mónaco",
        "monegasco"
    );


monaco.rellenarAtributos(
    38857,
    43.732417,
    7.422750
);


/* ======================================== */
/*      INFORMACIÓN GENERAL DE MÓNACO       */
/* ======================================== */

const seccion =
    document.createElement("section");


const encabezado =
    document.createElement("h3");


encabezado.textContent =
    monaco.getCiudad() +
    " - " +
    monaco.getPais();


seccion.appendChild(
    encabezado
);


/*
 * Información secundaria:
 * gentilicio y población.
 */

seccion.insertAdjacentHTML(
    "beforeend",
    monaco.getInformacionSecundaria()
);


/*
 * Insertar la sección después del h2
 * Meteorología.
 */

const tituloMeteorologia =
    document.querySelector(
        "main > h2"
    );


tituloMeteorologia.insertAdjacentElement(
    "afterend",
    seccion
);


/*
 * Añadir las coordenadas mediante
 * el método de la clase Ciudad.
 */

monaco.escribeCoordenadas();


/*
 * Obtener la información meteorológica.
 */

monaco.getMeteorologia();