"use strict";

class Formulario {

    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";

        const boton = document.querySelector(
            'form button[type="submit"]'
        );

        boton.addEventListener(
            "click",
            this.analizar.bind(this)
        );
    }


    analizar(event) {
        event.preventDefault();

        this.puntuacion = 0;

        const form = event.target.closest("form");


        /* Número de etapa */
        const numeroEtapa = form.querySelector(
            'input[name="numero-etapa"]'
        );

        if (Number(numeroEtapa.value) === 2) {
            this.puntuacion++;
        }


        /* Fecha de la etapa */
        const fechaEtapa = form.querySelector(
            'input[name="fecha-etapa"]'
        );

        if (fechaEtapa.value === "2026-08-23") {
            this.puntuacion++;
        }


        /* Lugar de salida */
        const salida = form.querySelector(
            'select[name="salida"]'
        );

        if (salida.value === "Monaco") {
            this.puntuacion++;
        }


        /* Lugar de llegada */
        const llegada = form.querySelector(
            'select[name="llegada"]'
        );

        if (llegada.value === "Manosque") {
            this.puntuacion++;
        }


        /* Tipo de etapa */
        const tipoEtapa = form.querySelector(
            'input[name="tipo-etapa"]:checked'
        );

        if (
            tipoEtapa !== null &&
            tipoEtapa.value === "media_montana"
        ) {
            this.puntuacion++;
        }


        /* Hitos de la etapa */
        const hitos = form.querySelector(
            'input[name="hitos"]:checked'
        );

        if (
            hitos !== null &&
            hitos.value === "puerto"
        ) {
            this.puntuacion++;
        }


        /* Longitud */
        const longitud = form.querySelector(
            'input[name="longitud"]'
        );

        if (Number(longitud.value) === 214.3) {
            this.puntuacion++;
        }


        /*
         * Estas respuestas no forman parte de la
         * puntuación, pero se utilizan en calificar()
         */

        const dureza = form.querySelector(
            'input[name="dureza"]'
        );

        this.dureza = dureza.value;


        const descripcion = form.querySelector(
            'textarea[name="descripcion"]'
        );

        this.descripcion = descripcion.value;


        const usuario = form.querySelector(
            'input[name="usuario"]'
        );

        this.usuario = usuario.value;


        /* Última instrucción del método */
        this.calificar();
    }


    calificar() {
        /*
         * Evita acumular calificaciones si el usuario
         * pulsa varias veces el botón.
         */
        const resultadoAnterior =
            document.querySelector(
                "form + p[data-resultado]"
            );

          if (resultadoAnterior !== null) {
            resultadoAnterior.remove();
        }


        const resultado =
            document.createElement("p");

        resultado.setAttribute(
            "data-resultado",
            "calificacion"
        );

        resultado.textContent =
            this.usuario +
            " has obtenido " +
            this.puntuacion +
            " puntos, la dureza que has asignado " +
            "a la etapa es " +
            this.dureza +
            " y tu descripción " +
            this.descripcion;


        const form = document.querySelector("form");

        form.insertAdjacentElement(
            "afterend",
            resultado
        );
    }
}


const formulario = new Formulario();