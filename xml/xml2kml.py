# -*- coding: utf-8 -*-
"""
Genera etapa.kml a partir de etapaEsquema.xml.

Requisitos de la práctica:
- Procesamiento en Python.
- Uso de expresiones XPath.
- Programa orientado a objetos.
- Salida y meta en rojo.
- Puertos en verde.
- Sprint en azul.
- Puntos anónimos en amarillo.
"""

import sys
import xml.etree.ElementTree as ET
from pathlib import Path


class GeneradorKML:
    """Lee el XML de la etapa y genera su representación KML."""

    NAMESPACE_UNIOVI = "http://www.uniovi.es"
    NAMESPACE_KML = "http://www.opengis.net/kml/2.2"

    def __init__(self, archivo_xml="etapaEsquema.xml", archivo_kml="etapa.kml"):
        self.archivo_xml = Path(archivo_xml)
        self.archivo_kml = Path(archivo_kml)
        self.ns = {"uo": self.NAMESPACE_UNIOVI}
        self.raiz = None

    def cargar_xml(self):
        """Carga etapaEsquema.xml y construye el árbol DOM en memoria."""
        if not self.archivo_xml.exists():
            raise FileNotFoundError(
                f"No se encuentra el archivo: {self.archivo_xml.resolve()}"
            )

        arbol = ET.parse(self.archivo_xml)
        self.raiz = arbol.getroot()

    def texto_xpath(self, contexto, expresion):
        """Obtiene mediante XPath el texto de un elemento obligatorio."""
        elemento = contexto.find(expresion, self.ns)
        if elemento is None or elemento.text is None:
            raise ValueError(f"No se encontró el dato obligatorio: {expresion}")
        return elemento.text.strip()

    def coordenadas_xpath(self, contexto, expresion_base):
        """Extrae longitud, latitud y altitud utilizando expresiones XPath."""
        longitud = self.texto_xpath(
            contexto, f"{expresion_base}/uo:longitud"
        )
        latitud = self.texto_xpath(
            contexto, f"{expresion_base}/uo:latitud"
        )
        altitud = self.texto_xpath(
            contexto, f"{expresion_base}/uo:altitud"
        )
        return longitud, latitud, altitud

    def crear_estilo(self, documento, identificador, color):
        """Crea un estilo KML para los marcadores."""
        estilo = ET.SubElement(documento, "Style", id=identificador)
        icon_style = ET.SubElement(estilo, "IconStyle")
        ET.SubElement(icon_style, "color").text = color
        ET.SubElement(icon_style, "scale").text = "1.2"
        icono = ET.SubElement(icon_style, "Icon")
        ET.SubElement(icono, "href").text = (
            "http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png"
        )

        label_style = ET.SubElement(estilo, "LabelStyle")
        ET.SubElement(label_style, "color").text = color
        ET.SubElement(label_style, "scale").text = "0.9"

    def crear_estilo_linea(self, documento):
        """Crea el estilo de la línea que une el recorrido."""
        estilo = ET.SubElement(documento, "Style", id="recorrido")
        line_style = ET.SubElement(estilo, "LineStyle")
        ET.SubElement(line_style, "color").text = "ff202020"
        ET.SubElement(line_style, "width").text = "4"

    def agregar_marcador(self, documento, nombre, descripcion,
                         coordenadas, estilo):
        """Añade un punto al documento KML."""
        longitud, latitud, altitud = coordenadas

        marcador = ET.SubElement(documento, "Placemark")
        ET.SubElement(marcador, "name").text = nombre
        ET.SubElement(marcador, "description").text = descripcion
        ET.SubElement(marcador, "styleUrl").text = f"#{estilo}"

        punto = ET.SubElement(marcador, "Point")
        ET.SubElement(punto, "altitudeMode").text = "absolute"
        ET.SubElement(punto, "coordinates").text = (
            f"{longitud},{latitud},{altitud}"
        )

    def obtener_puntos_recorrido(self):
        """Obtiene todos los puntos y los ordena por distancia desde la salida."""
        puntos = []

        salida = self.raiz.find("uo:salida", self.ns)
        meta = self.raiz.find("uo:meta", self.ns)
        if salida is None or meta is None:
            raise ValueError("El XML debe contener salida y meta")

        puntos.append((0.0, self.coordenadas_xpath(salida, "uo:coordenadas")))

        # XPath para puertos de montaña.
        for puerto in self.raiz.findall("uo:hitos/uo:puerto", self.ns):
            distancia = float(self.texto_xpath(puerto, "uo:distancia"))
            coordenadas = self.coordenadas_xpath(puerto, "uo:coordenadas")
            puntos.append((distancia, coordenadas))

        # XPath para sprints intermedios.
        for sprint in self.raiz.findall("uo:hitos/uo:sprint", self.ns):
            distancia = float(self.texto_xpath(sprint, "uo:distancia"))
            coordenadas = self.coordenadas_xpath(sprint, "uo:coordenadas")
            puntos.append((distancia, coordenadas))

        # XPath para puntos anónimos.
        for punto in self.raiz.findall(
            "uo:puntosAnonimos/uo:puntoAnonimo", self.ns
        ):
            distancia = float(self.texto_xpath(punto, "uo:distancia"))
            coordenadas = (
                self.texto_xpath(punto, "uo:longitud"),
                self.texto_xpath(punto, "uo:latitud"),
                self.texto_xpath(punto, "uo:altitud"),
            )
            puntos.append((distancia, coordenadas))

        longitud_etapa = float(self.texto_xpath(self.raiz, "uo:longitud"))
        puntos.append(
            (longitud_etapa, self.coordenadas_xpath(meta, "uo:coordenadas"))
        )

        puntos.sort(key=lambda punto: punto[0])
        return puntos

    def agregar_linea_recorrido(self, documento, puntos):
        """Añade una línea que enlaza los puntos en orden de distancia."""
        marcador = ET.SubElement(documento, "Placemark")
        ET.SubElement(marcador, "name").text = "Recorrido de la etapa 2"
        ET.SubElement(marcador, "styleUrl").text = "#recorrido"

        linea = ET.SubElement(marcador, "LineString")
        ET.SubElement(linea, "tessellate").text = "1"
        ET.SubElement(linea, "altitudeMode").text = "absolute"

        contenido = []
        for _, (longitud, latitud, altitud) in puntos:
            contenido.append(f"{longitud},{latitud},{altitud}")
        ET.SubElement(linea, "coordinates").text = "\n".join(contenido)

    def generar(self):
        """Genera el archivo etapa.kml completo."""
        self.cargar_xml()

        ET.register_namespace("", self.NAMESPACE_KML)
        kml = ET.Element(f"{{{self.NAMESPACE_KML}}}kml")
        documento = ET.SubElement(kml, "Document")

        nombre_etapa = self.texto_xpath(self.raiz, "uo:nombre")
        ET.SubElement(documento, "name").text = nombre_etapa
        ET.SubElement(documento, "description").text = (
            "Planimetría generada desde etapaEsquema.xml mediante XPath"
        )

        # Colores KML en formato AABBGGRR.
        self.crear_estilo(documento, "rojo", "ff0000ff")
        self.crear_estilo(documento, "verde", "ff00ff00")
        self.crear_estilo(documento, "azul", "ffff0000")
        self.crear_estilo(documento, "amarillo", "ff00ffff")
        self.crear_estilo_linea(documento)

        salida = self.raiz.find("uo:salida", self.ns)
        meta = self.raiz.find("uo:meta", self.ns)

        nombre_salida = self.texto_xpath(salida, "uo:lugar")
        self.agregar_marcador(
            documento,
            f"Salida: {nombre_salida}",
            "Punto de salida de la etapa",
            self.coordenadas_xpath(salida, "uo:coordenadas"),
            "rojo",
        )

        nombre_meta = self.texto_xpath(meta, "uo:lugar")
        self.agregar_marcador(
            documento,
            f"Meta: {nombre_meta}",
            "Punto de llegada de la etapa",
            self.coordenadas_xpath(meta, "uo:coordenadas"),
            "rojo",
        )

        # Expresión XPath para los puertos.
        for puerto in self.raiz.findall("uo:hitos/uo:puerto", self.ns):
            nombre = self.texto_xpath(puerto, "uo:nombre")
            distancia = self.texto_xpath(puerto, "uo:distancia")
            categoria = puerto.get("categoria", "sin categoría")
            self.agregar_marcador(
                documento,
                nombre,
                f"Puerto {categoria}. Distancia desde la salida: {distancia} km",
                self.coordenadas_xpath(puerto, "uo:coordenadas"),
                "verde",
            )

        # Expresión XPath para los sprints.
        for sprint in self.raiz.findall("uo:hitos/uo:sprint", self.ns):
            nombre = self.texto_xpath(sprint, "uo:nombre")
            distancia = self.texto_xpath(sprint, "uo:distancia")
            tipo = sprint.get("tipo", "intermedio")
            self.agregar_marcador(
                documento,
                nombre,
                f"Sprint {tipo}. Distancia desde la salida: {distancia} km",
                self.coordenadas_xpath(sprint, "uo:coordenadas"),
                "azul",
            )

        # Expresión XPath para los puntos anónimos.
        puntos_anonimos = self.raiz.findall(
            "uo:puntosAnonimos/uo:puntoAnonimo", self.ns
        )
        for indice, punto in enumerate(puntos_anonimos, start=1):
            distancia = self.texto_xpath(punto, "uo:distancia")
            coordenadas = (
                self.texto_xpath(punto, "uo:longitud"),
                self.texto_xpath(punto, "uo:latitud"),
                self.texto_xpath(punto, "uo:altitud"),
            )
            self.agregar_marcador(
                documento,
                f"Punto anónimo {indice}",
                f"Distancia desde la salida: {distancia} km",
                coordenadas,
                "amarillo",
            )

        puntos_recorrido = self.obtener_puntos_recorrido()
        self.agregar_linea_recorrido(documento, puntos_recorrido)

        arbol_salida = ET.ElementTree(kml)
        ET.indent(arbol_salida, space="    ")
        arbol_salida.write(
            self.archivo_kml,
            encoding="UTF-8",
            xml_declaration=True,
        )

        print(f"Archivo generado correctamente: {self.archivo_kml.resolve()}")


def main():
    """Punto de entrada del programa."""
    archivo_xml = sys.argv[1] if len(sys.argv) > 1 else "etapaEsquema.xml"
    archivo_kml = sys.argv[2] if len(sys.argv) > 2 else "etapa.kml"

    try:
        generador = GeneradorKML(archivo_xml, archivo_kml)
        generador.generar()
    except (FileNotFoundError, ET.ParseError, ValueError) as error:
        print(f"Error: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
