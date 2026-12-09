"use strict";

class Noticias {

    constructor() {
        this.apiToken = "qadhNOXEWNyWSA95XGuxy9SEMstI5Gzt30GwdZYM";

        this.busqueda =
            "Vuelta Ciclista España 2026 " +
            "PINARELLO-Q36.5 PRO CYCLING TEAM";

        this.url =
            "https://api.thenewsapi.com/v1/news/all";
    }


    buscar() {
        const parametros =
            new URLSearchParams({
                api_token: this.apiToken,
                search: this.busqueda,
                language: "es"
            });

        const urlCompleta =
            this.url +
            "?" +
            parametros.toString();

        fetch(urlCompleta)
            .then(
                function (respuesta) {
                    return respuesta.json();
                }
            )
            .then(
                this.procesarInformacion.bind(this)
            );
    }


    procesarInformacion(datos) {
        const seccion =
            document.createElement("section");

        const tituloSeccion =
            document.createElement("h2");

        tituloSeccion.textContent =
            "Noticias";

        seccion.appendChild(tituloSeccion);


        datos.data.forEach(
            function (noticia) {

                const articulo =
                    document.createElement("article");


                /* Titular */

                const titulo =
                    document.createElement("h3");

                titulo.textContent =
                    noticia.title;

                articulo.appendChild(titulo);


                /* Entradilla */

                const entradilla =
                    document.createElement("p");

                entradilla.textContent =
                    noticia.description;

                articulo.appendChild(entradilla);


                /* Enlace a la fuente */

                const enlace =
                    document.createElement("a");

                enlace.href =
                    noticia.url;

                enlace.textContent =
                    "Fuente de la noticia";

                articulo.appendChild(enlace);


                seccion.appendChild(articulo);
            }
        );


        document.querySelector("main")
            .appendChild(seccion);
    }
}


const noticias = new Noticias();

noticias.buscar();