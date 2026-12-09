<?php
declare (strict_types=1);
require_once 'php/controladorClasificaciones.php';
$controlador =new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();

?>

<!DOCTYPE HTML>

<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

   <meta name="author" content="Roberto Balbin Delgado" />
	<meta name="description" content="Documento clasificaciones.html del proyecto LaVuelta2026" />

    <meta name ="viewport" content ="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo y script-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
	<link rel="icon" href="multimedia/favicon.png">
	
	<script src="JS/menu.js" defer></script>
	<script src="JS/buscador.js" defer></script>
</head>

<body>
<header>
    <h1>
    <a href="index.html" title="Página principal de LaVuelta2026">
        LaVuelta2026
    </a>
	</h1>
	<button type="button"
        aria-label="Abrir menú de navegación"
        aria-expanded="false">
    ☰
</button>
	<nav>
		<a href="index.html" title="Ir a la página de inicio">Inicio</a>
		<a href="ciclista.html" title="Ver información del ciclista">Ciclista</a>
		<a href="equipo.html" title="Ver información del equipo">Equipo</a>
		<a href="etapa.html" title="Ver información del equipo">Etapa</a>
		<a href="meteorologia.html" title="Ver información de la meteorologia">Meteorologia</a>
		<a href="clasificaciones.php" title="Ver información de las clasificaciones" aria-current="page">clasificaciones</a>
		<a href="juegos.html" title="Acceder a los juegos">Juegos</a>
		<a href="ayuda.html" title="Consultar la ayuda">Ayuda</a>
	</nav>

</header>
<!-- Herramientas -->
<div>
    <search aria-label="Buscador">
        <label for="busqueda">
            <img src="multimedia/buscador.png"
                 alt="icono lupa">
        </label>
        <br>
        <input type="search"
               id="busqueda"
               aria-label="Buscar"
               placeholder="Buscar…">
    </search>

    <a href="php/admin.php" title="Administración">
        <img src="multimedia/admin.png"
             alt="icono admin"
             width="16"
             height="16">
        Admin
    </a>
</div>
<nav aria-label="migas">
    <ol>
        <li>
            <a href="index.html">Inicio</a>
        </li>
        <li>&gt;&gt;</li>
        <li>Clasificaciones</li>
    </ol>
</nav> 
<main>   
	<?= $contenidoMain ?>
 </main>
<footer>
    <p>Roberto Balbin Delgado</p>

    <address>
        <a href="mailto:UO66466@uniovi.es">
            UO66466@uniovi.es
        </a>
    </address>
</footer>

</body>
</html>