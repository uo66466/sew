<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* TODO: Declaración de atributos de la clase */
	/* Datos de conexión con el servidor MySQL */
		private string $server;
		private string $username;
		private string $password;
		private string $database;

    public function __construct()
	{
		$this->server = "localhost";
		$this->username = "DBUSERSEW";
		$this->password = "DBPSWDSEW";
		$this->database = "lavuelta2026";
	}
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ .  "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
{
    $conexion = null;

    try {
        $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
        $conexion = $this->conectarServidor();

        if (!$conexion->multi_query($script)) {
            throw new Exception(
                "No se pudo ejecutar el script de creación: "
                . $conexion->error
            );
        }

        /*
         * Se recorren todos los resultados generados por multi_query
         * para comprobar que no se ha producido ningún error.
         */
        do {
            if ($resultado = $conexion->store_result()) {
                $resultado->free();
            }

            if (!$conexion->more_results()) {
                break;
            }
        } while ($conexion->next_result());

        if ($conexion->errno !== 0) {
            throw new Exception(
                "Error durante la creación de la base de datos: "
                . $conexion->error
            );
        }

        return "Base de datos creada correctamente.";

    } catch (Throwable $e) {
        return "Error al crear la base de datos: " . $e->getMessage();

    } finally {
        if ($conexion !== null) {
            $conexion->close();
        }
    }
}

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
	{
		$conexion = null;
	
		try {
			$script = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
	
			$conexion = $this->conectarServidor();
	
			if (!$conexion->query($script)) {
				throw new Exception(
					"No se pudo borrar la base de datos: "
					. $conexion->error
				);
			}
	
			return "Base de datos borrada correctamente.";
	
		} catch (Throwable $e) {
	
			return "Error al borrar la base de datos: "
				. $e->getMessage();
	
		} finally {
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
	{
		$conexion = null;
	
		try {
			$script = $this->leerScriptSQL(
				"reinicializarBD-Lavuelta2026.sql"
			);
	
			$conexion = $this->conectarServidor();
	
			if (!$conexion->multi_query($script)) {
				throw new Exception(
					"No se pudo reinicializar la base de datos: "
					. $conexion->error
				);
			}
	
			/*
			* Procesar todos los resultados generados
			* por las distintas sentencias SQL.
			*/
			do {
				if ($resultado = $conexion->store_result()) {
					$resultado->free();
				}
	
				if (!$conexion->more_results()) {
					break;
				}
	
			} while ($conexion->next_result());
	
			if ($conexion->errno !== 0) {
				throw new Exception(
					"Error durante la reinicialización de la base de datos: "
					. $conexion->error
				);
			}
	
			return "Base de datos reinicializada correctamente.";
	
		} catch (Throwable $e) {
	
			/*
			* Intentar reactivar siempre las claves foráneas
			* si se produjo un error durante el script.
			*/
			if ($conexion !== null) {
				try {
					$conexion->query("SET FOREIGN_KEY_CHECKS = 1");
				} catch (Throwable $ignored) {
				}
			}
	
			return "Error al reinicializar la base de datos: "
				. $e->getMessage();
	
		} finally {
	
			if ($conexion !== null) {
				/*
				* Garantizar que las claves foráneas
				* quedan activadas antes de cerrar.
				*/
				try {
					$conexion->query("SET FOREIGN_KEY_CHECKS = 1");
				} catch (Throwable $ignored) {
				}
	
				$conexion->close();
			}
		}
	}
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
	{
		$conexion = null;
		$archivo = null;
		$sentencia = null;
	
		try {
			$conexion = $this->conectarBaseDatos();
	
			$sql = $this->leerScriptSQL("insertarEtapa.sql");
			$sentencia = $conexion->prepare($sql);
	
			$archivo = fopen("etapas.csv", "r");
	
			if ($archivo === false) {
				throw new Exception("No se pudo abrir el archivo etapas.csv.");
			}
	
			/* Saltar la primera línea, que contiene la cabecera */
			fgetcsv($archivo, 0, ";");
	
			$contador = 0;
	
			while (($datos = fgetcsv($archivo, 0, ";")) !== false) {
	
				$etapa = (int) $datos[0];
				$fecha = $datos[1];
				$salida = $datos[2];
				$llegada = $datos[3];
	
				/* Eliminar " km" para obtener únicamente el valor numérico */
				$kilometros = (float) str_replace(" km", "", $datos[4]);
	
				/*
				* La sexta columna del CSV corresponde al tipo de etapa,
				* pero no forma parte de la tabla etapas.
				*/
				$sentencia->bind_param(
					"isssd",
					$etapa,
					$fecha,
					$salida,
					$llegada,
					$kilometros
				);
	
				$sentencia->execute();
	
				$contador++;
			}
	
			return "Se han cargado correctamente $contador etapas.";
	
		} catch (Throwable $e) {
	
			return "Error al cargar las etapas desde CSV: "
				. $e->getMessage();
	
		} finally {
	
			if ($archivo !== null && is_resource($archivo)) {
				fclose($archivo);
			}
	
			if ($sentencia !== null) {
				$sentencia->close();
			}
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}
	
    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
	{
		$conexion = null;
		$sentenciaEquipo = null;
		$sentenciaCorredor = null;
	
		try {
			$rutaJSON = __DIR__ . "/../js/lavuelta.json";
	
			if (!file_exists($rutaJSON)) {
				throw new Exception(
					"No se encuentra el archivo '$rutaJSON'."
				);
			}
	
			$contenidoJSON = file_get_contents($rutaJSON);
	
			if ($contenidoJSON === false) {
				throw new Exception(
					"No se pudo leer el archivo lavuelta.json."
				);
			}
	
			$datos = json_decode($contenidoJSON, true);
	
			if (json_last_error() !== JSON_ERROR_NONE) {
				throw new Exception(
					"El archivo lavuelta.json no contiene un JSON válido: "
					. json_last_error_msg()
				);
			}
	
			if (!isset($datos["equipos"]) || !is_array($datos["equipos"])) {
				throw new Exception(
					"El archivo lavuelta.json no contiene la lista de equipos."
				);
			}
	
			$sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
			$sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");
	
			$conexion = $this->conectarBaseDatos();
			$conexion->begin_transaction();
	
			$sentenciaEquipo = $conexion->prepare($sqlEquipo);
			$sentenciaCorredor = $conexion->prepare($sqlCorredor);
	
			$idEquipo = 1;
			$numeroEquipos = 0;
			$numeroCorredores = 0;
	
			foreach ($datos["equipos"] as $equipo) {
				$codigoUCI = $equipo["codigo_uci"];
				$nombreEquipo = $equipo["nombre"];
	
				$sentenciaEquipo->bind_param(
					"iss",
					$idEquipo,
					$codigoUCI,
					$nombreEquipo
				);
	
				$sentenciaEquipo->execute();
				$numeroEquipos++;
	
				if (
					!isset($equipo["corredores"])
					|| !is_array($equipo["corredores"])
				) {
					throw new Exception(
						"El equipo $nombreEquipo no contiene corredores."
					);
				}
	
				foreach ($equipo["corredores"] as $corredor) {
					$dorsal = (int) $corredor["dorsal"];
	
					$nombreCorredor = trim(
						$corredor["nombre"]
						. " "
						. $corredor["apellidos"]
					);
	
					$nacionalidad = $corredor["nacionalidad_codigo"];
	
					$sentenciaCorredor->bind_param(
						"issi",
						$dorsal,
						$nombreCorredor,
						$nacionalidad,
						$idEquipo
					);
	
					$sentenciaCorredor->execute();
					$numeroCorredores++;
				}
	
				$idEquipo++;
			}
	
			$conexion->commit();
	
			return "Se han cargado correctamente "
				. "$numeroEquipos equipos y "
				. "$numeroCorredores corredores.";
	
		} catch (Throwable $e) {
			if ($conexion !== null) {
				$conexion->rollback();
			}
	
			return "Error al cargar los datos desde JSON: "
				. $e->getMessage();
	
		} finally {
			if ($sentenciaCorredor !== null) {
				$sentenciaCorredor->close();
			}
	
			if ($sentenciaEquipo !== null) {
				$sentenciaEquipo->close();
			}
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
	{
		$conexion = null;
		$sentencia = null;
	
		try {
			$rutaXML = __DIR__ . "/abandonos.xml";
	
			if (!file_exists($rutaXML)) {
				throw new Exception(
					"No se encuentra el archivo '$rutaXML'."
				);
			}
	
			$contenidoXML = file_get_contents($rutaXML);
	
			if ($contenidoXML === false) {
				throw new Exception(
					"No se pudo leer el archivo abandonos.xml."
				);
			}
	
			$xml = new SimpleXMLElement($contenidoXML);
	
			$sql = $this->leerScriptSQL("insertarAbandono.sql");
	
			$conexion = $this->conectarBaseDatos();
			$conexion->begin_transaction();
	
			$sentencia = $conexion->prepare($sql);
	
			$contador = 0;
	
			foreach ($xml->etapa as $etapaXML) {
	
				$numeroEtapa = (int) $etapaXML["numero"];
	
				foreach ($etapaXML->abandono as $abandonoXML) {
	
					$dorsal = (int) $abandonoXML["dorsal"];
					$motivo = trim((string) $abandonoXML);
	
					$sentencia->bind_param(
						"iis",
						$dorsal,
						$numeroEtapa,
						$motivo
					);
	
					$sentencia->execute();
	
					$contador++;
				}
			}
	
			$conexion->commit();
	
			return "Se han cargado correctamente $contador abandonos.";
	
		} catch (Throwable $e) {
	
			if ($conexion !== null) {
				$conexion->rollback();
			}
	
			return "Error al cargar los abandonos desde XML: "
				. $e->getMessage();
	
		} finally {
	
			if ($sentencia !== null) {
				$sentencia->close();
			}
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
	{
		if ($numEtapa === 21) {
			$archivo = null;
	
			try {
				$rutaCSV = __DIR__ . "/etapa21.csv";
	
				$archivo = fopen($rutaCSV, "r");
	
				if ($archivo === false) {
					throw new Exception(
						"No se pudo abrir el archivo etapa21.csv."
					);
				}
	
				/* Saltar la cabecera */
				fgetcsv($archivo, 0, ";");
	
				$corredores = [];
	
				while (($datos = fgetcsv($archivo, 0, ";")) !== false) {
					if (count($datos) < 8) {
						continue;
					}
	
					$corredores[] = new Corredor(
						trim($datos[0]),
						trim($datos[1]),
						trim($datos[2]),
						trim($datos[3]),
						trim($datos[4]),
						trim($datos[5]),
						trim($datos[6]),
						trim($datos[7])
					);
				}
	
				return $corredores;
	
			} catch (Throwable $e) {
				throw new Exception(
					"Error al leer la clasificación de la etapa 21: "
					. $e->getMessage()
				);
	
			} finally {
				if ($archivo !== null && is_resource($archivo)) {
					fclose($archivo);
				}
			}
		}
	
		/*
		* Para las etapas 1 a 20 se utiliza el scraper
		* sobre la página oficial correspondiente.
		*/
		$urlEtapa = $this->urlBaseEtapa . $numEtapa;
	
		$scraper = new ScraperVuelta($urlEtapa);
	
		return $scraper->procesar();
	}
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
	{
		$conexion = null;
		$sentencia = null;
	
		try {
			if ($etapa < 1 || $etapa > 21) {
				throw new Exception(
					"El número de etapa debe estar comprendido entre 1 y 21."
				);
			}
	
			/*
			* La descarga de varias etapas puede superar
			* el tiempo máximo de ejecución predeterminado.
			*/
			set_time_limit(0);
	
			$conexion = $this->conectarBaseDatos();
			$conexion->begin_transaction();
	
			/*
			* Eliminar las clasificaciones cargadas previamente.
			*/
			$sqlVaciar = $this->leerScriptSQL(
				"vaciarClasificacionEtapa.sql"
			);
	
			if (!$conexion->query($sqlVaciar)) {
				throw new Exception(
					"No se pudieron eliminar las clasificaciones anteriores: "
					. $conexion->error
				);
			}
	
			$sqlInsertar = $this->leerScriptSQL(
				"insertarClasificacionEtapa.sql"
			);
	
			$sentencia = $conexion->prepare($sqlInsertar);
	
			$contador = 0;
	
			/*
			* Cargar todas las clasificaciones desde la etapa 1
			* hasta la etapa solicitada, ambas incluidas.
			*/
			for ($numeroEtapa = 1; $numeroEtapa <= $etapa; $numeroEtapa++) {
				$corredores = $this->descargarDatosEtapa($numeroEtapa);
	
				foreach ($corredores as $corredor) {
					$dorsal = (int) $corredor->dorsal;
					$posicion = (int) $corredor->puesto;
	
					/*
					* El scraper devuelve un registro con dorsal y puesto
					* igual a cero cuando una etapa no tiene datos publicados.
					*/
					if ($dorsal === 0 || $posicion === 0) {
						continue;
					}
	
					$tiempoBase = $this->tiempoEnSegundos(
						$corredor->tiempo
					);
	
					$diferencia = $this->tiempoEnSegundos(
						$corredor->diferencia
					);
	
					/*
					* El tiempo total del corredor se obtiene sumando
					* la diferencia al tiempo base de la etapa.
					*/
					$tiempoSegundos = $tiempoBase + $diferencia;
	
					$bonificacionSegundos = $this->tiempoEnSegundos(
						$corredor->bonificacion
					);
	
					$penalizacionSegundos = $this->tiempoEnSegundos(
						$corredor->penalizacion
					);
	
					$sentencia->bind_param(
						"iiiiii",
						$numeroEtapa,
						$dorsal,
						$posicion,
						$tiempoSegundos,
						$bonificacionSegundos,
						$penalizacionSegundos
					);
	
					$sentencia->execute();
					$contador++;
				}
			}
	
			$conexion->commit();
	
			return "Se han cargado correctamente las clasificaciones "
				. "desde la etapa 1 hasta la etapa $etapa. "
				. "Registros insertados: $contador.";
	
		} catch (Throwable $e) {
			if ($conexion !== null) {
				$conexion->rollback();
			}
	
			return "Error al obtener las clasificaciones: "
				. $e->getMessage();
	
		} finally {
			if ($sentencia !== null) {
				$sentencia->close();
			}
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
	{
		$conexion = null;
		$resultado = null;
	
		$datos = [
			"etapaActual" => 0,
			"infoEtapa" => "",
			"etapa" => [],
			"general" => [],
			"equipos" => []
		];
	
		try {
			$conexion = $this->conectarBaseDatos();
	
			$sql = $this->leerScriptSQL(
				"consultarUltimaEtapa.sql"
			);
	
			$resultado = $conexion->query($sql);
	
			if ($resultado === false) {
				throw new Exception(
					"No se pudo consultar la última etapa: "
					. $conexion->error
				);
			}
	
			$fila = $resultado->fetch_assoc();
			$ultimaEtapa = (int) ($fila["ultima"] ?? 0);
	
			/*
			* Si todavía no hay clasificaciones cargadas,
			* se devuelve la estructura vacía.
			*/
			if ($ultimaEtapa === 0) {
				return $datos;
			}
	
			$datos["etapaActual"] = $ultimaEtapa;
	
			$datos["infoEtapa"] = $this->obtenerInfoEtapa(
				$conexion,
				$ultimaEtapa
			);
	
			$datos["etapa"] =
				$this->obtenerClasificacionEtapaIndividual(
					$conexion,
					$ultimaEtapa
				);
	
			$datos["general"] =
				$this->obtenerClasificacionGeneral(
					$conexion,
					$ultimaEtapa
				);
	
			$datos["equipos"] =
				$this->obtenerClasificacionEquipos(
					$conexion,
					$ultimaEtapa
				);
	
			return $datos;
	
		} catch (Throwable $e) {
			return $datos;
	
		} finally {
			if ($resultado instanceof mysqli_result) {
				$resultado->free();
			}
	
			if ($conexion !== null) {
				$conexion->close();
			}
		}
	}

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
	{
		$sentencia = null;
	
		try {
			$sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
	
			$sentencia = $conexion->prepare($sql);
			$sentencia->bind_param("i", $etapa);
			$sentencia->execute();
	
			$resultado = $sentencia->get_result();
	
			if ($fila = $resultado->fetch_assoc()) {
				$fecha = new DateTime($fila["fecha"]);
	
				return $fila["salida"]
					. " > "
					. $fila["llegada"]
					. " - "
					. $fecha->format("d/m/Y");
			}
	
			return "";
	
		} catch (Throwable $e) {
			return "";
	
		} finally {
			if ($sentencia !== null) {
				$sentencia->close();
			}
		}
	}

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion,int $etapa): array 
	{
		$sentencia = null;
	
		try {
			$sql = $this->leerScriptSQL(
				"consultarClasificacionEtapa.sql"
			);
	
			$sentencia = $conexion->prepare($sql);
			$sentencia->bind_param("i", $etapa);
			$sentencia->execute();
	
			$resultado = $sentencia->get_result();
			$clasificacion = [];
	
			while ($fila = $resultado->fetch_assoc()) {
				$clasificacion[] = [
					"posicion" => (int) $fila["posicion"],
					"dorsal" => (int) $fila["dorsal"],
					"ciclista" => $fila["ciclista"],
					"nacionalidad" => $fila["nacionalidad"],
					"equipo" => $fila["equipo"],
					"tiempo" => $fila["tiempo"]
				];
			}
	
			return $clasificacion;
	
		} catch (Throwable $e) {
			return [];
	
		} finally {
			if ($sentencia !== null) {
				$sentencia->close();
			}
		}
	}

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion,int $hastaEtapa): array {
		$sentencia = null;
	
		try {
			$sql = $this->leerScriptSQL(
				"consultarClasificacionGeneral.sql"
			);
	
			$sentencia = $conexion->prepare($sql);
	
			/*
			* La consulta utiliza dos veces el número de etapa:
			* una para limitar las clasificaciones y otra para excluir
			* corredores que hayan abandonado.
			*/
			$sentencia->bind_param(
				"ii",
				$hastaEtapa,
				$hastaEtapa
			);
	
			$sentencia->execute();
	
			$resultado = $sentencia->get_result();
			$clasificacion = [];
			$posicion = 1;
	
			while ($fila = $resultado->fetch_assoc()) {
				$clasificacion[] = [
					"posicion" => $posicion,
					"dorsal" => (int) $fila["dorsal"],
					"ciclista" => $fila["ciclista"],
					"nacionalidad" => $fila["nacionalidad"],
					"equipo" => $fila["equipo"],
					"tiempo" => $fila["tiempo_total"],
					"total_segundos" => (int) $fila["total_segundos"]
				];
	
				$posicion++;
			}
	
			return $clasificacion;
	
		} catch (Throwable $e) {
			return [];
	
		} finally {
			if ($sentencia !== null) {
				$sentencia->close();
			}
		}
	}

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion,int $hastaEtapa): array 
	{
		$sentencia = null;
	
		try {
			$sql = $this->leerScriptSQL(
				"consultarClasificacionEquipos.sql"
			);
	
			$sentencia = $conexion->prepare($sql);
			$sentencia->bind_param("i", $hastaEtapa);
			$sentencia->execute();
	
			$resultado = $sentencia->get_result();
	
			/*
			* Almacena los tiempos agrupados por etapa y equipo.
			* El SQL ya devuelve los tiempos ordenados de menor a mayor.
			*/
			$datosPorEtapaEquipo = [];
	
			while ($fila = $resultado->fetch_assoc()) {
				$numeroEtapa = (int) $fila["etapa"];
				$idEquipo = (int) $fila["id_equipo"];
	
				if (!isset($datosPorEtapaEquipo[$numeroEtapa])) {
					$datosPorEtapaEquipo[$numeroEtapa] = [];
				}
	
				if (
					!isset(
						$datosPorEtapaEquipo[$numeroEtapa][$idEquipo]
					)
				) {
					$datosPorEtapaEquipo[$numeroEtapa][$idEquipo] = [
						"codigo_uci" => $fila["codigo_uci"],
						"equipo" => $fila["equipo"],
						"tiempos" => []
					];
				}
	
				$datosPorEtapaEquipo[$numeroEtapa][$idEquipo]["tiempos"][]
					= (int) $fila["tiempo_segundos"];
			}
	
			/*
			* Sumar los tres mejores tiempos de cada equipo
			* en cada etapa.
			*/
			$totalesEquipos = [];
	
			foreach ($datosPorEtapaEquipo as $equiposEtapa) {
				foreach ($equiposEtapa as $idEquipo => $datosEquipo) {
					$tresMejores = array_slice(
						$datosEquipo["tiempos"],
						0,
						3
					);
	
					/*
					* Solo se contabiliza el equipo si dispone
					* de al menos tres corredores en la etapa.
					*/
					if (count($tresMejores) < 3) {
						continue;
					}
	
					if (!isset($totalesEquipos[$idEquipo])) {
						$totalesEquipos[$idEquipo] = [
							"codigo_uci" => $datosEquipo["codigo_uci"],
							"equipo" => $datosEquipo["equipo"],
							"total_segundos" => 0
						];
					}
	
					$totalesEquipos[$idEquipo]["total_segundos"]
						+= array_sum($tresMejores);
				}
			}
	
			/*
			* Ordenar los equipos por el tiempo total acumulado.
			*/
			uasort(
				$totalesEquipos,
				function (array $equipoA, array $equipoB): int {
					return $equipoA["total_segundos"]
						<=> $equipoB["total_segundos"];
				}
			);
	
			$clasificacion = [];
			$posicion = 1;
	
			foreach ($totalesEquipos as $datosEquipo) {
				$totalSegundos = $datosEquipo["total_segundos"];
	
				$horas = intdiv($totalSegundos, 3600);
				$minutos = intdiv($totalSegundos % 3600, 60);
				$segundos = $totalSegundos % 60;
	
				$tiempoFormateado = sprintf(
					"%02d:%02d:%02d",
					$horas,
					$minutos,
					$segundos
				);
	
				$clasificacion[] = [
					"posicion" => $posicion,
					"codigo_uci" => $datosEquipo["codigo_uci"],
					"equipo" => $datosEquipo["equipo"],
					"tiempo" => $tiempoFormateado,
					"total_segundos" => $totalSegundos
				];
	
				$posicion++;
			}
	
			return $clasificacion;
	
		} catch (Throwable $e) {
			return [];
	
		} finally {
			if ($sentencia !== null) {
				$sentencia->close();
			}
		}
	}


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
