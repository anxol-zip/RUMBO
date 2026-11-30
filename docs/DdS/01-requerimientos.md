# Requerimientos del sistema

## 1. Visión del sistema

RUMBO es una aplicación dirigida a turistas interesados en visitar Puebla, que busca mejorar su experiencia mediante recomendaciones de destinos y actividades, así como dar voz a los visitantes a través de sus opiniones y reportes.

La plataforma también permite recopilar información agregada sobre la actividad turística, que puede ser de utilidad para entidades públicas y otros actores interesados en observar el comportamiento del turismo y estimar su derrama económica.

Su diseño busca ofrecer una experiencia accesible e inclusiva para personas de distintos orígenes, estilos de vida y capacidades, facilitando que más visitantes puedan disfrutar de los atractivos de Puebla.

## 2. Actores

- Turista. Utiliza el sistema para realizar actividades turísticas, como planear visitas. 
  
- Administrador. Utiliza el sistema para consultar información agregada, y gestionar los destinos turísticos y su estado.

## 3. Historias de usuario
1.  Como turista, necesito consultar los destinos turísticos disponibles, para planificar cuáles visitar.
2.  Como turista, quiero conocer la ubicación de un lugar turístico de interés, para evaluar la cercanía con otros puntos de interés.
3.  Como turista, quiero conocer si un lugar turístico está abierto, para evitar acudir a él cuando no está disponible.
4.  Como turista, quiero conocer la afluencia de visitantes de un lugar turístico, para elegir un momento adecuado para visitarlo.
5.  Como turista, quiero filtrar los lugares por tipo de experiencia, para identificar rápidamente aquellos que coinciden con lo que busco.
6.  Como turista, quiero recibir recomendaciones sobre un lugar de acuerdo a las condiciones actuales, para tener una experiencia adecuada en el momento de mi visita.
7.  Como administrador, quiero obtener las estadísticas agregadas de las actividades turísticas registradas, para conocer el comportamiento del turismo.
8.  Como administrador, quiero actualizar el estado de apertura de un lugar turístico, para informar sobre cierres o aperturas extraordinarias.
9.  Como administrador, quiero consultar estadísticas de afluencia turística, para identificar patrones de concentración de visitantes en los distintos destinos.
10. Como turista, quiero compartir opiniones sobre los lugares turísticos, para ayudar a otros visitantes a tomar decisiones sobre su visita.
11. Como turista, quiero que la interfaz se adapte a mis necesidades de accesibilidad, para poder utilizar todas las funcionalidades de la aplicación.
12. Como turista, necesito guardar mis intereses y preferencias en mi cuenta, para que la aplicación los tenga en cuenta al ofrecerme recomendaciones en futuras sesiones.

## 4. Requerimientos funcionales

El sistema deberá...
- identificar usuarios mediante un sistema de autenticación,
- almacenar información de preferencias, configuraciones y permisos, relacionadas con una cuenta,
- mostrar los lugares turísticos en un mapa de la zona, 
- mostrar información turística relevante sobre el lugar turístico,
- mostrar estado de apertura y horarios del lugar,
- estimar y mostrar datos sobre la afluencia actual del lugar,
- clasificar lugares por su atractivo,
- permitir filtrar lugares por su atractivo y apertura,
- calcular y mostrar un indicador de conveniencia para visitar cada lugar turístico, considerando la afluencia estimada, las condiciones climáticas y las condiciones de traslado,
- generar recomendaciones de lugares turísticos considerando las condiciones actuales y los intereses del usuario,
- permitir a los turistas registrar opiniones y reportes sobre sus experiencias, y almacenar la información correspondiente,
- generar estadísticas agregadas de la información compartida y recopilada dentro de la aplicación por los turistas y
- permitirá al administrador manualmente modificar el estado de apertura de los lugares.

## 5. Requerimientos no funcionales

La aplicación deberá...
- usar un sistema de autenticación seguro y confiable para resguardar los datos privados del usuario,
- refrescar la información desde el backend con una frecuencia que mantenga los datos vigentes,
- ofrecer una interfaz accesible y adaptable a las necesidades de distintos grupos de usuarios,
- ser compatible con los navegadores web modernos,
- mantener tiempos de respuesta adecuados durante las operaciones habituales y
- estar disponible a través de internet sin requerir una instalación local por parte del usuario.