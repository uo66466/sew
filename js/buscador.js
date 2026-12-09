"use strict";

class Buscador {
    constructor() {
        this.imagen = document.querySelector(
            "search label img"
        );

        this.campoBusqueda = document.querySelector(
            'search input[type="search"]'
        );

        if (
            this.imagen !== null &&
            this.campoBusqueda !== null
        ) {
            this.imagen.addEventListener(
                "click",
                this.buscar.bind(this)
            );

            this.campoBusqueda.addEventListener(
                "keypress",
                function (evento) {
                    if (evento.key === "Enter") {
                        evento.preventDefault();
                        this.buscar();
                    }
                }.bind(this)
            );
        }
    }

    buscar() {
        this.limpiar_busqueda();

        const resultados = [];
        const textoBusqueda =
            this.campoBusqueda.value.trim();

        if (textoBusqueda === "") {
            return;
        }

        const regexp = new RegExp(
            textoBusqueda,
            "gi"
        );

        const conjuntoNodos =
            document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

        let node = conjuntoNodos.nextNode();

        while (node !== null) {
            regexp.lastIndex = 0;

            if (
                node.parentElement !== null &&
                node.parentElement.tagName !== "SCRIPT" &&
                node.parentElement.tagName !== "STYLE" &&
                node.parentElement.tagName !== "MARK" &&
                regexp.test(node.textContent)
            ) {
                resultados.push(node);
            }

            node = conjuntoNodos.nextNode();
        }

        resultados.forEach(function (node) {
            const partes = node.textContent.split(
                new RegExp(
                    "(" + textoBusqueda + ")",
                    "gi"
                )
            );

            const nuevosNodos = partes.map(
                function (parte, indice) {
                    if (indice % 2 === 0) {
                        return document.createTextNode(
                            parte
                        );
                    }

                    const mark =
                        document.createElement("mark");

                    mark.textContent = parte;

                    return mark;
                }
            );

            node.replaceWith(...nuevosNodos);
        });
    }

    limpiar_busqueda() {
        const elementosMarcados =
            document.querySelectorAll("mark");

        elementosMarcados.forEach(
            function (elemento) {
                const nodoTexto =
                    document.createTextNode(
                        elemento.textContent
                    );

                elemento.replaceWith(nodoTexto);
            }
        );

        document.body.normalize();
    }
}

const buscador = new Buscador();