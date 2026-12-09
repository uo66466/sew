# -*- coding: utf-8 -*-
"""
Genera altimetria.svg a partir de etapaEsquema.xml.

Cumple los requisitos de la practica:
- Lenguaje Python.
- Uso de expresiones XPath.
- Programa totalmente orientado a objetos.
- Generacion de un documento SVG.
"""

import sys
import xml.etree.ElementTree as ET
from pathlib import Path


class GeneradorAltimetria:
    """Lee los puntos de la etapa mediante XPath y genera la altimetria SVG."""

    NAMESPACE_UNIOVI = "http://www.uniovi.es"
    NAMESPACE_SVG = "http://www.w3.org/2000/svg"

    def __init__(self, archivo_xml="etapaEsquema.xml",
                 archivo_svg="altimetria.svg"):
        self.archivo_xml = Path(archivo_xml)
        self.archivo_svg = Path(archivo_svg)
        self.raiz = None
        self.ns = {"uo": self.NAMESPACE_UNIOVI}
        self.usa_namespace = True
        self.puntos = []

        self.ancho = 1200
        self.alto = 650
        self.margen_izquierdo = 95
        self.margen_derecho = 55
        self.margen_superior = 90
        self.margen_inferior = 100

    def cargar_xml(self):
        """Carga el documento XML y detecta automaticamente su namespace."""
        if not self.archivo_xml.exists():
            raise FileNotFoundError(
                f"No se encuentra el archivo: {self.archivo_xml.resolve()}"
            )

        arbol = ET.parse(self.archivo_xml)
        self.raiz = arbol.getroot()

        if self.raiz.tag.startswith("{"):
            uri = self.raiz.tag[1:].split("}", 1)[0]
            self.ns = {"uo": uri}
            self.usa_namespace = True
        else:
            self.ns = {}
            self.usa_namespace = False

    def adaptar_xpath(self, expresion):
        """Adapta una expresion XPath al namespace real del XML."""
        if self.usa_namespace:
            return expresion
        return expresion.replace("uo:", "")

    def buscar(self, contexto, expresion):
        """Ejecuta una expresion XPath que devuelve un elemento."""
        return contexto.find(self.adaptar_xpath(expresion), self.ns)

    def buscar_todos(self, contexto, expresion):
        """Ejecuta una expresion XPath que devuelve varios elementos."""
        return contexto.findall(self.adaptar_xpath(expresion), self.ns)

    def texto_xpath(self, contexto, expresion):
        """Obtiene el texto de un elemento obligatorio mediante XPath."""
        elemento = self.buscar(contexto, expresion)
        if elemento is None or elemento.text is None:
            raise ValueError(f"No se encontro el dato obligatorio: {expresion}")
        return elemento.text.strip()

    def numero_xpath(self, contexto, expresion):
        """Obtiene un numero decimal mediante XPath."""
        return float(self.texto_xpath(contexto, expresion))

    def agregar_punto(self, distancia, altitud, nombre, tipo):
        """Agrega un punto de altimetria a la coleccion."""
        self.puntos.append({
            "distancia": float(distancia),
            "altitud": float(altitud),
            "nombre": nombre,
            "tipo": tipo,
        })

    def obtener_puntos(self):
        """Extrae salida, hitos, puntos anonimos y meta usando XPath."""
        nombre_etapa = self.texto_xpath(self.raiz, "uo:nombre")
        longitud_etapa = self.numero_xpath(self.raiz, "uo:longitud")

        salida = self.buscar(self.raiz, "uo:salida")
        meta = self.buscar(self.raiz, "uo:meta")
        if salida is None or meta is None:
            raise ValueError("El XML debe contener salida y meta")

        self.agregar_punto(
            0,
            self.numero_xpath(salida, "uo:coordenadas/uo:altitud"),
            self.texto_xpath(salida, "uo:lugar"),
            "salida",
        )

        for puerto in self.buscar_todos(self.raiz, "uo:hitos/uo:puerto"):
            self.agregar_punto(
                self.numero_xpath(puerto, "uo:distancia"),
                self.numero_xpath(puerto, "uo:coordenadas/uo:altitud"),
                self.texto_xpath(puerto, "uo:nombre"),
                "puerto",
            )

        for sprint in self.buscar_todos(self.raiz, "uo:hitos/uo:sprint"):
            self.agregar_punto(
                self.numero_xpath(sprint, "uo:distancia"),
                self.numero_xpath(sprint, "uo:coordenadas/uo:altitud"),
                self.texto_xpath(sprint, "uo:nombre"),
                "sprint",
            )

        puntos_anonimos = self.buscar_todos(
            self.raiz, "uo:puntosAnonimos/uo:puntoAnonimo"
        )
        for indice, punto in enumerate(puntos_anonimos, start=1):
            self.agregar_punto(
                self.numero_xpath(punto, "uo:distancia"),
                self.numero_xpath(punto, "uo:altitud"),
                f"Punto anonimo {indice}",
                "anonimo",
            )

        self.agregar_punto(
            longitud_etapa,
            self.numero_xpath(meta, "uo:coordenadas/uo:altitud"),
            self.texto_xpath(meta, "uo:lugar"),
            "meta",
        )

        self.puntos.sort(key=lambda punto: punto["distancia"])
        return nombre_etapa, longitud_etapa

    def crear_elemento(self, padre, nombre, atributos=None, texto=None):
        """Crea un elemento SVG."""
        atributos = atributos or {}
        elemento = ET.SubElement(padre, nombre, atributos)
        if texto is not None:
            elemento.text = str(texto)
        return elemento

    def coordenada_x(self, distancia, distancia_maxima):
        """Convierte una distancia en kilometros a una coordenada X."""
        ancho_util = self.ancho - self.margen_izquierdo - self.margen_derecho
        return self.margen_izquierdo + distancia / distancia_maxima * ancho_util

    def coordenada_y(self, altitud, altitud_maxima):
        """Convierte una altitud en metros a una coordenada Y."""
        alto_util = self.alto - self.margen_superior - self.margen_inferior
        return self.alto - self.margen_inferior - altitud / altitud_maxima * alto_util

    def color_tipo(self, tipo):
        """Devuelve el color de cada tipo de punto."""
        colores = {
            "salida": "#d7191c",
            "meta": "#d7191c",
            "puerto": "#1a9641",
            "sprint": "#2c7bb6",
            "anonimo": "#f4d03f",
        }
        return colores.get(tipo, "#333333")

    def dibujar_ejes(self, svg, distancia_maxima, altitud_maxima):
        """Dibuja ejes, cuadricula y etiquetas."""
        x0 = self.margen_izquierdo
        y0 = self.alto - self.margen_inferior
        x1 = self.ancho - self.margen_derecho
        y1 = self.margen_superior

        grupo = self.crear_elemento(svg, "g", {"id": "ejes"})

        # Cuadricula horizontal y etiquetas de altitud.
        paso_altitud = 100
        altitud = 0
        while altitud <= altitud_maxima:
            y = self.coordenada_y(altitud, altitud_maxima)
            self.crear_elemento(grupo, "line", {
                "x1": str(x0), "y1": f"{y:.2f}",
                "x2": str(x1), "y2": f"{y:.2f}",
                "stroke": "#d9e2e8", "stroke-width": "1"
            })
            self.crear_elemento(grupo, "text", {
                "x": str(x0 - 12), "y": f"{y + 5:.2f}",
                "text-anchor": "end", "font-size": "14",
                "fill": "#34495e"
            }, f"{altitud} m")
            altitud += paso_altitud

        # Cuadricula vertical y etiquetas de distancia.
        paso_distancia = 25
        distancia = 0
        while distancia <= distancia_maxima:
            x = self.coordenada_x(distancia, distancia_maxima)
            self.crear_elemento(grupo, "line", {
                "x1": f"{x:.2f}", "y1": str(y1),
                "x2": f"{x:.2f}", "y2": str(y0),
                "stroke": "#edf1f3", "stroke-width": "1"
            })
            self.crear_elemento(grupo, "text", {
                "x": f"{x:.2f}", "y": str(y0 + 27),
                "text-anchor": "middle", "font-size": "14",
                "fill": "#34495e"
            }, f"{distancia} km")
            distancia += paso_distancia

        self.crear_elemento(grupo, "line", {
            "x1": str(x0), "y1": str(y0),
            "x2": str(x1), "y2": str(y0),
            "stroke": "#17202a", "stroke-width": "2"
        })
        self.crear_elemento(grupo, "line", {
            "x1": str(x0), "y1": str(y0),
            "x2": str(x0), "y2": str(y1),
            "stroke": "#17202a", "stroke-width": "2"
        })

        self.crear_elemento(grupo, "text", {
            "x": str((x0 + x1) / 2), "y": str(self.alto - 30),
            "text-anchor": "middle", "font-size": "17",
            "font-weight": "bold", "fill": "#17202a"
        }, "Distancia desde la salida")

        self.crear_elemento(grupo, "text", {
            "x": "28", "y": str((y0 + y1) / 2),
            "text-anchor": "middle", "font-size": "17",
            "font-weight": "bold", "fill": "#17202a",
            "transform": f"rotate(-90 28 {(y0 + y1) / 2})"
        }, "Altitud")

    def dibujar_perfil(self, svg, distancia_maxima, altitud_maxima):
        """Dibuja el area y la linea del perfil altimetrico."""
        coordenadas = []
        for punto in self.puntos:
            x = self.coordenada_x(punto["distancia"], distancia_maxima)
            y = self.coordenada_y(punto["altitud"], altitud_maxima)
            coordenadas.append((x, y))

        y_base = self.alto - self.margen_inferior
        puntos_area = [f"{coordenadas[0][0]:.2f},{y_base:.2f}"]
        puntos_area.extend(f"{x:.2f},{y:.2f}" for x, y in coordenadas)
        puntos_area.append(f"{coordenadas[-1][0]:.2f},{y_base:.2f}")

        self.crear_elemento(svg, "polygon", {
            "points": " ".join(puntos_area),
            "fill": "#d5ead8", "stroke": "none", "opacity": "0.85"
        })

        self.crear_elemento(svg, "polyline", {
            "points": " ".join(f"{x:.2f},{y:.2f}" for x, y in coordenadas),
            "fill": "none", "stroke": "#1b5e20",
            "stroke-width": "4", "stroke-linejoin": "round"
        })

    def dibujar_puntos(self, svg, distancia_maxima, altitud_maxima):
        """Dibuja los puntos, etiquetas y guias verticales."""
        grupo = self.crear_elemento(svg, "g", {"id": "puntos"})

        for indice, punto in enumerate(self.puntos):
            x = self.coordenada_x(punto["distancia"], distancia_maxima)
            y = self.coordenada_y(punto["altitud"], altitud_maxima)
            color = self.color_tipo(punto["tipo"])

            self.crear_elemento(grupo, "line", {
                "x1": f"{x:.2f}", "y1": f"{y:.2f}",
                "x2": f"{x:.2f}",
                "y2": str(self.alto - self.margen_inferior),
                "stroke": color, "stroke-width": "1.2",
                "stroke-dasharray": "5,5", "opacity": "0.7"
            })

            self.crear_elemento(grupo, "circle", {
                "cx": f"{x:.2f}", "cy": f"{y:.2f}", "r": "7",
                "fill": color, "stroke": "#ffffff", "stroke-width": "2"
            })

            # Alterna la altura de las etiquetas para reducir solapamientos.
            desplazamiento = -24 if indice % 2 == 0 else 38
            anclaje_y = y + desplazamiento
            anclaje_y = max(45, min(anclaje_y, self.alto - 118))

            etiqueta = (
                f"{punto['nombre']} | {punto['distancia']:g} km | "
                f"{punto['altitud']:g} m"
            )
            self.crear_elemento(grupo, "text", {
                "x": f"{x:.2f}", "y": f"{anclaje_y:.2f}",
                "text-anchor": "middle", "font-size": "12",
                "font-weight": "bold", "fill": color
            }, etiqueta)

    def dibujar_leyenda(self, svg):
        """Dibuja la leyenda de colores."""
        grupo = self.crear_elemento(svg, "g", {"id": "leyenda"})
        elementos = [
            ("Salida y meta", "salida"),
            ("Puertos", "puerto"),
            ("Sprint", "sprint"),
            ("Puntos anonimos", "anonimo"),
        ]
        x_inicial = 700
        y = 55
        for indice, (texto, tipo) in enumerate(elementos):
            x = x_inicial + indice * 120
            self.crear_elemento(grupo, "circle", {
                "cx": str(x), "cy": str(y), "r": "6",
                "fill": self.color_tipo(tipo)
            })
            self.crear_elemento(grupo, "text", {
                "x": str(x + 11), "y": str(y + 5),
                "font-size": "12", "fill": "#17202a"
            }, texto)

    def generar(self):
        """Genera el archivo altimetria.svg."""
        self.cargar_xml()
        nombre_etapa, longitud_etapa = self.obtener_puntos()

        if not self.puntos:
            raise ValueError("No se encontraron puntos para la altimetria")

        mayor_altitud = max(punto["altitud"] for punto in self.puntos)
        altitud_maxima = max(600, ((int(mayor_altitud) // 100) + 2) * 100)

        ET.register_namespace("", self.NAMESPACE_SVG)
        svg = ET.Element(f"{{{self.NAMESPACE_SVG}}}svg", {
            "width": str(self.ancho),
            "height": str(self.alto),
            "viewBox": f"0 0 {self.ancho} {self.alto}",
            "version": "1.1",
        })

        self.crear_elemento(svg, "rect", {
            "x": "0", "y": "0", "width": str(self.ancho),
            "height": str(self.alto), "fill": "#ffffff"
        })

        self.crear_elemento(svg, "text", {
            "x": str(self.ancho / 2), "y": "38",
            "text-anchor": "middle", "font-size": "25",
            "font-weight": "bold", "fill": "#17202a"
        }, f"Altimetria de la etapa 2: {nombre_etapa}")

        self.crear_elemento(svg, "text", {
            "x": str(self.ancho / 2), "y": "65",
            "text-anchor": "middle", "font-size": "14",
            "fill": "#566573"
        }, f"Longitud total: {longitud_etapa:g} km")

        self.dibujar_ejes(svg, longitud_etapa, altitud_maxima)
        self.dibujar_perfil(svg, longitud_etapa, altitud_maxima)
        self.dibujar_puntos(svg, longitud_etapa, altitud_maxima)
        self.dibujar_leyenda(svg)

        arbol = ET.ElementTree(svg)
        ET.indent(arbol, space="    ")
        arbol.write(self.archivo_svg, encoding="UTF-8", xml_declaration=True)
        print(f"Archivo generado correctamente: {self.archivo_svg.resolve()}")


def main():
    """Punto de entrada del programa."""
    archivo_xml = sys.argv[1] if len(sys.argv) > 1 else "etapaEsquema.xml"
    archivo_svg = sys.argv[2] if len(sys.argv) > 2 else "altimetria.svg"

    try:
        generador = GeneradorAltimetria(archivo_xml, archivo_svg)
        generador.generar()
    except (FileNotFoundError, ET.ParseError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
