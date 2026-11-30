// Fotos de los lugares: Wikimedia Commons (y una de Flickr, vía Openverse), con su autor y licencia (RN_13, se citan en "Acerca de").
// Una por cada lugar del catálogo (por su `clave`). Están recortadas a 3:2 (grande, 900 x 600) y
// 1:1 (mini, 200 x 200) y viven en public/fotos/, así que funcionan sin internet en el stand.
// Un lugar sin entrada aquí muestra un recuadro gris en lugar de la foto.
export const FOTOS = {
  catedral: { lugar: 'Catedral de Puebla', autor: 'Diego Delso', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Catedral_de_Puebla,_M%C3%A9xico,_2013-10-11,_DD_13.JPG' },
  capilla_rosario: { lugar: 'Capilla del Rosario (Templo de Santo Domingo)', autor: 'Fromaage', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Capilla_del_Rosario_Puebla_Diciembre_2015.jpg' },
  palafoxiana: { lugar: 'Biblioteca Palafoxiana', autor: 'ProtoplasmaKid', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Biblioteca_Palafoxiana_de_Puebla.jpg' },
  museo_amparo: { lugar: 'Museo Amparo', autor: 'MuseoAmparo', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fachada_Museo_Amparo.jpg' },
  callejon_sapos: { lugar: 'Callejón de los Sapos', autor: 'Gusvel', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Callej%C3%B3n_de_los_sapos.JPG' },
  barrio_artista: { lugar: 'Barrio del Artista y El Parián', autor: 'Adrián Cerón', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Barrio_del_artista_en_Puebla.JPG' },
  casa_alfenique: { lugar: 'Casa del Alfeñique', autor: 'Mexch', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Casa_Alfe%C3%B1ique.JPG' },
  barrio_xanenetla: { lugar: 'Barrio de Xanenetla', autor: 'CUTI1', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Templo_de_Santa_In%C3%A9s,_Puebla.jpg' },
  fuertes: { lugar: 'Zona de los Fuertes (Loreto y Guadalupe)', autor: 'Comisión Mexicana de Filmaciones from México D. F., México', licencia: 'CC BY-SA 2.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fuerte_De_Loreto,_Puebla_(33155109962).jpg' },
  museo_barroco: { lugar: 'Museo Internacional del Barroco', autor: 'CUTI1', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Museo_Internacional_del_Barroco.jpg' },
  estrella_puebla: { lugar: 'Estrella de Puebla', autor: 'Juan Carlos Fonseca Mata', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Estrella_de_Puebla_y_Letrero.jpg' },
  zona_arq_cholula: { lugar: 'Zona Arqueológica de Cholula (Gran Pirámide)', autor: 'Diego Delso', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Gran_Pir%C3%A1mide_de_Cholula,_Puebla,_M%C3%A9xico,_2013-10-12,_DD_14.JPG' },
  remedios: { lugar: 'Santuario de la Virgen de los Remedios', autor: 'Diego Delso', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Nuestra_Se%C3%B1ora_de_los_Remedios,_Cholula,_Puebla,_M%C3%A9xico,_2013-10-12,_DD_05.JPG' },
  san_gabriel: { lugar: 'Exconvento de San Gabriel y Capilla Real', autor: 'Koffermejia', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fachada_Convento_de_San_Gabriel_Arc%C3%A1ngel.jpg' },
  tonantzintla: { lugar: 'Santa María Tonantzintla', autor: 'Carmelita Thierry', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Templo_de_Santa_Mar%C3%ADa_Tonantzintla.jpg' },
  acatepec: { lugar: 'San Francisco Acatepec', autor: 'Luisalvaz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fachada_del_Templo_de_San_Francisco_Acatepec_01.jpg' },
  huejotzingo: { lugar: 'Exconvento de Huejotzingo', autor: 'Luisalvaz', licencia: 'CC0 (dominio público)', pagina: 'https://commons.wikimedia.org/wiki/File:Templo_y_exconvento_de_San_Miguel_Arc%C3%A1ngel,_Huejotzingo,_desde_un_dron_32.png' },
  atlixco_centro: { lugar: 'Centro de Atlixco', autor: 'Adam Jones from Kelowna, BC, Canada', licencia: 'CC BY-SA 2.0', pagina: 'https://commons.wikimedia.org/wiki/File:Zocalo_Scene_with_Cathedral_Backdrop_-_Atlixco_-_Puebla_-_Mexico_(20447408845).jpg' },
  cerro_san_miguel: { lugar: 'Cerro de San Miguel', autor: 'Boriselmagnifico', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:QUE_PANORAMICA_DEL_CERRITO_DE_SANMIGUEL.JPG' },
  africam: { lugar: 'Africam Safari', autor: 'Mamj16', licencia: 'CC0 (dominio público)', pagina: 'https://commons.wikimedia.org/wiki/File:Grants_zebras_zoo.jpg' },
  zocalo_puebla: { lugar: 'Zócalo de Puebla', autor: 'Luis Alvaz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Z%C3%B3calo_de_Puebla_01.jpg' },
  casa_serdan: { lugar: 'Museo Casa de los Hermanos Serdán', autor: 'Luis Alvaz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fachada_de_la_Casa_de_los_Hermanos_Serd%C3%A1n_(Museo_de_la_Revoluci%C3%B3n)_01.jpg' },
  acuario_michin: { lugar: 'Acuario Michin Puebla', autor: 'Axel3733', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Acuario_michin.jpg' },
  // Catálogo ampliado (puntos_ampliados.csv): Commons y, si no había, Flickr vía Openverse.
  osm_b3d28d9f: { lugar: 'Capilla del Arte', autor: 'Capilla del Arte', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Capilla_del_Arte.jpg' },
  denue_9cfe5087: { lugar: 'Museo José Luis Bello y González', autor: 'Gustavo Velarde', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Museo_Jos%C3%A9_Luis_Bello_y_Gonz%C3%A1lez.JPG' },
  osm_789cb298: { lugar: 'Ángel Custodio', autor: 'Thelmadatter', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:AngelCustodio02.JPG' },
  osm_e12c8b9d: { lugar: 'Puente de Ovando', autor: 'Jaime Flores', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Puente_de_Ovando_-175.jpg' },
  denue_e916e43c: { lugar: 'Pasaje Histórico 5 de Mayo', autor: 'Hazael Barragán', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Sitio_hist%C3%B3rico_%22Pasaje_Hist%C3%B3rico_5_de_Mayo%22.jpg' },
  osm_177ba19e: { lugar: 'Museo de Arte Popular (Ex Convento de Santa Rosa)', autor: 'P.Fossas', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Convento_de_Santa_Rosa,_Puebla._Agosto_2009.JPG' },
  osm_1b31344c: { lugar: 'Casa del Deán', autor: 'CUTI1', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Casa_del_De%C3%A1n,_Puebla.jpg' },
  osm_2d4214f9: { lugar: 'Zócalo de San Pedro Cholula', autor: 'Adam Jones from Kelowna, BC, Canada', licencia: 'CC BY-SA 2.0', pagina: 'https://commons.wikimedia.org/wiki/File:Zocalo_Scene_with_Church_of_San_Pedro_Apostol_at_Rear_-_Cholula_-_Puebla_-_Mexico_(15359057959).jpg' },
  osm_342c79aa: { lugar: 'Museo Regional de Cholula', autor: 'Luis Alvaz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Museo_Regional_de_Cholula_04.jpg' },
  osm_346db5e9: { lugar: 'Museo Universitario Casa de los Muñecos', autor: 'AlejandroLinaresGarcia', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:CasaMunecos1.JPG' },
  osm_44c9a0ca: { lugar: 'La Casa del Mendrugo', autor: 'Kmbeatriz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Casa_del_Mendrugo_(1).jpg' },
  osm_4646c1d7: { lugar: 'Jardín Federico Escobedo', autor: 'CUTI1', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Monumento_a_Federico_Escobedo.jpg' },
  osm_493d9587: { lugar: 'Museo de la Evolución', autor: 'CUTI1', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Museo_de_la_Evoluci%C3%B3n,_Puebla.jpg' },
  osm_5ac29158: { lugar: 'San Pedro Museo de Arte', autor: 'CUTI1', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:San_Pedro_Museo_de_Arte,_Puebla.jpg' },
  osm_8a2baae6: { lugar: 'Galería de Arte del Palacio Municipal', autor: 'Juan Carlos Fonseca Mata', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Palacio_Municipal_de_Puebla,_d%C3%ADa.jpg' },
  denue_39ac9af3: { lugar: 'Momias de la Victoria', autor: 'Bernard DUPONT', licencia: 'CC BY-SA 2.0', pagina: 'https://www.flickr.com/photos/65695019@N07/53556971729' },
  osm_a1175d5b: { lugar: 'Planetario de Puebla', autor: 'Luis Alvaz', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Vista_del_Planetario_de_Puebla.jpg' },
  osm_aed456cb: { lugar: 'Museo de Sitio de Cholula', autor: 'AlejandroLinaresGarcia', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:EntranceMuseumCholula.JPG' },
  osm_ba7d8337: { lugar: 'Museo de Arte Religioso Ex Convento de Santa Mónica', autor: 'Luisalvaz', licencia: 'CC BY 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Jard%C3%ADn_del_Museo_de_Santa_M%C3%B3nica_desde_el_segundo_piso.jpg' },
  osm_bcd24f29: { lugar: 'Plaza Capilla de Dolores', autor: 'Maryy SJ', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Fachada_de_la_Capilla_de_la_Virgen_de_los_Dolores.jpg' },
  osm_37d7da43: { lugar: 'Parque Paseo del Teleférico', autor: 'Another Believer', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Puebla,_Mexico_(2018)_-_206.jpg' },
  osm_0ae0cf25: { lugar: 'Museo Casa del Caballero Águila', autor: 'Danielllerandi', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Sanpedrocasaaguila.JPG' },
  osm_83b35912: { lugar: 'Casa del Puente de Bubas', autor: 'CUTI1', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:Puente_subterr%C3%A1neo_Bubas,_Puebla.jpg' },
  denue_3bc82100: { lugar: 'Museo Local de la Evangelización (Huejotzingo)', autor: 'Ihiroalfonso', licencia: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Claustro_del_Antiguo_Convento_de_San_Miguel_Arc%C3%A1ngel.jpg' },
  osm_e5f64bd7: { lugar: 'Escalera larga (Atlixco)', autor: 'AlejandroLinaresGarcia', licencia: 'CC BY-SA 4.0', pagina: 'https://commons.wikimedia.org/wiki/File:FlowerclockAtlixco_01.JPG' },
}

// "completa" es la foto sin recortar (de 900 a 1400 px el lado largo), solo para verla ampliada.
export function rutaFoto(id, tamano = 'grande') {
  const sufijo = tamano === 'mini' ? '-mini' : tamano === 'completa' ? '-completa' : ''
  return `${import.meta.env.BASE_URL}fotos/${id}${sufijo}.jpg`
}
