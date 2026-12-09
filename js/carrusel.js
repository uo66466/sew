"use strict";

class Carrusel {

    constructor() {
        this.busqueda = "Vuelta Ciclista España";
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }


    getFotografias() {
        const flickrAPI =
            "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        $.getJSON(
            flickrAPI,
            {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            }
        )
        .done(
            this.procesarJSONFotografias.bind(this)
        );
    }


    procesarJSONFotografias(data) {
        $.each(
            data.items,
            (i, item) => {

                /*
                 * Flickr devuelve en media.m la imagen
                 * y se modifica el sufijo para obtener
                 * una imagen de 640 píxeles.
                 */
                const fotografia =
                    item.media.m.replace(
                        "_m.jpg",
                        "_z.jpg"
                    );

                this.fotografias.push({
                    src: fotografia,
                    alt: item.title
                });

                /*
                 * maximo vale 4:
                 * índices 0, 1, 2, 3 y 4 = 5 fotos.
                 */
                if (i === this.maximo) {
                    return false;
                }
            }
        );

        this.mostrarFotografias();
    }


    mostrarFotografias() {
        const articulo =
            $("<article></article>");

        const titulo =
            $("<h2></h2>")
                .text(
                    "Instantáneas de LaVuelta"
                );

        const imagen =
            $("<img>")
                .attr(
                    "src",
                    this.fotografias[
                        this.actual
                    ].src
                )
                .attr(
                    "alt",
                    this.fotografias[
                        this.actual
                    ].alt
                );

        articulo.append(titulo);
        articulo.append(imagen);

        $("main").append(articulo);

        setInterval(
            this.cambiarFotografia.bind(this),
            3000
        );
    }


    cambiarFotografia() {
        if (this.actual < this.maximo) {
            this.actual++;
        } else {
            this.actual = 0;
        }

        $("article h2 + img")
            .attr(
                "src",
                this.fotografias[
                    this.actual
                ].src
            )
            .attr(
                "alt",
                this.fotografias[
                    this.actual
                ].alt
            );
    }
}


const carrusel = new Carrusel();

carrusel.getFotografias();