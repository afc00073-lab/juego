// Todas las barajas de contenido de LA PREVIA.
// Los niveles son orientativos: el anfitrión elige "Suave" o "Atrevido".
// El contenido atrevido es subido de tono pero nunca explícito.

export const TRIVIA = [
  // ---------- HISTORIA ----------
  { cat: 'Historia', q: '¿Qué muro cayó el 9 de noviembre de 1989?', options: ['El Muro de Berlín', 'El Muro de Adriano', 'La Gran Muralla China', 'El Muro de los Lamentos'], a: 0, why: 'Su caída simbolizó el final de la Guerra Fría y allanó la reunificación alemana.' },
  { cat: 'Historia', q: '¿Quién fue el primer emperador de Roma?', options: ['Julio César', 'Augusto', 'Nerón', 'Trajano'], a: 1, why: 'Octavio, adoptado por César, pasó a llamarse Augusto en el año 27 a. C.' },
  { cat: 'Historia', q: '¿En qué año llegó Cristóbal Colón a América?', options: ['1453', '1492', '1519', '1498'], a: 1, why: 'La expedición alcanzó el Caribe el 12 de octubre de 1492.' },
  { cat: 'Historia', q: '¿Qué civilización construyó Machu Picchu?', options: ['Maya', 'Azteca', 'Inca', 'Moche'], a: 2, why: 'Es una ciudadela inca del siglo XV, en los Andes peruanos.' },
  { cat: 'Historia', q: '¿Qué tratado puso fin oficialmente a la Primera Guerra Mundial?', options: ['Tratado de Utrecht', 'Tratado de Versalles', 'Tratado de Tordesillas', 'Tratado de París'], a: 1, why: 'Se firmó en 1919, tras el armisticio de noviembre de 1918.' },
  { cat: 'Historia', q: '¿Qué imperio cayó con la toma de Constantinopla en 1453?', options: ['Imperio Romano de Occidente', 'Imperio Bizantino', 'Imperio Persa', 'Imperio Otomano'], a: 1, why: 'Los otomanos, al mando de Mehmed II, conquistaron la ciudad y acabaron con el Imperio Bizantino.' },
  { cat: 'Historia', q: '¿Quién capitaneó la expedición que completó la primera vuelta al mundo?', options: ['Fernando de Magallanes', 'Juan Sebastián Elcano', 'James Cook', 'Francis Drake'], a: 1, why: 'Magallanes murió en Filipinas; Elcano tomó el mando y regresó a España en 1522.' },
  { cat: 'Historia', q: '¿Quién fue la última reina del Egipto ptolemaico?', options: ['Nefertiti', 'Hatshepsut', 'Cleopatra VII', 'Nefertari'], a: 2, why: 'Cleopatra VII, famosa por sus alianzas con Julio César y Marco Antonio.' },
  { cat: 'Historia', q: '¿Qué reina británica dio nombre a toda una época del siglo XIX?', options: ['Isabel I', 'Ana', 'Victoria', 'María Estuardo'], a: 2, why: 'La era victoriana abarcó su reinado, de 1837 a 1901.' },
  { cat: 'Historia', q: '¿Qué revolución empezó en Francia en 1789?', options: ['La Revolución Industrial', 'La Revolución Francesa', 'La Revolución Rusa', 'La Comuna de París'], a: 1, why: 'Comenzó con la toma de la Bastilla el 14 de julio de 1789.' },
  { cat: 'Historia', q: '¿A qué país pertenecía Alaska antes de vendérsela a Estados Unidos en 1867?', options: ['Canadá', 'Reino Unido', 'Rusia', 'Dinamarca'], a: 2, why: 'Rusia la vendió por 7,2 millones de dólares; hoy es el estado más grande de EE. UU.' },

  // ---------- CIENCIA ----------
  { cat: 'Ciencia', q: '¿Cuál es el planeta más grande del sistema solar?', options: ['Saturno', 'Júpiter', 'Neptuno', 'Urano'], a: 1, why: 'Júpiter es tan grande que cabrían más de 1.300 Tierras en él.' },
  { cat: 'Ciencia', q: '¿Qué gas absorben las plantas para hacer la fotosíntesis?', options: ['Oxígeno', 'Nitrógeno', 'Dióxido de carbono', 'Hidrógeno'], a: 2, why: 'Y liberan oxígeno como regalo.' },
  { cat: 'Ciencia', q: '¿Cuántos huesos tiene aproximadamente un adulto humano?', options: ['176', '206', '256', '300'], a: 1, why: 'Al nacer tenemos unos 300, pero muchos se fusionan con el crecimiento.' },
  { cat: 'Ciencia', q: '¿Qué unidad mide la intensidad de la corriente eléctrica?', options: ['Vatio', 'Voltio', 'Ohmio', 'Amperio'], a: 3, why: 'El amperio debe su nombre al físico André-Marie Ampère.' },
  { cat: 'Ciencia', q: '¿Qué científico formuló la teoría de la relatividad?', options: ['Isaac Newton', 'Albert Einstein', 'Nikola Tesla', 'Max Planck'], a: 1, why: 'Einstein la publicó en 1905 (especial) y 1915 (general).' },
  { cat: 'Ciencia', q: '¿Cuál es el elemento químico más abundante del universo?', options: ['Helio', 'Oxígeno', 'Hidrógeno', 'Carbono'], a: 2, why: 'Aproximadamente tres cuartas partes de la materia ordinaria del universo es hidrógeno.' },
  { cat: 'Ciencia', q: '¿Qué orgánulo celular se conoce como la "central energética" de la célula?', options: ['Ribosoma', 'Mitocondria', 'Vacuola', 'Aparato de Golgi'], a: 1, why: 'En la mitocondria se produce la mayor parte del ATP.' },
  { cat: 'Ciencia', q: '¿A qué velocidad viaja la luz en el vacío?', options: ['300.000 km/s', '150.000 km/s', '30.000 km/s', '3.000.000 km/s'], a: 0, why: 'Exactamente 299.792.458 m/s.' },
  { cat: 'Ciencia', q: '¿Cuál es el hueso más largo del cuerpo humano?', options: ['Tibia', 'Húmero', 'Fémur', 'Peroné'], a: 2, why: 'El fémur puede medir casi un cuarto de tu altura.' },
  { cat: 'Ciencia', q: '¿Qué vitamina produce el cuerpo sobre todo al exponerse al sol?', options: ['Vitamina A', 'Vitamina B12', 'Vitamina C', 'Vitamina D'], a: 3, why: 'La piel sintetiza vitamina D con la radiación ultravioleta.' },
  { cat: 'Ciencia', q: '¿Qué físico enunció el principio de incertidumbre?', options: ['Werner Heisenberg', 'Erwin Schrödinger', 'Niels Bohr', 'Paul Dirac'], a: 0, why: 'Cuanto mejor conozcas la posición de una partícula, peor su cantidad de movimiento.' },
  { cat: 'Ciencia', q: '¿Qué metal es líquido a unos 20 °C?', options: ['Plomo', 'Mercurio', 'Aluminio', 'Galio'], a: 1, why: 'El mercurio funde a −39 °C, por eso se usaba en los termómetros antiguos.' },
  { cat: 'Ciencia', q: '¿Qué tipo de animal es el axolote?', options: ['Un reptil', 'Un pez', 'Un anfibio', 'Un mamífero'], a: 2, why: 'Es una salamandra acuática originaria de México, famosa por regenerar extremidades.' },
  { cat: 'Ciencia', q: '¿Qué grupo sanguíneo es el "donante universal" de glóbulos rojos?', options: ['O negativo', 'A positivo', 'AB positivo', 'B negativo'], a: 0, why: 'El O negativo puede darse a cualquier grupo en transfusiones de urgencia.' },
  { cat: 'Ciencia', q: '¿Cuántos corazones tiene un pulpo?', options: ['Uno', 'Dos', 'Tres', 'Cuatro'], a: 2, why: 'Dos bombean sangre a las branquias y uno al resto del cuerpo.' },

  // ---------- CINE Y TV ----------
  { cat: 'Cine y TV', q: '¿Qué director dirigió "Pulp Fiction" y "Kill Bill"?', options: ['Martin Scorsese', 'Quentin Tarantino', 'Coen', 'David Fincher'], a: 1, why: 'Tarantino es también el responsable de "Reservoir Dogs" y "Érase una vez en Hollywood".' },
  { cat: 'Cine y TV', q: '¿En qué pueblo ficticio transcurre "Stranger Things"?', options: ['Derry', 'Hawkins', 'Riverdale', 'Sunnydale'], a: 1, why: 'Hawkins, Indiana, es el hogar del Upside Down.' },
  { cat: 'Cine y TV', q: '¿Qué película ganó el primer Óscar a Mejor Película?', options: ['Alas', 'Amanecer', 'El cantante de jazz', 'Luces de la ciudad'], a: 0, why: '"Alas" (1927), de William A. Wellman, se llevó el galardón en la primera ceremonia de 1929.' },
  { cat: 'Cine y TV', q: '¿Qué actor interpretó a Jack en "Titanic"?', options: ['Matt Damon', 'Brad Pitt', 'Leonardo DiCaprio', 'Johnny Depp'], a: 2, why: 'Kate Winslet y DiCaprio protagonizaron la película de James Cameron de 1997.' },
  { cat: 'Cine y TV', q: '¿En qué serie el personaje principal se hace llamar "El Profesor"?', options: ['Vis a Vis', 'La Casa de Papel', 'Élite', 'Narcos'], a: 1, why: 'El plan del atraco a la Fábrica de Moneda y Timbre lo orquesta él.' },
  { cat: 'Cine y TV', q: '¿Qué película de Studio Ghibli ganó el Óscar a Mejor Película de Animación?', options: ['Mi vecino Totoro', 'La princesa Mononoke', 'El viaje de Chihiro', 'Ponyo'], a: 2, why: 'Ganó el premio en 2003, el año en que se creó la categoría.' },
  { cat: 'Cine y TV', q: '¿Quién dirigió "Parásitos", la primera película de habla no inglesa en ganar el Óscar a Mejor Película?', options: ['Park Chan-wook', 'Bong Joon-ho', 'Lee Chang-dong', 'Hong Sang-soo'], a: 1, why: 'Se llevó Mejor Película y Mejor Dirección en 2020.' },
  { cat: 'Cine y TV', q: '¿Cómo se llama el mayordomo de Batman?', options: ['Alfred', 'Higgins', 'Hudson', 'Watson'], a: 0, why: 'Alfred Pennyworth, el mayordomo más famoso de Gotham.' },
  { cat: 'Cine y TV', q: '¿En qué ciudad se ambienta "La La Land"?', options: ['Nueva York', 'Los Ángeles', 'San Francisco', 'Chicago'], a: 1, why: 'Es un homenaje al Hollywood de los musicales clásicos.' },
  { cat: 'Cine y TV', q: '¿Qué actriz interpretó a Katniss Everdeen en "Los Juegos del Hambre"?', options: ['Emma Stone', 'Jennifer Lawrence', 'Shailene Woodley', 'Kristen Stewart'], a: 1, why: 'Lawrence dio vida a Katniss en las cuatro películas de la saga.' },
  { cat: 'Cine y TV', q: '¿Qué saga tiene el planeta "Tatooine" y la frase "Que la Fuerza te acompañe"?', options: ['Star Trek', 'Star Wars', 'Dune', 'Stargate'], a: 1, why: 'Tatooine es el planeta desértico donde crece Luke Skywalker.' },
  { cat: 'Cine y TV', q: '¿En qué año se estrenó la primera película de "Toy Story"?', options: ['1993', '1995', '1998', '2001'], a: 1, why: 'Fue el primer largometraje hecho íntegramente por ordenador.' },

  // ---------- MÚSICA ----------
  { cat: 'Música', q: '¿Qué grupo británico publicó el álbum "Abbey Road"?', options: ['The Rolling Stones', 'The Beatles', 'Queen', 'The Who'], a: 1, why: 'La foto de la portada cruzando el paso de cebra es una de las más icónicas de la historia.' },
  { cat: 'Música', q: '¿Qué cantante es conocida como "la Reina del Pop"?', options: ['Whitney Houston', 'Madonna', 'Cher', 'Lady Gaga'], a: 1, why: 'El apodo le viene de los años 80.' },
  { cat: 'Música', q: '¿Qué instrumento tocaba Jimi Hendrix?', options: ['El bajo', 'La guitarra', 'La batería', 'El saxo'], a: 1, why: 'Y además era zurdo: tocaba una guitarra diestra del revés.' },
  { cat: 'Música', q: '¿Qué álbum de Rosalía incluye "Malamente" y "Pienso en tu mirá"?', options: ['Los Ángeles', 'El Mal Querer', 'Motomami', 'Lux'], a: 1, why: 'Le valió dos premios Grammy Latinos y el reconocimiento internacional.' },
  { cat: 'Música', q: '¿Qué grupo sueco ganó Eurovisión 1974 con "Waterloo"?', options: ['Roxette', 'ABBA', 'Ace of Base', 'A-Ha'], a: 1, why: 'Fue el trampolín a la fama mundial de ABBA.' },
  { cat: 'Música', q: '¿Quién compuso la Novena Sinfonía, con el famoso "Himno a la Alegría"?', options: ['Mozart', 'Beethoven', 'Bach', 'Brahms'], a: 1, why: 'Beethoven la estrenó en 1824, ya casi completamente sordo.' },
  { cat: 'Música', q: '¿Qué álbum de Adele incluye "Rolling in the Deep"?', options: ['19', '21', '25', '30'], a: 1, why: '"21" le valió seis premios Grammy en una sola noche.' },
  { cat: 'Música', q: '¿Qué cantante es conocido como "el Rey del Pop"?', options: ['Elvis Presley', 'Michael Jackson', 'Prince', 'James Brown'], a: 1, why: 'Michael Jackson vendió más de 60 millones de copias de "Thriller".' },
  { cat: 'Música', q: '¿Qué notas musicales vienen después de "Do, Re, Mi, Fa, Sol"?', options: ['La, Si, Do', 'Si, La, Do', 'Mi, Fa, Si', 'La, Do, Si'], a: 0, why: 'La escala diatónica completa: Do–Re–Mi–Fa–Sol–La–Si–Do.' },
  { cat: 'Música', q: '¿Qué grupo de rock publicó "Bohemian Rhapsody"?', options: ['Led Zeppelin', 'Queen', 'Pink Floyd', 'Deep Purple'], a: 1, why: 'Freddie Mercury la escribió para el álbum "A Night at the Opera" (1975).' },
  { cat: 'Música', q: '¿Qué artista tiene el récord de más premios Grammy ganados?', options: ['Taylor Swift', 'Beyoncé', 'Adele', 'Jay-Z'], a: 1, why: 'Beyoncé superó los 30 premios, más que cualquier otro artista.' },
  { cat: 'Música', q: '¿Qué cantante puertorriqueño popularizó "Despacito"?', options: ['Enrique Iglesias', 'Luis Fonsi', 'Maluma', 'Ozuna'], a: 1, why: 'Junto a Daddy Yankee y Justin Bieber convirtió el tema en un fenómeno mundial.' },

  // ---------- GEOGRAFÍA ----------
  { cat: 'Geografía', q: '¿Cuál es el desierto cálido más grande del mundo?', options: ['Gobi', 'Kalahari', 'Sahara', 'Atacama'], a: 2, why: 'El Sáhara ocupa unos 9 millones de km², casi como Estados Unidos.' },
  { cat: 'Geografía', q: '¿Cuál es el país más pequeño del mundo?', options: ['Mónaco', 'Nauru', 'San Marino', 'Ciudad del Vaticano'], a: 3, why: 'El Vaticano tiene poco más de 0,5 km².' },
  { cat: 'Geografía', q: '¿Cuántos países forman actualmente la Unión Europea?', options: ['27', '28', '26', '25'], a: 0, why: 'Reino Unido salió en 2020; Croacia entró en 2013.' },
  { cat: 'Geografía', q: '¿Cuál es la capital de Australia?', options: ['Sídney', 'Melbourne', 'Canberra', 'Perth'], a: 2, why: 'Canberra se eligió como capital en 1908 para zanjar la rivalidad entre Sídney y Melbourne.' },
  { cat: 'Geografía', q: '¿Qué estrecho separa Europa de África?', options: ['Estrecho de Bering', 'Estrecho de Gibraltar', 'Estrecho de Magallanes', 'Estrecho de Ormuz'], a: 1, why: 'Separa España de Marruecos y conecta Atlántico y Mediterráneo.' },
  { cat: 'Geografía', q: '¿Cuál es el país más poblado del mundo?', options: ['China', 'India', 'Estados Unidos', 'Indonesia'], a: 1, why: 'India superó a China en población en 2023.' },
  { cat: 'Geografía', q: '¿En qué país se encuentra Petra, la ciudad excavada en la roca?', options: ['Egipto', 'Jordania', 'Líbano', 'Marruecos'], a: 1, why: 'Los nabateos la tallaron en la roca hace más de 2.000 años.' },
  { cat: 'Geografía', q: '¿Cuál es la isla más grande del mundo?', options: ['Australia', 'Borneo', 'Groenlandia', 'Madagascar'], a: 2, why: 'Australia se considera continente; Groenlandia es la mayor isla.' },
  { cat: 'Geografía', q: '¿Qué país tiene tres capitales oficiales?', options: ['Sudáfrica', 'Brasil', 'Suiza', 'Malasia'], a: 0, why: 'Pretoria (ejecutiva), Ciudad del Cabo (legislativa) y Bloemfontein (judicial).' },
  { cat: 'Geografía', q: '¿Cuál es la montaña más alta del mundo?', options: ['K2', 'Kilimanjaro', 'Everest', 'Monte Blanco'], a: 2, why: 'El Everest mide 8.849 metros y está en la cordillera del Himalaya.' },
  { cat: 'Geografía', q: '¿Qué país tiene forma de bota?', options: ['Chile', 'Italia', 'Portugal', 'Grecia'], a: 1, why: 'Su península recuerda a una bota, con Sicilia como "balón".' },
  { cat: 'Geografía', q: '¿Cuál es el océano más grande del mundo?', options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], a: 2, why: 'El Pacífico cubre más superficie que todos los continentes juntos.' },

  // ---------- ARTE Y LITERATURA ----------
  { cat: 'Arte y Literatura', q: '¿Quién pintó "La noche estrellada"?', options: ['Claude Monet', 'Vincent van Gogh', 'Paul Gauguin', 'Salvador Dalí'], a: 1, why: 'Van Gogh la pintó en 1889 mientras estaba internado en un sanatorio de Saint-Rémy.' },
  { cat: 'Arte y Literatura', q: '¿Quién escribió "Don Quijote de la Mancha"?', options: ['Lope de Vega', 'Miguel de Cervantes', 'Francisco de Quevedo', 'Calderón de la Barca'], a: 1, why: 'Su primera parte se publicó en 1605 y la segunda en 1615.' },
  { cat: 'Arte y Literatura', q: '¿En qué museo se exhibe "La Gioconda"?', options: ['Museo del Prado', 'Uffizi', 'Louvre', 'British Museum'], a: 2, why: 'Está en el Louvre de París, tras un cristal blindado.' },
  { cat: 'Arte y Literatura', q: '¿Quién pintó el techo de la Capilla Sixtina?', options: ['Rafael', 'Leonardo da Vinci', 'Miguel Ángel', 'Botticelli'], a: 2, why: 'Tardó unos cuatro años, entre 1508 y 1512.' },
  { cat: 'Arte y Literatura', q: '¿Quién escribió "Cien años de soledad"?', options: ['Mario Vargas Llosa', 'Gabriel García Márquez', 'Julio Cortázar', 'Pablo Neruda'], a: 1, why: 'La saga de los Buendía en Macondo es la obra cumbre del realismo mágico.' },
  { cat: 'Arte y Literatura', q: '¿Qué artista es famoso por sus latas de sopa Campbell?', options: ['Andy Warhol', 'Keith Haring', 'Roy Lichtenstein', 'Basquiat'], a: 0, why: 'Warhol convirtió objetos cotidianos en iconos del arte pop.' },
  { cat: 'Arte y Literatura', q: '¿Quién esculpió "El pensador"?', options: ['Donatello', 'Auguste Rodin', 'Miguel Ángel', 'Bernini'], a: 1, why: 'Rodin la concibió originalmente como parte de "La puerta del infierno".' },
  { cat: 'Arte y Literatura', q: '¿Qué escritor británico creó a Sherlock Holmes?', options: ['Charles Dickens', 'Arthur Conan Doyle', 'Agatha Christie', 'J. R. R. Tolkien'], a: 1, why: 'Doyle, médico de formación, se inspiró en un profesor suyo para el personaje.' },
  { cat: 'Arte y Literatura', q: '¿Quién escribió "La casa de los espíritus" y "Eva Luna"?', options: ['Laura Esquivel', 'Isabel Allende', 'Almudena Grandes', 'Dulce Chacón'], a: 1, why: 'La autora chilena debutó con "La casa de los espíritus" en 1982.' },
  { cat: 'Arte y Literatura', q: '¿En qué ciudad está el museo Guggenheim diseñado por Frank Gehry?', options: ['Nueva York', 'Bilbao', 'Venecia', 'Berlín'], a: 1, why: 'Inaugurado en 1997, transformó la ría de Bilbao y el turismo de la ciudad.' },

  // ---------- DEPORTE ----------
  { cat: 'Deporte', q: '¿Cada cuántos años se celebran los Juegos Olímpicos de verano?', options: ['Cada 2 años', 'Cada 3 años', 'Cada 4 años', 'Cada 5 años'], a: 2, why: 'Desde 1896, salvo las ediciones canceladas por las guerras mundiales.' },
  { cat: 'Deporte', q: '¿Qué selección ha ganado más Mundiales de fútbol masculino?', options: ['Alemania', 'Italia', 'Argentina', 'Brasil'], a: 3, why: 'Brasil suma cinco títulos (1958, 1962, 1970, 1994 y 2002).' },
  { cat: 'Deporte', q: '¿Cuántos jugadores de cada equipo hay en pista en un partido de baloncesto?', options: ['5', '6', '7', '4'], a: 0, why: 'En baloncesto FIBA juegan cinco contra cinco.' },
  { cat: 'Deporte', q: '¿En qué deporte se usa el término "strike"?', options: ['Tenis', 'Béisbol', 'Golf', 'Rugby'], a: 1, why: 'En los bolos también, pero el béisbol es el rey del "strike".' },
  { cat: 'Deporte', q: '¿En qué superficie se disputa el torneo de Roland Garros?', options: ['Hierba', 'Pista dura', 'Tierra batida', 'Moqueta'], a: 2, why: 'Es el único Grand Slam que se juega sobre arcilla.' },
  { cat: 'Deporte', q: '¿Qué país inventó el judo?', options: ['China', 'Corea del Sur', 'Japón', 'Tailandia'], a: 2, why: 'Jigoro Kano lo creó en Japón en 1882.' },
  { cat: 'Deporte', q: '¿Cuántos kilómetros mide una maratón?', options: ['40 km', '41,5 km', '42,195 km', '45 km'], a: 2, why: 'La distancia se fijó en los Juegos de Londres de 1908.' },
  { cat: 'Deporte', q: '¿Qué selección ganó la Eurocopa de fútbol de 2024?', options: ['Inglaterra', 'Francia', 'España', 'Alemania'], a: 2, why: 'España venció a Inglaterra 2-1 en la final de Berlín y sumó su cuarto título.' },
  { cat: 'Deporte', q: '¿Qué significa la tarjeta roja en el fútbol?', options: ['Amonestación', 'Expulsión', 'Penalti', 'Saque de banda'], a: 1, why: 'El jugador expulsado no puede ser sustituido.' },
  { cat: 'Deporte', q: '¿Qué deporte practica un "taekwondista"?', options: ['Judo', 'Kárate', 'Taekwondo', 'Boxeo'], a: 2, why: 'Es un arte marcial coreano muy presente en los Juegos Olímpicos.' },

  // ---------- CULTURA POP ----------
  { cat: 'Cultura pop', q: '¿Qué empresa creó a Mario, el fontanero más famoso de los videojuegos?', options: ['Sega', 'Sony', 'Nintendo', 'Atari'], a: 2, why: 'Mario debutó en "Donkey Kong" (1981) antes de tener su propia saga.' },
  { cat: 'Cultura pop', q: '¿En qué videojuego construyes y exploras un mundo hecho de bloques?', options: ['Minecraft', 'Fortnite', 'Roblox', 'Terraria'], a: 0, why: 'Minecraft es el videojuego más vendido de la historia.' },
  { cat: 'Cultura pop', q: '¿Cuál es la moneda de Japón?', options: ['Won', 'Yuan', 'Yen', 'Baht'], a: 2, why: 'El yen japonés es una de las monedas más negociadas del mundo.' },
  { cat: 'Cultura pop', q: '¿Qué significan las siglas ADN?', options: ['Ácido desoxirribonucleico', 'Ácido nucleico doble', 'Aminoácido natural', 'Ácido dinucleico'], a: 0, why: 'Es la molécula que guarda la información genética de los seres vivos.' },
  { cat: 'Cultura pop', q: '¿En qué año se presentó el primer iPhone?', options: ['2005', '2007', '2009', '2010'], a: 1, why: 'Steve Jobs lo presentó en enero de 2007 y se puso a la venta en junio.' },
  { cat: 'Cultura pop', q: '¿Qué idioma tiene más hablantes nativos en el mundo?', options: ['Inglés', 'Español', 'Chino mandarín', 'Hindi'], a: 2, why: 'El mandarín supera los 900 millones de hablantes nativos.' },
  { cat: 'Cultura pop', q: '¿Qué país consume más café per cápita?', options: ['Brasil', 'Italia', 'Finlandia', 'Colombia'], a: 2, why: 'Los finlandeses beben de media unas cuatro tazas al día.' },
  { cat: 'Cultura pop', q: '¿Qué ave es símbolo de la paz?', options: ['El águila', 'La paloma', 'El cisne', 'La cigüeña'], a: 1, why: 'La paloma blanca con una rama de olivo procede del relato bíblico del Diluvio.' },
  { cat: 'Cultura pop', q: '¿Cuántos decimales tiene el número pi en total?', options: ['Ninguno', 'Uno', 'Dos', 'Infinitos'], a: 3, why: 'Pi es irracional: sus decimales no terminan ni se repiten nunca.' },
  { cat: 'Cultura pop', q: '¿Cuál es el origen más aceptado de la expresión "OK"?', options: ['"Oll korrect", una broma ortográfica', '"Ordenador y teclado"', 'Las iniciales de un presidente', 'Nadie lo sabe'], a: 0, why: 'Se popularizó en Boston en 1839 como broma ortográfica de "all correct".' },

  // ---------- NATURALEZA Y ANIMALES ----------
  { cat: 'Naturaleza', q: '¿Cuál es el animal terrestre más rápido?', options: ['El león', 'El guepardo', 'El caballo', 'El antílope'], a: 1, why: 'El guepardo alcanza unos 110 km/h en carreras cortas, aunque solo aguanta pocos segundos.' },
  { cat: 'Naturaleza', q: '¿Cuántos años puede vivir una tortuga gigante de Galápagos?', options: ['Hasta 20 años', 'Hasta 50 años', 'Más de 100 años', 'Solo 5 años'], a: 2, why: 'Superan los 100 años con facilidad; algunos ejemplares han llegado a los 150.' },
  { cat: 'Naturaleza', q: '¿Cuál es el animal más grande que ha existido jamás?', options: ['El elefante africano', 'La ballena azul', 'El tiranosaurio', 'El cachalote'], a: 1, why: 'La ballena azul puede medir 30 metros y pesar más de 150 toneladas.' },
  { cat: 'Naturaleza', q: '¿Qué insecto poliniza la mayor parte de los cultivos del mundo?', options: ['La mariposa', 'La abeja', 'La mosca', 'El escarabajo'], a: 1, why: 'Las abejas polinizan más de un tercio de lo que comemos.' },
  { cat: 'Naturaleza', q: '¿Cuál es el ave más grande del mundo?', options: ['El avestruz', 'El albatros', 'El cóndor', 'El emú'], a: 0, why: 'El avestruz puede medir hasta 2,7 metros de alto y pesar unos 150 kg.' },
  { cat: 'Naturaleza', q: '¿Qué mamífero marino duerme con un solo lado del cerebro a la vez?', options: ['El delfín', 'La foca', 'La ballena', 'El manatí'], a: 0, why: 'Los delfines "apagan" medio cerebro para seguir subiendo a respirar.' },
  { cat: 'Naturaleza', q: '¿Cuántas patas tiene una araña?', options: ['6', '8', '10', '12'], a: 1, why: 'Las arañas son arácnidos: tienen 8 patas, no 6 como los insectos.' },
  { cat: 'Naturaleza', q: '¿Cuál es el árbol más alto del mundo?', options: ['La secuoya roja', 'El eucalipto', 'El baobab', 'El pino'], a: 0, why: 'Hyperion, una secuoya roja de California, mide más de 115 metros.' },
  { cat: 'Naturaleza', q: '¿Qué provoca principalmente las mareas?', options: ['El viento', 'La gravedad de la Luna', 'Las corrientes marinas', 'La rotación de la Tierra'], a: 1, why: 'La atracción gravitatoria de la Luna (y en menor medida del Sol) mueve el agua de los océanos.' },
  { cat: 'Naturaleza', q: '¿En qué océano está la Fosa de las Marianas?', options: ['Atlántico', 'Pacífico', 'Índico', 'Ártico'], a: 1, why: 'Es el punto más profundo de la Tierra, con casi 11.000 metros de profundidad.' },
  { cat: 'Naturaleza', q: '¿Qué planeta es conocido como el "planeta rojo"?', options: ['Venus', 'Marte', 'Júpiter', 'Mercurio'], a: 1, why: 'El óxido de hierro de su superficie le da ese color característico.' },
  { cat: 'Naturaleza', q: '¿Qué planeta tiene los anillos más visibles?', options: ['Júpiter', 'Saturno', 'Urano', 'Neptuno'], a: 1, why: 'Los anillos de Saturno están formados por hielo y roca, y se ven incluso con prismáticos.' },
  { cat: 'Naturaleza', q: '¿Cómo se llama la galaxia en la que está la Tierra?', options: ['Andrómeda', 'Vía Láctea', 'Galaxia del Sombrero', 'Triángulo'], a: 1, why: 'La Vía Láctea tiene entre 100.000 y 400.000 millones de estrellas.' },

  // ---------- TECNOLOGÍA ----------
  { cat: 'Tecnología', q: '¿Qué significan las siglas "IA"?', options: ['Inteligencia Artificial', 'Interfaz Avanzada', 'Información Automática', 'Internet Abierto'], a: 0, why: 'La inteligencia artificial agrupa programas capaces de aprender o resolver tareas que antes solo hacían personas.' },
  { cat: 'Tecnología', q: '¿Quién cofundó Apple junto a Steve Jobs?', options: ['Bill Gates', 'Steve Wozniak', 'Mark Zuckerberg', 'Paul Allen'], a: 1, why: 'Wozniak construyó el primer Apple I en el garaje de Jobs en 1976.' },
  { cat: 'Tecnología', q: '¿Qué lenguaje de programación lleva el nombre de una serpiente?', options: ['Java', 'Python', 'Ruby', 'Perl'], a: 1, why: 'Su creador, Guido van Rossum, era fan del grupo cómico Monty Python.' },
  { cat: 'Tecnología', q: '¿Cuántos bits forman un byte?', options: ['4', '8', '16', '32'], a: 1, why: 'Un byte son 8 bits, suficientes para representar 256 valores distintos.' },
  { cat: 'Tecnología', q: '¿Qué empresa es dueña de Android?', options: ['Apple', 'Google', 'Samsung', 'Microsoft'], a: 1, why: 'Google compró Android Inc. en 2005 y lo convirtió en el sistema móvil más usado del mundo.' },
  { cat: 'Tecnología', q: '¿Cómo se llamó la red que dio origen a internet?', options: ['ARPANET', 'Ethernet', 'Wi-Fi', 'Intranet'], a: 0, why: 'ARPANET conectó sus primeros ordenadores en 1969, en Estados Unidos.' },
  { cat: 'Tecnología', q: '¿Qué significan las siglas "WWW"?', options: ['World Wide Web', 'Web World Wide', 'Wide Web World', 'World Web Wide'], a: 0, why: 'Tim Berners-Lee la inventó en 1989 en el CERN.' },
  { cat: 'Tecnología', q: '¿Cuál de estos es un sistema de control de versiones?', options: ['Git', 'Docker', 'Linux', 'Nginx'], a: 0, why: 'Git lo creó Linus Torvalds en 2005 para coordinar el desarrollo del kernel de Linux.' },
  { cat: 'Tecnología', q: '¿Quién fue la primera persona en caminar sobre la Luna?', options: ['Buzz Aldrin', 'Neil Armstrong', 'Yuri Gagarin', 'Michael Collins'], a: 1, why: 'Armstrong pisó la Luna el 20 de julio de 1969, seguido por Aldrin.' },

  // ---------- COMIDA ----------
  { cat: 'Comida', q: '¿De qué país es originario el sushi?', options: ['China', 'Japón', 'Corea', 'Tailandia'], a: 1, why: 'El sushi moderno nació en Japón, aunque la técnica de fermentar arroz con pescado llegó desde China.' },
  { cat: 'Comida', q: '¿Qué ingrediente principal lleva el guacamole?', options: ['Tomate', 'Aguacate', 'Pepino', 'Calabacín'], a: 1, why: 'El aguacate es el protagonista; el resto son acompañamientos.' },
  { cat: 'Comida', q: '¿Qué bebida se obtiene al fermentar la uva?', options: ['Cerveza', 'Vino', 'Sidra', 'Sake'], a: 1, why: 'La cerveza sale del cereal y la sidra de la manzana; el vino, de la uva.' },
  { cat: 'Comida', q: '¿Cuál es la especia más cara del mundo por peso?', options: ['El azafrán', 'La vainilla', 'El cardamomo', 'La canela'], a: 0, why: 'Se necesitan unas 150 flores de crocus para conseguir un solo gramo de azafrán.' },
  { cat: 'Comida', q: '¿Qué pasta italiana debe su nombre a los "pequeños gusanos"?', options: ['Vermicelli', 'Fusilli', 'Rigatoni', 'Penne'], a: 0, why: 'Vermicelli significa literalmente "gusanitos" en italiano.' },
  { cat: 'Comida', q: '¿De qué país es típica la paella?', options: ['Italia', 'España', 'Portugal', 'México'], a: 1, why: 'Nació en la Comunidad Valenciana, y la de marisco es solo una de sus muchas variantes.' },
  { cat: 'Comida', q: '¿Qué fruta lleva el mismo nombre que su color en español?', options: ['La manzana', 'La naranja', 'El plátano', 'La fresa'], a: 1, why: 'La naranja dio nombre al color, y no al revés.' },
  { cat: 'Comida', q: '¿Qué país consume más cerveza per cápita?', options: ['Alemania', 'República Checa', 'Irlanda', 'Bélgica'], a: 1, why: 'Los checos beben de media unos 180 litros por persona al año.' },
  { cat: 'Comida', q: '¿Qué chocolate suele tener más cacao?', options: ['El chocolate con leche', 'El chocolate negro del 85%', 'El chocolate blanco', 'El chocolate con avellanas'], a: 1, why: 'El negro del 85% lleva mucha más pasta de cacao y menos azúcar; el blanco no lleva cacao sólido.' },
  { cat: 'Comida', q: '¿Qué legumbre es la base del hummus?', options: ['Los garbanzos', 'Las lentejas', 'Las alubias', 'Los guisantes'], a: 0, why: 'El hummus tradicional es un puré de garbanzos con tahini, limón y aceite de oliva.' },

  // ---------- CUERPO Y SALUD ----------
  { cat: 'Cuerpo humano', q: '¿Cuántos dientes suele tener un adulto, incluidas las muelas del juicio?', options: ['28', '32', '36', '24'], a: 1, why: '32 piezas: 8 incisivos, 4 caninos, 8 premolares y 12 molares.' },
  { cat: 'Cuerpo humano', q: '¿Qué órgano produce la insulina?', options: ['El hígado', 'El páncreas', 'El riñón', 'El estómago'], a: 1, why: 'La producen unas células del páncreas llamadas islotes de Langerhans.' },
  { cat: 'Cuerpo humano', q: '¿Cuántos litros de sangre tiene aproximadamente un adulto?', options: ['1 o 2 litros', '3 o 4 litros', '5 o 6 litros', '7 u 8 litros'], a: 2, why: 'Unos 5 litros, alrededor del 7-8% del peso corporal.' },
  { cat: 'Cuerpo humano', q: '¿Qué vitamina es conocida como ácido ascórbico?', options: ['Vitamina A', 'Vitamina C', 'Vitamina D', 'Vitamina K'], a: 1, why: 'Está en cítricos, pimientos y kiwis, y ayuda a absorber el hierro.' },
  { cat: 'Cuerpo humano', q: '¿Cuál es el órgano más grande del cuerpo humano?', options: ['El hígado', 'La piel', 'Los pulmones', 'El cerebro'], a: 1, why: 'La piel es un órgano de unos 2 metros cuadrados y pesa más que muchos órganos internos.' },
  { cat: 'Cuerpo humano', q: '¿Qué parte del ojo controla la cantidad de luz que entra?', options: ['La córnea', 'El iris', 'La retina', 'El cristalino'], a: 1, why: 'El iris abre o cierra la pupila, como el diafragma de una cámara.' },
  { cat: 'Cuerpo humano', q: '¿Cuántas veces late aproximadamente el corazón en reposo por minuto?', options: ['30-40', '60-100', '120-150', '150-180'], a: 1, why: 'Entre 60 y 100 latidos por minuto es lo habitual en un adulto en reposo.' },
  { cat: 'Cuerpo humano', q: '¿Qué mineral es esencial para los huesos y los dientes?', options: ['El calcio', 'El sodio', 'El potasio', 'El yodo'], a: 0, why: 'El calcio da dureza a los huesos y participa en la contracción muscular.' },

  // ---------- MUNDO ----------
  { cat: 'Mundo', q: '¿Cuál es la capital de Japón?', options: ['Kioto', 'Tokio', 'Osaka', 'Seúl'], a: 1, why: 'Tokio es la ciudad más poblada del mundo, con más de 37 millones de habitantes en su área metropolitana.' },
  { cat: 'Mundo', q: '¿Cuántos continentes hay normalmente reconocidos?', options: ['5', '6', '7', '8'], a: 2, why: 'África, América, Antártida, Asia, Europa y Oceanía… siete.' },
  { cat: 'Mundo', q: '¿En qué país está la Torre Eiffel?', options: ['Italia', 'Francia', 'Bélgica', 'Suiza'], a: 1, why: 'Gustave Eiffel la construyó en París para la Exposición Universal de 1889.' },
  { cat: 'Mundo', q: '¿Qué moneda se usa en Reino Unido?', options: ['El euro', 'La libra esterlina', 'La corona', 'El dólar'], a: 1, why: 'Reino Unido nunca adoptó el euro; su moneda es la libra esterlina (£).' },
  { cat: 'Mundo', q: '¿Cuál es el río más largo de la península ibérica?', options: ['El Duero', 'El Tajo', 'El Ebro', 'El Guadalquivir'], a: 1, why: 'El Tajo mide unos 1.007 km: nace en Teruel y desemboca en Lisboa.' },
  { cat: 'Mundo', q: '¿Cuál es el país más extenso del mundo?', options: ['Rusia', 'Canadá', 'China', 'Estados Unidos'], a: 0, why: 'Rusia ocupa unos 17 millones de km², más del 11% de las tierras emergidas.' },
  { cat: 'Mundo', q: '¿Qué ciudad es famosa por sus canales y góndolas?', options: ['Venecia', 'Ámsterdam', 'Brujas', 'Estocolmo'], a: 0, why: 'Las góndolas son el símbolo de Venecia desde hace siglos.' },
  { cat: 'Mundo', q: '¿En qué país se celebraron los primeros Juegos Olímpicos de la Antigüedad?', options: ['Italia', 'Grecia', 'Egipto', 'Turquía'], a: 1, why: 'Se celebraban en Olimpia, en honor a Zeus, desde el siglo VIII a. C.' },

  // ---------- AMPLIACIÓN ----------
  { cat: 'Ciencia', q: '¿Cuál es el planeta más caliente del sistema solar?', options: ['Mercurio', 'Venus', 'Marte', 'Júpiter'], a: 1, why: 'Venus roza los 465 °C por su efecto invernadero desbocado, aunque Mercurio esté más cerca del Sol.' },
  { cat: 'Música', q: '¿Cuántas cuerdas tiene un violín?', options: ['3', '4', '5', '6'], a: 1, why: 'Cuatro cuerdas: sol, re, la y mi.' },
  { cat: 'Animales', q: '¿Cuál es el animal más rápido del mundo en picado?', options: ['El guepardo', 'El halcón peregrino', 'El vencejo', 'El pez vela'], a: 1, why: 'El halcón peregrino supera los 300 km/h en picado.' },
  { cat: 'Cuerpo humano', q: '¿Cuántos huesos tiene un adulto?', options: ['186', '206', '226', '246'], a: 1, why: 'De bebés tenemos unos 300; algunos se fusionan hasta quedar 206.' },
  { cat: 'Mundo', q: '¿Cuál es el océano más grande?', options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], a: 2, why: 'El Pacífico cubre más superficie que todos los continentes juntos.' },
  { cat: 'Arte', q: '¿Quién pintó «La noche estrellada»?', options: ['Monet', 'Van Gogh', 'Picasso', 'Dalí'], a: 1, why: 'Vincent van Gogh la pintó en 1889 mientras estaba en un sanatorio de Saint-Rémy.' },
  { cat: 'Mundo', q: '¿Qué país tiene forma de bota?', options: ['Grecia', 'Italia', 'Portugal', 'Croacia'], a: 1, why: 'La península itálica se parece a una bota con tacón y puntera.' },
  { cat: 'Ciencia', q: '¿Qué gas hay en mayor proporción en la atmósfera?', options: ['Oxígeno', 'Nitrógeno', 'Dióxido de carbono', 'Argón'], a: 1, why: 'El nitrógeno supone cerca del 78% del aire; el oxígeno, un 21%.' },
  { cat: 'Ciencia', q: '¿Cuántos colores suele decirse que tiene el arcoíris?', options: ['5', '6', '7', '9'], a: 2, why: 'Rojo, naranja, amarillo, verde, azul, añil y violeta.' },
  { cat: 'Mundo', q: '¿Cuál es la montaña más alta del mundo sobre el nivel del mar?', options: ['K2', 'Everest', 'Kilimanjaro', 'Aconcagua'], a: 1, why: 'El Everest mide 8.849 metros, aunque el Mauna Kea es más alto desde su base oceánica.' },
  { cat: 'Cine', q: '¿En qué año se estrenó la primera película de Star Wars?', options: ['1971', '1977', '1983', '1990'], a: 1, why: '«Una nueva esperanza» llegó a los cines en 1977.' },
  { cat: 'Ciencia', q: '¿Qué aparato mide los terremotos?', options: ['Barómetro', 'Sismógrafo', 'Anemómetro', 'Termómetro'], a: 1, why: 'El sismógrafo registra las vibraciones del suelo en un sismograma.' },
  { cat: 'Animales', q: '¿Cuál es el animal terrestre más grande?', options: ['El rinoceronte', 'El elefante africano', 'La jirafa', 'El hipopótamo'], a: 1, why: 'El elefante africano puede superar las 6 toneladas de peso.' },
  { cat: 'Lógica', q: '¿Cuántos minutos tiene una semana completa?', options: ['7.200', '10.080', '12.600', '14.400'], a: 1, why: '7 días × 24 horas × 60 minutos = 10.080 minutos.' },

  // ---------- HISTORIA DE ESPAÑA ----------
  { cat: 'Historia de España', q: '¿En qué año se aprobó la Constitución española que sigue vigente?', options: ['1975', '1978', '1981', '1986'], a: 1, why: 'Se aprobó en referéndum el 6 de diciembre de 1978.' },
  { cat: 'Historia de España', q: '¿Qué reyes conquistaron Granada en 1492?', options: ['Los Reyes Católicos', 'Los Austrias', 'Los Borbones', 'Alfonso X y su corte'], a: 0, why: 'Isabel de Castilla y Fernando de Aragón pusieron fin a ocho siglos de presencia musulmana en la península.' },
  { cat: 'Historia de España', q: '¿Qué batalla de 1212 enfrentó a los reinos cristianos con los almohades?', options: ['Las Navas de Tolosa', 'Covadonga', 'Bailén', 'Sagunto'], a: 0, why: 'La victoria cristiana abrió el avance hacia el sur de la península.' },
  { cat: 'Historia de España', q: '¿Quién fue el primer rey Borbón de España?', options: ['Carlos III', 'Felipe V', 'Fernando VII', 'Carlos II'], a: 1, why: 'Felipe V reinó desde 1700 tras la Guerra de Sucesión.' },
  { cat: 'Historia de España', q: '¿En qué año entró España en la Comunidad Económica Europea?', options: ['1978', '1982', '1986', '1992'], a: 2, why: 'El 1 de enero de 1986, junto a Portugal.' },
  { cat: 'Historia de España', q: '¿Qué rey mandó construir la Armada Invencible?', options: ['Carlos V', 'Felipe II', 'Felipe IV', 'Carlos II'], a: 1, why: 'La flota fracasó en 1588 frente a Inglaterra.' },
  { cat: 'Historia de España', q: '¿En qué año comenzó la Guerra Civil española?', options: ['1931', '1934', '1936', '1939'], a: 2, why: 'El conflicto empezó en julio de 1936 y terminó en abril de 1939.' },
  { cat: 'Historia de España', q: '¿Qué tratado de 1494 repartió el mundo entre España y Portugal?', options: ['Tratado de Utrecht', 'Tratado de Tordesillas', 'Tratado de Madrid', 'Tratado de Cateau-Cambrésis'], a: 1, why: 'Fijó una línea de demarcación en el Atlántico.' },
  { cat: 'Historia de España', q: '¿Qué ciudad resistió a Roma durante años y cayó en el 133 a. C.?', options: ['Numancia', 'Sagunto', 'Cartago Nova', 'Tarraco'], a: 0, why: 'Numancia se convirtió en símbolo de resistencia.' },
  { cat: 'Historia de España', q: '¿Qué militar español defendió Cartagena de Indias en 1741?', options: ['Blas de Lezo', 'Hernán Cortés', 'Álvaro de Bazán', 'Pedro de Valdivia'], a: 0, why: 'Conocido como "mediohombre", venció a una flota inglesa muy superior.' },
  { cat: 'Historia de España', q: '¿Quién fue Agustina de Aragón?', options: ['Una heroína de los Sitios de Zaragoza', 'Una reina de Castilla', 'Una pintora del Siglo de Oro', 'Una exploradora del Pacífico'], a: 0, why: 'La leyenda la recuerda disparando un cañón durante la Guerra de la Independencia.' },
  { cat: 'Historia de España', q: '¿En qué año se proclamó la Segunda República?', options: ['1923', '1931', '1936', '1939'], a: 1, why: 'Se proclamó el 14 de abril de 1931.' },
  { cat: 'Historia de España', q: '¿Qué rey abdicó en España en 2014?', options: ['Juan Carlos I', 'Alfonso XIII', 'Felipe V', 'Carlos II'], a: 0, why: 'Su hijo Felipe VI le sucedió en el trono.' },
  { cat: 'Historia de España', q: '¿Dónde nació el emperador Carlos V?', options: ['Gante', 'Madrid', 'Toledo', 'Viena'], a: 0, why: 'Nació en Gante en 1500 y llegó a España siendo joven.' },
  { cat: 'Historia de España', q: '¿Qué levantamiento de 1808 dio inicio a la Guerra de la Independencia?', options: ['El 2 de mayo', 'El 19 de marzo', 'La Gloriosa', 'La Semana Trágica'], a: 0, why: 'El levantamiento de Madrid se inmortalizó en el cuadro de Goya.' },
  { cat: 'Historia de España', q: '¿En qué año se firmó el Tratado de Utrecht?', options: ['1648', '1713', '1789', '1815'], a: 1, why: 'Puso fin a la Guerra de Sucesión española.' },
  { cat: 'Historia de España', q: '¿Qué reina de Castilla fue madre de Juana la Loca?', options: ['Isabel la Católica', 'Juana de Castilla', 'Urraca I', 'Isabel II'], a: 0, why: 'Isabel I de Castilla casó a sus hijos con las casas reales europeas.' },
  { cat: 'Historia de España', q: '¿Cómo se llama la guerra de 1808 a 1814 contra las tropas de Napoleón?', options: ['Guerra de la Independencia', 'Guerra de los Treinta Años', 'Guerra de Sucesión', 'Guerra de África'], a: 0, why: 'También se conoce como Guerra Peninsular.' },
  { cat: 'Historia de España', q: '¿Qué tribunal religioso se creó en 1478?', options: ['El Tribunal de la Inquisición', 'El Consejo de Castilla', 'La Santa Hermandad', 'El Consejo de Indias'], a: 0, why: 'Los Reyes Católicos obtuvieron del papa su creación.' },
  { cat: 'Historia de España', q: '¿Qué rey es conocido como "el Sabio" y mandó escribir las Partidas?', options: ['Alfonso X', 'Alfonso VIII', 'Sancho IV', 'Fernando III'], a: 0, why: 'Alfonso X de Castilla impulsó la Escuela de Traductores de Toledo.' },

  // ---------- GEOGRAFÍA DE ESPAÑA ----------
  { cat: 'Geografía de España', q: '¿Cuál es el pico más alto de España?', options: ['Mulhacén', 'Aneto', 'Teide', 'Picos de Europa'], a: 2, why: 'El Teide, en Tenerife, mide 3.718 metros sobre el nivel del mar.' },
  { cat: 'Geografía de España', q: '¿Qué río pasa por Zaragoza?', options: ['Ebro', 'Tajo', 'Duero', 'Guadalquivir'], a: 0, why: 'El Ebro atraviesa la ciudad de oeste a este.' },
  { cat: 'Geografía de España', q: '¿Cuál es el río más caudaloso de España?', options: ['Ebro', 'Tajo', 'Duero', 'Miño'], a: 0, why: 'El Ebro vierte al Mediterráneo un caudal medio muy superior al de los demás.' },
  { cat: 'Geografía de España', q: '¿Qué comunidad autónoma tiene nueve provincias?', options: ['Andalucía', 'Castilla y León', 'Castilla-La Mancha', 'Aragón'], a: 1, why: 'Es la comunidad con más provincias de España.' },
  { cat: 'Geografía de España', q: '¿Cuál es la capital de Extremadura?', options: ['Cáceres', 'Badajoz', 'Mérida', 'Trujillo'], a: 2, why: 'Mérida conserva uno de los conjuntos romanos más importantes de Europa.' },
  { cat: 'Geografía de España', q: '¿Cuál es la capital de Castilla-La Mancha?', options: ['Albacete', 'Toledo', 'Cuenca', 'Ciudad Real'], a: 1, why: 'Toledo es además Patrimonio de la Humanidad.' },
  { cat: 'Geografía de España', q: '¿Cuántas comunidades autónomas hay en España?', options: ['15', '16', '17', '19'], a: 2, why: 'Además existen dos ciudades autónomas: Ceuta y Melilla.' },
  { cat: 'Geografía de España', q: '¿Qué mar baña la costa de Valencia?', options: ['Mediterráneo', 'Cantábrico', 'Atlántico', 'Negro'], a: 0, why: 'Todo el levante español mira al Mediterráneo.' },
  { cat: 'Geografía de España', q: '¿Qué archipiélago forman Tenerife y Gran Canaria?', options: ['Baleares', 'Canarias', 'Azores', 'Madeira'], a: 1, why: 'Las Canarias están formadas por ocho islas principales.' },
  { cat: 'Geografía de España', q: '¿En qué provincia está el parque nacional de Doñana?', options: ['Cádiz', 'Huelva', 'Sevilla', 'Málaga'], a: 1, why: 'Doñana se extiende por la desembocadura del Guadalquivir, sobre todo en Huelva.' },
  { cat: 'Geografía de España', q: '¿En qué provincia está el desierto de Tabernas?', options: ['Almería', 'Murcia', 'Granada', 'Alicante'], a: 0, why: 'Ha sido escenario de muchos spaghetti westerns.' },
  { cat: 'Geografía de España', q: '¿Qué cordillera separa España de Francia?', options: ['Pirineos', 'Sistema Central', 'Bética', 'Cantábrica'], a: 0, why: 'Andorra queda encajada entre sus valles.' },
  { cat: 'Geografía de España', q: '¿Cuál es la isla más grande de España?', options: ['Tenerife', 'Mallorca', 'Gran Canaria', 'Ibiza'], a: 1, why: 'Mallorca es la mayor de las Baleares.' },
  { cat: 'Geografía de España', q: '¿Qué ciudad andaluza es la más meridional de la península?', options: ['Tarifa', 'Cádiz', 'Algeciras', 'Málaga'], a: 0, why: 'Desde Tarifa se ve África en días despejados.' },
  { cat: 'Geografía de España', q: '¿Cuál es la capital de Galicia?', options: ['Vigo', 'A Coruña', 'Santiago de Compostela', 'Lugo'], a: 2, why: 'Santiago es también final del Camino de Santiago.' },
  { cat: 'Geografía de España', q: '¿Qué río atraviesa Sevilla?', options: ['Guadalquivir', 'Guadiana', 'Genil', 'Tinto'], a: 0, why: 'Sevilla fue puerto de Indias gracias a su río navegable.' },
  { cat: 'Geografía de España', q: '¿Cuál es la capital de Cantabria?', options: ['Santander', 'Torrelavega', 'Laredo', 'Comillas'], a: 0, why: 'Santander es una ciudad costera con playas famosas como El Sardinero.' },
  { cat: 'Geografía de España', q: '¿Cuál es la montaña más alta de la península ibérica?', options: ['Mulhacén', 'Aneto', 'Almanzor', 'Monte Perdido'], a: 0, why: 'El Mulhacén, en Sierra Nevada, alcanza los 3.479 metros.' },
  { cat: 'Geografía de España', q: '¿Qué capital de provincia es la más alta sobre el nivel del mar?', options: ['Ávila', 'Soria', 'Teruel', 'Cuenca'], a: 0, why: 'Ávila está a unos 1.130 metros de altitud.' },
  { cat: 'Geografía de España', q: '¿Cuál es la isla balear más famosa por su vida nocturna?', options: ['Ibiza', 'Menorca', 'Formentera', 'Cabrera'], a: 0, why: 'Ibiza es un destino mundial de música electrónica.' },

  // ---------- GASTRONOMÍA ----------
  { cat: 'Gastronomía', q: '¿Qué ingredientes lleva una tortilla española clásica?', options: ['Huevo y patata', 'Huevo y arroz', 'Patata y queso', 'Huevo y tomate'], a: 0, why: 'La cebolla es el gran debate nacional.' },
  { cat: 'Gastronomía', q: '¿De qué ciudad es típica la paella?', options: ['Valencia', 'Sevilla', 'Bilbao', 'Murcia'], a: 0, why: 'La paella valenciana lleva arroz, pollo, conejo y garrofón.' },
  { cat: 'Gastronomía', q: '¿Qué sopa fría es típica de Córdoba?', options: ['Salmorejo', 'Gazpacho manchego', 'Ajoblanco', 'Sopa de ajo'], a: 0, why: 'Se hace con tomate, pan, aceite, ajo y vinagre, y se corona con huevo y jamón.' },
  { cat: 'Gastronomía', q: '¿Qué embutido es el más famoso de la gastronomía española?', options: ['Jamón ibérico', 'Salami', 'Mortadela', 'Chorizo de Pavo'], a: 0, why: 'El jamón ibérico de bellota es uno de los productos más valorados del mundo.' },
  { cat: 'Gastronomía', q: '¿Con qué se suelen comer los churros?', options: ['Chocolate', 'Gazpacho', 'Sangría', 'Queso'], a: 0, why: 'El desayuno clásico de churros con chocolate es todo un ritual.' },
  { cat: 'Gastronomía', q: '¿Qué plato gallego lleva pulpo y pimentón?', options: ['Pulpo a la gallega', 'Fabada', 'Callos', 'Pote'], a: 0, why: 'Se sirve sobre patata cocida y con aceite de oliva y pimentón.' },
  { cat: 'Gastronomía', q: '¿De qué comunidad es típica la fabada?', options: ['Asturias', 'Galicia', 'Cantabria', 'País Vasco'], a: 0, why: 'Lleva fabes, chorizo, morcilla y panceta.' },
  { cat: 'Gastronomía', q: '¿Qué tapa lleva patata, huevo y mayonesa?', options: ['Ensaladilla rusa', 'Patatas bravas', 'Pimientos de Padrón', 'Croquetas'], a: 0, why: 'A pesar del nombre, se ha hecho un clásico de los bares españoles.' },
  { cat: 'Gastronomía', q: '¿Qué bebida se prepara con vino y fruta?', options: ['Sangría', 'Horchata', 'Cava', 'Vermut'], a: 0, why: 'Es un clásico del verano español.' },
  { cat: 'Gastronomía', q: '¿Qué postre es típico en Navidad en España?', options: ['Turrón', 'Torrijas', 'Buñuelos de calabaza', 'Leche frita'], a: 0, why: 'El turrón de Jijona y el de Alicante son los más conocidos.' },
  { cat: 'Gastronomía', q: '¿Qué plato manchego lleva tomate, pimiento y calabacín?', options: ['Pisto', 'Gazpacho', 'Migas', 'Atascaburras'], a: 0, why: 'El pisto manchego se sirve con huevo o como guarnición.' },
  { cat: 'Gastronomía', q: '¿Qué plato vasco lleva bacalao, aceite y ajo?', options: ['Bacalao al pil-pil', 'Marmitako', 'Txangurro', 'Porrusalda'], a: 0, why: 'La emulsión del aceite con la gelatina del bacalao da su salsa característica.' },
  { cat: 'Gastronomía', q: '¿Qué dulce se come típicamente en Semana Santa?', options: ['Torrijas', 'Turrón', 'Roscón', 'Polvorones'], a: 0, why: 'Se hacen con pan, leche, huevo, azúcar y canela.' },
  { cat: 'Gastronomía', q: '¿En qué comunidad se produce el vino de Rioja?', options: ['La Rioja', 'Castilla-La Mancha', 'Cataluña', 'Galicia'], a: 0, why: 'La DOCa Rioja también se extiende por parte de Álava y Navarra.' },
  { cat: 'Gastronomía', q: '¿Cómo se llama la ración pequeña que se sirve con la bebida en un bar?', options: ['Tapa', 'Ración', 'Menú', 'Pincho'], a: 0, why: 'La tapa es una seña de identidad de la hostelería española.' },
  { cat: 'Gastronomía', q: '¿Qué plato de cuchara lleva garbanzos, morcilla y chorizo?', options: ['Cocido madrileño', 'Fabada', 'Lentejas', 'Callos'], a: 0, why: 'Se sirve en varios vuelcos: sopa, legumbres y carnes.' },

  // ---------- FIESTAS Y TRADICIONES ----------
  { cat: 'Fiestas', q: '¿En qué ciudad se celebran las Fallas?', options: ['Valencia', 'Sevilla', 'Zaragoza', 'Murcia'], a: 0, why: 'Cada marzo se plantan y se queman monumentos falleros.' },
  { cat: 'Fiestas', q: '¿Qué fiesta de Pamplona incluye el encierro?', options: ['San Fermín', 'La Pilarica', 'La Tamborrada', 'El Rocío'], a: 0, why: 'Se celebra del 6 al 14 de julio.' },
  { cat: 'Fiestas', q: '¿En qué ciudad es famosa la Feria de Abril?', options: ['Sevilla', 'Córdoba', 'Granada', 'Jerez'], a: 0, why: 'Casetas, farolillos y sevillanas durante una semana.' },
  { cat: 'Fiestas', q: '¿En qué pueblo se celebra La Tomatina?', options: ['Buñol', 'Xàtiva', 'Sagunto', 'Alzira'], a: 0, why: 'Se celebra el último miércoles de agosto en Buñol (Valencia).' },
  { cat: 'Fiestas', q: '¿Qué carnaval es famoso por sus chirigotas?', options: ['Cádiz', 'Santa Cruz de Tenerife', 'Sitges', 'Badajoz'], a: 0, why: 'El Carnaval de Cádiz es Fiesta de Interés Turístico Internacional.' },
  { cat: 'Fiestas', q: '¿Qué fiesta se celebra la noche del 23 al 24 de junio con hogueras?', options: ['San Juan', 'San Fermín', 'Todos los Santos', 'La Mercè'], a: 0, why: 'La noche de San Juan marca la llegada del verano.' },
  { cat: 'Fiestas', q: '¿Qué se toma en Nochevieja al ritmo de las campanadas?', options: ['Doce uvas', 'Doce bombones', 'Doce vasos de cava', 'Doce aceitunas'], a: 0, why: 'Una uva por cada campanada para empezar el año con suerte.' },
  { cat: 'Fiestas', q: '¿Qué romería lleva a miles de personas hasta la aldea de El Rocío?', options: ['La Romería del Rocío', 'La Romería de San Andrés', 'La Romería del Pilar', 'La Romería de la Virgen de la Cabeza'], a: 0, why: 'Se celebra en Almonte (Huelva) alrededor de Pentecostés.' },
  { cat: 'Fiestas', q: '¿Qué fiesta de San Sebastián se celebra en enero?', options: ['La Tamborrada', 'La Semana Grande', 'La Regata', 'El Carnaval'], a: 0, why: 'Miles de tambores recorren la ciudad el 20 de enero.' },
  { cat: 'Fiestas', q: '¿Qué ciudad celebra sus fiestas del Pilar en octubre?', options: ['Zaragoza', 'Teruel', 'Huesca', 'Logroño'], a: 0, why: 'El 12 de octubre se celebra la Virgen del Pilar.' },
  { cat: 'Fiestas', q: '¿Qué concurso se celebra en mayo en Córdoba con flores y patios?', options: ['Los Patios de Córdoba', 'La Feria del Libro', 'La Vendimia', 'El Concurso de Sevillanas'], a: 0, why: 'Los vecinos abren sus patios engalanados al público.' },
  { cat: 'Fiestas', q: '¿Cómo se llaman las torres humanas típicas de Cataluña?', options: ['Castells', 'Muixerangas', 'Fallas', 'Gigantes'], a: 0, why: 'Los castellers levantan torres humanas de hasta diez pisos.' },

  // ---------- ARTE Y LITERATURA ESPAÑOLA ----------
  { cat: 'Arte', q: '¿Quién pintó "Las Meninas"?', options: ['Velázquez', 'Goya', 'El Greco', 'Murillo'], a: 0, why: 'La obra se expone en el Museo del Prado.' },
  { cat: 'Arte', q: '¿Quién pintó "Los fusilamientos del 3 de mayo"?', options: ['Goya', 'Velázquez', 'Picasso', 'Sorolla'], a: 0, why: 'Goya retrató la represión de las tropas napoleónicas en Madrid.' },
  { cat: 'Arte', q: '¿Quién pintó el "Guernica"?', options: ['Picasso', 'Dalí', 'Miró', 'Juan Gris'], a: 0, why: 'Lo pintó en 1937 como denuncia del bombardeo de la villa vasca.' },
  { cat: 'Arte', q: '¿De qué ciudad era Salvador Dalí?', options: ['Figueres', 'Barcelona', 'Madrid', 'Valencia'], a: 0, why: 'Su museo teatral está en Figueres.' },
  { cat: 'Literatura', q: '¿Quién escribió "La casa de Bernarda Alba"?', options: ['Federico García Lorca', 'Antonio Machado', 'Rafael Alberti', 'Miguel Hernández'], a: 0, why: 'Lorca la terminó en 1936, poco antes de morir.' },
  { cat: 'Literatura', q: '¿Quién escribió "Campos de Castilla"?', options: ['Antonio Machado', 'Juan Ramón Jiménez', 'Bécquer', 'Unamuno'], a: 0, why: 'Publicada en 1912, incluye poemas como "A un olmo seco".' },
  { cat: 'Literatura', q: '¿Quién escribió "Rimas y leyendas"?', options: ['Gustavo Adolfo Bécquer', 'Espronceda', 'Zorrilla', 'Rosalía de Castro'], a: 0, why: 'Bécquer es una figura clave del Romanticismo español.' },
  { cat: 'Literatura', q: '¿Quién escribió "La Regenta"?', options: ['Leopoldo Alas "Clarín"', 'Benito Pérez Galdós', 'Emilia Pardo Bazán', 'Pérez de Ayala'], a: 0, why: 'Retrata la sociedad de Vetusta, trasunto de Oviedo.' },
  { cat: 'Literatura', q: '¿Quién escribió "Fortunata y Jacinta"?', options: ['Benito Pérez Galdós', 'Clarín', 'Valera', 'Pereda'], a: 0, why: 'Es una de las grandes novelas del realismo español.' },
  { cat: 'Literatura', q: '¿Qué filósofa española ganó el Premio Cervantes en 1988?', options: ['María Zambrano', 'Rosa Chacel', 'Carmen Martín Gaite', 'Ana María Matute'], a: 0, why: 'Fue la primera mujer en recibir el galardón.' },
  { cat: 'Literatura', q: '¿Quién escribió "El camino"?', options: ['Miguel Delibes', 'Camilo José Cela', 'Gonzalo Torrente Ballester', 'Ignacio Aldecoa'], a: 0, why: 'Delibes retrata la España rural a través de la mirada de un niño.' },
  { cat: 'Arte', q: '¿Qué arquitecto diseñó la Sagrada Familia?', options: ['Antoni Gaudí', 'Santiago Calatrava', 'Ricardo Bofill', 'Norman Foster'], a: 0, why: 'Gaudí dedicó buena parte de su vida al templo barcelonés.' },

  // ---------- CINE, TELEVISIÓN Y MÚSICA ----------
  { cat: 'Cine', q: '¿En qué museo de Madrid se expone el "Guernica"?', options: ['Museo Reina Sofía', 'Museo del Prado', 'Thyssen', 'Museo Arqueológico'], a: 0, why: 'Llegó a España en 1981, tras la muerte de Franco.' },
  { cat: 'Cine', q: '¿Qué director español dirigió "Todo sobre mi madre"?', options: ['Pedro Almodóvar', 'Alejandro Amenábar', 'Julio Medem', 'Bigas Luna'], a: 0, why: 'Ganó el Óscar a Mejor Película de Habla No Inglesa en 2000.' },
  { cat: 'Cine', q: '¿Qué actor español interpreta a Torrente?', options: ['Santiago Segura', 'Antonio de la Torre', 'Javier Gutiérrez', 'Luis Tosar'], a: 0, why: 'Segura dirigió y protagonizó la saga desde 1998.' },
  { cat: 'Cine y TV', q: '¿Qué serie española gira en torno al atraco a la Fábrica de Moneda y Timbre?', options: ['La Casa de Papel', 'Élite', 'Vis a Vis', 'Narcos'], a: 0, why: 'El Profesor planea el golpe con nombres de ciudades.' },
  { cat: 'Cine', q: '¿Qué actor español ganó un Óscar por "No es país para viejos"?', options: ['Javier Bardem', 'Antonio Banderas', 'Javier Cámara', 'Eduard Fernández'], a: 0, why: 'Ganó el Óscar a Mejor Actor de Reparto en 2008.' },
  { cat: 'Cine', q: '¿Qué actriz española ganó un Óscar por "Vicky Cristina Barcelona"?', options: ['Penélope Cruz', 'Maribel Verdú', 'Inma Cuesta', 'Blanca Suárez'], a: 0, why: 'Ganó el Óscar a Mejor Actriz de Reparto en 2009.' },
  { cat: 'Cine', q: '¿Qué director aragonés dirigió "El día de la bestia"?', options: ['Álex de la Iglesia', 'Rodrigo Sorogoyen', 'Paco Plaza', 'Jaume Balagueró'], a: 0, why: 'La película ganó seis premios Goya en 1996.' },
  { cat: 'Cine y TV', q: '¿En qué serie vivían los vecinos de Desengaño 21?', options: ['Aquí no hay quien viva', 'La que se avecina', 'Siete Vidas', 'Camera Café'], a: 0, why: 'La comunidad de vecinos más famosa de la tele española.' },
  { cat: 'Cine y TV', q: '¿Qué humorista popularizó el "¡Quietorl!" y el "¡Has dicho...!"?', options: ['Chiquito de la Calzada', 'Eugenio', 'Martes y Trece', 'El Tricicle'], a: 0, why: 'Su estilo único lo convirtió en un icono de la televisión de los 90.' },
  { cat: 'Cine y TV', q: '¿Qué serie española narra la historia de una familia desde los años 60?', options: ['Cuéntame cómo pasó', 'El Ministerio del Tiempo', 'Isabel', 'Amar es para siempre'], a: 0, why: 'Los Alcántara se han convertido en la familia más longeva de la tele.' },
  { cat: 'Cine y TV', q: '¿Qué talent show español lanzó a David Bisbal y Rosa López?', options: ['Operación Triunfo', 'La Voz', 'Factor X', 'Tu cara me suena'], a: 0, why: 'La primera edición se emitió en 2001.' },
  { cat: 'Cine', q: '¿Qué actor español protagonizó "La máscara del Zorro" y "Philadelphia"?', options: ['Antonio Banderas', 'Javier Bardem', 'Jordi Mollà', 'Óscar Jaenada'], a: 0, why: 'Banderas dio el salto a Hollywood en los años 90.' },
  { cat: 'Música', q: '¿Qué cantaor es una leyenda del flamenco?', options: ['Camarón de la Isla', 'Paco de Lucía', 'Tomate', 'Rancapino'], a: 0, why: 'Revolucionó el flamenco antes de morir en 1992.' },
  { cat: 'Música', q: '¿Qué grupo español cantaba "Hijo de la Luna"?', options: ['Mecano', 'Radio Futura', 'Hombres G', 'Nacha Pop'], a: 0, why: 'El tema formaba parte de "Descanso dominical" (1988).' },
  { cat: 'Música', q: '¿Qué artista española es conocida como "la más grande"?', options: ['Rocío Jurado', 'Isabel Pantoja', 'Lola Flores', 'Rocío Dúrcal'], a: 0, why: 'Su voz y su presencia sobre el escenario marcaron una época.' },
  { cat: 'Música', q: '¿Quién popularizó "La Macarena"?', options: ['Los del Río', 'Los Ronaldos', 'La Orquesta Mondragón', 'Amaral'], a: 0, why: 'El dúo sevillano convirtió el tema en un fenómeno mundial en 1996.' },
  { cat: 'Música', q: '¿Qué artista catalana canta "Despechá"?', options: ['Rosalía', 'Aitana', 'Bad Gyal', 'Lola Indigo'], a: 0, why: 'El tema forma parte de "Motomami +".' },
  { cat: 'Música', q: '¿Qué cantautor compuso "Mediterráneo"?', options: ['Joan Manuel Serrat', 'Víctor Manuel', 'Joan Baez', 'Paco Ibáñez'], a: 0, why: 'Es uno de los himnos de la canción de autor en español.' },
  { cat: 'Música', q: '¿Qué grupo español de los 80 cantaba "La chica de ayer"?', options: ['Nacha Pop', 'Alaska y Dinarama', 'Gabinete Caligari', 'Los Secretos'], a: 0, why: 'Antonio Vega firmó uno de los grandes himnos de la Movida.' },
  { cat: 'Música', q: '¿Qué canción de Quevedo y Bizarrap fue un fenómeno mundial?', options: ['Quédate', 'Columbia', 'Cayó la noche', 'Bzrp Music Sessions'], a: 0, why: 'La sesión se convirtió en la canción más escuchada del verano de 2022.' },

  // ---------- DEPORTE ESPAÑOL ----------
  { cat: 'Deporte', q: '¿En qué año ganó España su primer Mundial de fútbol?', options: ['2008', '2010', '2012', '2014'], a: 1, why: 'La Roja venció a Países Bajos 1-0 en la final de Sudáfrica.' },
  { cat: 'Deporte', q: '¿Quién marcó el gol de la final del Mundial de 2010?', options: ['Andrés Iniesta', 'David Villa', 'Fernando Torres', 'Xavi Hernández'], a: 0, why: 'Marcó en la prórroga, en el minuto 116.' },
  { cat: 'Deporte', q: '¿Cuántos Roland Garros ganó Rafa Nadal?', options: ['10', '12', '14', '16'], a: 2, why: 'Nadal es el jugador con más títulos en un mismo Grand Slam.' },
  { cat: 'Deporte', q: '¿Qué selección ganó la Eurocopa de 2008?', options: ['España', 'Alemania', 'Italia', 'Portugal'], a: 0, why: 'Fernando Torres marcó el único gol de la final ante Alemania.' },
  { cat: 'Deporte', q: '¿Qué ciclista español ganó cinco Tours de Francia consecutivos?', options: ['Miguel Indurain', 'Alberto Contador', 'Carlos Sastre', 'Alejandro Valverde'], a: 0, why: 'Indurain dominó el Tour entre 1991 y 1995.' },
  { cat: 'Deporte', q: '¿Qué español ganó dos anillos de la NBA con Los Angeles Lakers?', options: ['Pau Gasol', 'Rudy Fernández', 'José Manuel Calderón', 'Juancho Hernangómez'], a: 0, why: 'Ganó los títulos de 2009 y 2010.' },
  { cat: 'Deporte', q: '¿En qué deporte destacó Carolina Marín?', options: ['Bádminton', 'Tenis', 'Natación', 'Gimnasia'], a: 0, why: 'Fue campeona olímpica y varias veces campeona del mundo.' },
  { cat: 'Deporte', q: '¿Qué club español ha ganado más Copas de Europa de fútbol?', options: ['Real Madrid', 'Barcelona', 'Atlético de Madrid', 'Valencia'], a: 0, why: 'El Real Madrid lidera el palmarés con amplia diferencia.' },

  // ---------- EXPRESIONES ESPAÑOLAS ----------
  { cat: 'Expresiones', q: '¿Qué significa "hacerse el sueco"?', options: ['Fingir no enterarse', 'Viajar a Suecia', 'Ser muy educado', 'Hablar otro idioma'], a: 0, why: 'Se usa cuando alguien aparenta no entender para esquivar algo.' },
  { cat: 'Expresiones', q: '¿Qué significa "estar en las nubes"?', options: ['Estar distraído', 'Volar en avión', 'Soñar despierto con viajes', 'Estar muy alto'], a: 0, why: 'Es sinónimo de no estar atento a lo que ocurre.' },
  { cat: 'Expresiones', q: '¿Qué significa "montar un pollo"?', options: ['Armar un escándalo', 'Cocinar un pollo', 'Abrir un negocio', 'Hacer una fiesta'], a: 0, why: 'Se dice cuando alguien se enfada y monta una bronca.' },
  { cat: 'Expresiones', q: '¿Qué significa "tomar el pelo" a alguien?', options: ['Bromear con esa persona', 'Cortarle el pelo', 'Enfadarse con ella', 'Ignorarla'], a: 0, why: 'Es una de las expresiones más típicas del castellano.' },
  { cat: 'Expresiones', q: '¿Qué significa "quedarse en blanco"?', options: ['No recordar nada', 'Ponerse pálido', 'Ver nevar', 'No entender un chiste'], a: 0, why: 'Se usa sobre todo en exámenes y discursos.' },
  { cat: 'Naturaleza', q: '¿Qué felino en peligro de extinción vive en Doñana?', options: ['El lince ibérico', 'El tigre de Bengala', 'El puma', 'El leopardo'], a: 0, why: 'Los programas de conservación han recuperado parte de su población.' },
  { cat: 'Naturaleza', q: '¿En qué isla canaria entró en erupción un volcán en 2021?', options: ['La Palma', 'Tenerife', 'Lanzarote', 'Fuerteventura'], a: 0, why: 'La erupción del Tajogaite duró casi tres meses.' },
  { cat: 'Naturaleza', q: '¿Cuál es el único primate que vive en libertad en Europa?', options: ['El macaco de Gibraltar', 'El chimpancé', 'El lémur', 'El orangután'], a: 0, why: 'Vive en el Peñón de Gibraltar y está protegido.' }
];

// ---------- ¿QUIÉN ES MÁS...? ----------
export const QUIEN = [
  // suave
  { level: 'suave', text: 'llegar tarde a su propia boda?' },
  { level: 'suave', text: 'hacerse amigo de un desconocido en la cola del baño?' },
  { level: 'suave', text: 'reírse en el momento más inoportuno posible?' },
  { level: 'suave', text: 'perderse en una ciudad en la que vive desde siempre?' },
  { level: 'suave', text: 'empezar a bailar antes de que suene la música?' },
  { level: 'suave', text: 'contar un secreto que le acaban de pedir guardar?' },
  { level: 'suave', text: 'quedarse dormido en mitad de una película?' },
  { level: 'suave', text: 'ganar un concurso de preguntas y no decírselo a nadie?' },
  { level: 'suave', text: 'gastarse el sueldo entero en una idea absurda?' },
  { level: 'suave', text: 'acabar llorando con un anuncio de la tele?' },
  { level: 'suave', text: 'hacerle una foto a la comida antes de probarla?' },
  { level: 'suave', text: 'hacerse pasar por extrovertido en una fiesta?' },
  { level: 'suave', text: 'mandar una captura al grupo equivocado?' },
  { level: 'suave', text: 'saberse la letra de una canción que odia?' },
  { level: 'suave', text: 'apuntarse al gimnasio una semana y contarlo durante un año?' },
  { level: 'suave', text: 'ofrecerse a organizar el plan y cancelarlo el día antes?' },
  { level: 'suave', text: 'hablarle a los animales como si fueran a contestar?' },
  { level: 'suave', text: 'hacerse el dormido para no fregar los platos?' },
  { level: 'suave', text: 'guardar el ticket de algo que no piensa devolver?' },
  { level: 'suave', text: 'discutir con el GPS como si lo hiciera a propósito?' },
  { level: 'suave', text: 'sacar un tema polémico en plena sobremesa?' },
  { level: 'suave', text: 'quedar fatal y contarlo luego como anécdota épica?' },
  { level: 'suave', text: 'apuntarse a un plan solo por la comida?' },
  { level: 'suave', text: 'tener una opinión muy fuerte sobre algo que no ha probado nunca?' },
  { level: 'suave', text: 'quedarse con la última porción sin preguntar?' },
  // atrevido
  { level: 'atrevido', text: 'dejar a alguien en visto y seguir mirando sus historias?' },
  { level: 'atrevido', text: 'tener un crush en el trabajo o la uni y negarlo con vehemencia?' },
  { level: 'atrevido', text: 'mandar un mensaje al ligue y arrepentirse a los dos segundos?' },
  { level: 'atrevido', text: 'liarse con alguien en una fiesta y no recordar su nombre al día siguiente?' },
  { level: 'atrevido', text: 'haber besado a más de una persona en la misma noche?' },
  { level: 'atrevido', text: 'escaparse de su propia fiesta sin despedirse?' },
  { level: 'atrevido', text: 'coquetear hasta con el camarero para que le pongan más?' },
  { level: 'atrevido', text: 'haber dicho "te quiero" sin sentirlo del todo?' },
  { level: 'atrevido', text: 'tener un lado de su galería que nunca enseñaría?' },
  { level: 'atrevido', text: 'haber vuelto con un ex sabiendo exactamente cómo acaba?' },
  { level: 'atrevido', text: 'llamar a su ex después de las 3 de la mañana?' },
  { level: 'atrevido', text: 'coquetear con alguien para conseguir algo?' },
  { level: 'atrevido', text: 'haber fantaseado con alguien de esta sala... o con alguien famoso?' },
  { level: 'atrevido', text: 'haber usado la excusa "me quedé sin batería" sin quedarse sin batería?' },
  { level: 'atrevido', text: 'haber mandado una foto "accidental" que no tenía nada de accidental?' },
  { level: 'atrevido', text: 'guardar capturas de conversaciones "por si acaso"?' },
  { level: 'atrevido', text: 'pedir lo más caro de la carta cuando invita otro?' },
  { level: 'atrevido', text: 'haberle gustado alguien de este grupo sin decirlo nunca?' },
  { level: 'atrevido', text: 'mentir sobre su edad o su ciudad en una app de ligar?' },
  { level: 'atrevido', text: 'tener un plan secreto que tus amigos no entenderían?' },
  { level: 'atrevido', text: 'caerle mejor a tu ex que a ti mismo?' },
  { level: 'atrevido', text: 'haber fingido no ver una llamada de su madre?' },
  { level: 'suave', text: 'quedarse atrapado en un ascensor y ponerse a cantar?' },
  { level: 'suave', text: 'hacerse pasar por guía de un museo sin saber nada?' },
  { level: 'suave', text: 'adoptar un animal callejero en plenas vacaciones?' },
  { level: 'suave', text: 'quedarse dormido en el transporte y pasarse de parada?' },
  { level: 'suave', text: 'pedir autógrafos a alguien que no es famoso?' },
  { level: 'suave', text: 'saberse todos los chismes del barrio?' },
  { level: 'suave', text: 'empezar una dieta justo después de pedir postre?' },
  { level: 'suave', text: 'gastarse el último euro en una máquina de peluches?' },
  { level: 'suave', text: 'gritar en una atracción de feria sin ningún pudor?' },
  { level: 'suave', text: 'ir al supermercado a por una cosa y salir con cinco bolsas?' },
  { level: 'suave', text: 'hablar con acento extranjero sin darse cuenta?' },
  { level: 'suave', text: 'perderse y no preguntar por cabezonería?' },
  { level: 'suave', text: 'decir "yo lo arreglo" y romperlo todavía más?' },
  { level: 'suave', text: 'ganar una apuesta y recordarlo durante años?' },
  { level: 'suave', text: 'ir a un concierto y salir sin voz?' },
  { level: 'suave', text: 'contar una película entera destripando el final?' },
  { level: 'suave', text: 'quedarse con hambre en un restaurante caro y parar en un kebab?' },
  { level: 'atrevido', text: 'dejar plantado a alguien por quedarse viendo una serie?' },
  { level: 'atrevido', text: 'tener un grupo de WhatsApp secreto?' },
  { level: 'atrevido', text: 'stalkear a un ex a las 4 de la mañana?' },
  { level: 'atrevido', text: 'echarle el ojo a alguien de esta sala y que se note demasiado?' },
  { level: 'atrevido', text: 'mandar un audio de cinco minutos que nadie escucha?' },
  { level: 'atrevido', text: 'hacer una apuesta atrevida después de dos copas?' },
  { level: 'atrevido', text: 'quedarse con alguien solo por los desayunos?' },
  { level: 'atrevido', text: 'decir "solo nos estamos conociendo" y presentarle a tus padres?' },
  { level: 'atrevido', text: 'haber mentido sobre su signo zodiacal para ligar?' },
  { level: 'atrevido', text: 'tener preparado un plan de escape para una cita?' },
  { level: 'atrevido', text: 'querer ser el centro de todas las miradas en una boda?' },
  { level: 'atrevido', text: 'escribir un mensaje larguísimo y enviar solo "ok"?' },
  { level: 'atrevido', text: 'ligar contando un chiste malísimo?' },
  { level: 'atrevido', text: 'poner celoso a alguien sin querer... o queriendo?' },
  { level: 'atrevido', text: 'meterse en una discusión ajena en el grupo?' },
  { level: 'atrevido', text: 'mandar una indirecta y enfadarse porque no la pillan?' },
  { level: 'suave', text: 'quedarse dormido en el cine y decir que era una película buenísima?' },
  { level: 'suave', text: 'inventarse una alergia para no comer algo?' },
  { level: 'suave', text: 'hablarle a un maniquí pensando que era una persona?' },
  { level: 'suave', text: 'gastar una broma por teléfono y colgar sin aguantar la risa?' },
  { level: 'suave', text: 'poner una excusa para no ir al gimnasio y acabar en el sofá?' },
  { level: 'atrevido', text: 'esconder el móvil de alguien para ver cuánto tarda en buscarlo?' },
  { level: 'atrevido', text: 'mandar el pantallazo equivocado al grupo equivocado?' },
  { level: 'atrevido', text: 'hacer como que no ha visto un mensaje durante días?' },
  { level: 'atrevido', text: 'decir que está en casa cuando está a dos calles?' },
  { level: 'atrevido', text: 'apuntarse a un plan solo por la persona que organizaba?' },
  { level: 'suave', text: 'perderse en el metro de Madrid?' },
  { level: 'suave', text: 'pedir una caña y quedarse a la tapa?' },
  { level: 'suave', text: 'llegar tarde a una boda por ver el partido?' },
  { level: 'suave', text: 'saberse el himno de su comunidad autónoma?' },
  { level: 'suave', text: 'montar una barbacoa con cuatro amigos y veinte invitados?' },
  { level: 'suave', text: 'empezar cada frase con un "a ver"?' },
  { level: 'suave', text: 'pedir "un poquito de pan" en el restaurante?' },
  { level: 'suave', text: 'discutir con el GPS en una rotonda?' },
  { level: 'suave', text: 'hacer la siesta después de una paella?' },
  { level: 'suave', text: 'llevar siempre una bolsa de tela por si acaso?' },
  { level: 'suave', text: 'hacerse una foto en cada pueblo con nombre raro?' },
  { level: 'suave', text: 'hablar de su pueblo como si fuera la capital?' },
  { level: 'suave', text: 'cantar el himno de Asturias sin ser asturiano?' },
  { level: 'suave', text: 'pedir churros a las seis de la mañana?' },
  { level: 'suave', text: 'hacerse pasar por local en una ciudad que no conoce?' },
  { level: 'suave', text: 'llevar abanico en el bolso todo el año?' },
  { level: 'suave', text: 'cambiar de opinión tres veces en un menú del día?' },
  { level: 'suave', text: 'decir "en mi pueblo esto no pasa"?' },
  { level: 'suave', text: 'celebrar cualquier cosa con una tarta?' },
  { level: 'suave', text: 'tener una opinión fuerte sobre la tortilla con o sin cebolla?' },
  { level: 'atrevido', text: 'pedirle el número al camarero o camarera solo por la tapa?' },
  { level: 'atrevido', text: 'ligar en San Fermín sin recordar el nombre?' },
  { level: 'atrevido', text: 'escaparse a la playa un martes por la mañana?' },
  { level: 'atrevido', text: 'mandar un audio a las tres de la mañana a su ex?' },
  { level: 'atrevido', text: 'hacer un botellón improvisado un domingo?' },
  { level: 'atrevido', text: 'volver de la fiesta con una camiseta que no es suya?' },
  { level: 'atrevido', text: 'gritar "¡viva España!" después de cuatro cañas?' },
  { level: 'atrevido', text: 'enrollarse en la verbena del pueblo?' },
  { level: 'atrevido', text: 'fingir que le gusta el flamenco para impresionar?' },
  { level: 'atrevido', text: 'hacer una escapada de fin de semana sin avisar a nadie?' },
  { level: 'atrevido', text: 'coquetear con alguien de otra comunidad por el acento?' },
  { level: 'atrevido', text: 'acabar cantando karaoke de Camarón a grito pelado?' },
  { level: 'atrevido', text: 'meter la pata en una cena familiar y cambiar de tema con fútbol?' },
  { level: 'atrevido', text: 'tomar la primera copa a las doce del mediodía en una boda?' },
  { level: 'atrevido', text: 'pedir el teléfono a un turista sin hablar su idioma?' },
  { level: 'atrevido', text: 'subirse a un escenario en una verbena?' },
  { level: 'atrevido', text: 'mentir sobre su equipo de fútbol para caer bien?' },
  { level: 'atrevido', text: 'tener un crush con alguien por su acento andaluz?' },
  { level: 'atrevido', text: 'hacer una apuesta con un amigo y cumplirla en público?' },
  { level: 'atrevido', text: 'llamar "mi amor" a media España después de dos vinos?' }
];

// ---------- ¿HAS SIDO TÚ? (confesiones anónimas) ----------
export const SIDO = [
  // suave
  { level: 'suave', text: 'Cuenta algo absurdo que hayas hecho por dinero... o por vergüenza.' },
  { level: 'suave', text: '¿Cuál es la mentira más grande que has dicho esta semana?' },
  { level: 'suave', text: 'Cuenta una vez en la que te hiciste pasar por alguien que no eras.' },
  { level: 'suave', text: 'Cuenta un cotilleo que sabes y que no deberías saber.' },
  { level: 'suave', text: 'Describe el peor corte que te han dado... o el que diste tú.' },
  { level: 'suave', text: '¿Qué hiciste de pequeño que tus padres nunca descubrieron?' },
  { level: 'suave', text: 'Cuenta algo que te llevaste sin querer (o queriendo).' },
  { level: 'suave', text: 'Di algo que nunca le has contado a tu mejor amigo/a.' },
  { level: 'suave', text: '¿Cuál es la excusa más ridícula que has usado para cancelar un plan?' },
  { level: 'suave', text: 'Cuenta una vez que fingiste acordarte de alguien y no tenías ni idea.' },
  { level: 'suave', text: '¿Qué aplicación borrarías de tu móvil antes de que lo mire tu madre?' },
  { level: 'suave', text: 'Cuenta una ocasión en la que te rieron a la cara... o te reíste tú de alguien.' },
  { level: 'suave', text: 'Cuenta una mentira que contaste para caer bien.' },
  { level: 'suave', text: '¿Qué has hecho por no quedar como el malo de la película?' },
  // atrevido
  { level: 'atrevido', text: 'Confiesa algo que solo saben tú y tu almohada.' },
  { level: 'atrevido', text: 'Cuenta la peor excusa que has usado para no besar a alguien.' },
  { level: 'atrevido', text: '¿A quién de esta sala le harías tu última llamada antes de quedarte sin móvil?' },
  { level: 'atrevido', text: 'Confiesa algo que hayas hecho a escondidas de alguien importante.' },
  { level: 'atrevido', text: '¿Cuál ha sido tu peor momento de celos?' },
  { level: 'atrevido', text: 'Confiesa la mentira más inofensiva que mantienes todavía.' },
  { level: 'atrevido', text: 'Cuenta un mensaje que enviaste y que te gustaría borrar de tu cabeza.' },
  { level: 'atrevido', text: '¿Qué has hecho por llamar la atención de alguien?' },
  { level: 'atrevido', text: 'Confiesa algo que hiciste un noche de fiesta y que no recuerdas del todo.' },
  { level: 'atrevido', text: '¿Cuál es el secretito que nunca dirías en voz alta?' },
  { level: 'atrevido', text: 'Cuenta algo que te da morbo y que no debería.' },
  { level: 'atrevido', text: 'Confiesa con quién de aquí tendrías una conversación muy incómoda.' },
  { level: 'atrevido', text: '¿A quién de aquí le has hecho un juicio rápido sin conocerle del todo?' },
  { level: 'atrevido', text: 'Cuenta la mayor mentira que has dicho sobre tus sentimientos.' },
  { level: 'suave', text: 'Cuenta la peor idea que has tenido y que parecía buenísima.' },
  { level: 'suave', text: 'Confiesa qué canción cantas a grito pelado cuando estás solo/a.' },
  { level: 'suave', text: 'Cuenta una vez que te reíste en un momento que no tocaba.' },
  { level: 'suave', text: '¿Cuál es la mayor mentira que has dicho para librarte de una clase o del trabajo?' },
  { level: 'suave', text: 'Cuenta algo raro que guardas en un cajón y no sabes muy bien por qué.' },
  { level: 'suave', text: '¿Qué has hecho para caer bien a alguien que te caía fatal?' },
  { level: 'suave', text: 'Cuenta la excusa más absurda que diste para no ir a un cumpleaños.' },
  { level: 'suave', text: '¿Qué historia inventas siempre en las fiestas para parecer más interesante?' },
  { level: 'suave', text: 'Cuenta una vez que te equivocaste de persona por WhatsApp.' },
  { level: 'suave', text: 'Confiesa un hábito tuyo que te da un poco de vergüenza.' },
  { level: 'suave', text: '¿Qué te han dejado prestado y nunca has devuelto?' },
  { level: 'suave', text: 'Cuenta algo que dijiste sin pensar y que todavía te da vergüenza.' },
  { level: 'suave', text: '¿Qué es lo más raro que has buscado en internet?' },
  { level: 'atrevido', text: 'Confiesa la mayor locura que has hecho por alguien que te gustaba.' },
  { level: 'atrevido', text: '¿Cuál es la peor excusa que has puesto para no quedarte a dormir?' },
  { level: 'atrevido', text: 'Cuenta una vez que coqueteaste solo para conseguir algo.' },
  { level: 'atrevido', text: '¿A quién de esta sala le contarías un secreto que no has contado nunca?' },
  { level: 'atrevido', text: 'Confiesa algo picante que te pasó y que nunca has contado en voz alta.' },
  { level: 'atrevido', text: '¿Qué has hecho en una fiesta que tus amigos todavía no saben?' },
  { level: 'atrevido', text: 'Cuenta una mentira que dijiste para impresionar a un ligue.' },
  { level: 'atrevido', text: '¿Cuál es el mensaje más vergonzoso que has enviado después de una noche de fiesta?' },
  { level: 'atrevido', text: 'Confiesa a quién de aquí le pedirías un beso si nadie se enterara.' },
  { level: 'atrevido', text: '¿Qué es lo más atrevido que has hecho en público?' },
  { level: 'atrevido', text: 'Cuenta una vez que fingiste tener planes para no quedar con alguien.' },
  { level: 'atrevido', text: '¿Cuál es tu peor táctica de ligue que aún así te ha funcionado?' },
  { level: 'suave', text: 'Confiesa una vez que te hiciste pasar por experto en algo y te salió mal.' },
  { level: 'suave', text: 'Cuenta el mensaje más raro que has enviado sin querer.' },
  { level: 'suave', text: '¿Qué has comprado por internet y nunca has usado?' },
  { level: 'suave', text: 'Confiesa una costumbre rara que tienes cuando estás solo en casa.' },
  { level: 'atrevido', text: 'Cuenta una vez que mentiste para quedar mejor delante de alguien que te gustaba.' },
  { level: 'atrevido', text: '¿Cuál es el peor mensaje que has mandado tras una noche sin dormir?' },
  { level: 'atrevido', text: 'Confiesa algo que has hecho a escondidas solo por curiosidad.' },
  { level: 'atrevido', text: '¿Qué plan cancelaste con una excusa y luego te vieron disfrutando igualmente?' },
  { level: 'suave', text: '¿Qué excusa has puesto para no ir a una boda?' },
  { level: 'suave', text: 'Cuenta la vez que te perdiste en una ciudad española y no preguntaste por orgullo.' },
  { level: 'suave', text: '¿Cuál es la mentira más grande que le has contado a tu familia?' },
  { level: 'suave', text: 'Cuenta qué hiciste en una sobremesa que acabó en discusión.' },
  { level: 'suave', text: '¿Qué has hecho por no perderte el final de un partido?' },
  { level: 'suave', text: 'Cuenta una vez que fingiste saber de vino y pediste el más barato.' },
  { level: 'suave', text: '¿Qué te llevaste de un hotel por si acaso?' },
  { level: 'suave', text: 'Cuenta la peor resaca de tu vida en una celebración.' },
  { level: 'suave', text: '¿Qué harías por una buena tapa gratis?' },
  { level: 'suave', text: 'Confiesa una costumbre rara que tienes en verano.' },
  { level: 'suave', text: 'Cuenta una vez que te hiciste pasar por local y te pillaron.' },
  { level: 'suave', text: '¿Cuál es el peor regalo que has fingido que te encantaba?' },
  { level: 'suave', text: 'Cuenta la vez que bailaste sevillanas sin saber y salió mal.' },
  { level: 'suave', text: '¿Qué has hecho para evitar una conversación en el ascensor?' },
  { level: 'suave', text: 'Cuenta una mentira que contaste para escaquearte de un plan.' },
  { level: 'atrevido', text: 'Confiesa algo que solo sabrías tú y el camarero de un bar.' },
  { level: 'atrevido', text: '¿Cuál fue tu peor momento en una verbena de pueblo?' },
  { level: 'atrevido', text: 'Cuenta la vez que ligaste usando el acento de otra región.' },
  { level: 'atrevido', text: '¿A quién de esta sala invitarías a una noche de tapas? Sé sincero.' },
  { level: 'atrevido', text: 'Confiesa un mensaje que mandaste después de una noche de fiesta.' },
  { level: 'atrevido', text: '¿Cuál es la peor excusa que has usado para no besar a alguien?' },
  { level: 'atrevido', text: 'Cuenta una vez que te pillaron mirando a alguien en el metro.' },
  { level: 'atrevido', text: '¿Qué has hecho en una boda ajena que no deberías contar?' },
  { level: 'atrevido', text: 'Confiesa tu peor táctica de ligue en una discoteca.' },
  { level: 'atrevido', text: '¿Cuál es el sitio más raro donde te has dado un beso?' },
  { level: 'atrevido', text: 'Cuenta una vez que te colaste en una fiesta privada.' },
  { level: 'atrevido', text: '¿Qué opinas de los amores de verano? Cuenta uno.' },
  { level: 'atrevido', text: 'Confiesa una vez que mentiste sobre tu edad.' },
  { level: 'atrevido', text: '¿Qué harías si te toca la lotería de Navidad? Sin filtros.' },
  { level: 'atrevido', text: 'Cuenta una noche que acabó en un sitio que no esperabas.' }
];

// ---------- PREGUNTAS PARA CONOCERSE ----------
export const CONOCER = [
  // suave
  { level: 'suave', text: '¿Qué te da más pereza del mundo?' },
  { level: 'suave', text: '¿Cuál es tu talento más inútil?' },
  { level: 'suave', text: '¿Qué compra de menos de 20 € te ha dado más felicidad?' },
  { level: 'suave', text: '¿Qué música te da vergüenza que te guste?' },
  { level: 'suave', text: '¿Cuál es la mejor decisión que has tomado este año?' },
  { level: 'suave', text: '¿A qué personaje famoso le escribirías una carta?' },
  { level: 'suave', text: '¿Qué costumbre tienes que tus amigos no conocen?' },
  { level: 'suave', text: '¿Qué serie o libro te gustaría olvidar para volver a descubrirlo?' },
  { level: 'suave', text: '¿Cuál es tu plan perfecto para un domingo?' },
  { level: 'suave', text: '¿Qué te hace reír siempre, aunque seas adulto?' },
  { level: 'suave', text: '¿Qué lugar del mundo te llama la atención aunque no salga en las fotos?' },
  { level: 'suave', text: '¿Qué promesa te has hecho y nunca cumples?' },
  { level: 'suave', text: 'Si tuvieras que dar una charla de 10 minutos, ¿de qué sería?' },
  { level: 'suave', text: '¿Qué te gustaría que te dijeran más a menudo?' },
  { level: 'suave', text: '¿Qué creen todos de ti que no es verdad?' },
  // profundo
  { level: 'profundo', text: '¿Qué miedo te ha frenado más de lo que admites?' },
  { level: 'profundo', text: '¿Qué te gustaría que tu yo de 18 años supiera?' },
  { level: 'profundo', text: '¿Cuándo fue la última vez que te sentiste realmente escuchado/a?' },
  { level: 'profundo', text: '¿Qué parte de tu vida te gustaría reinventar?' },
  { level: 'profundo', text: '¿Qué te cuesta más pedir: ayuda, perdón o cariño?' },
  { level: 'profundo', text: '¿Qué le dirías a alguien que ya no está en tu vida?' },
  { level: 'profundo', text: '¿Por qué te cuesta decir lo que sientes en voz alta?' },
  { level: 'profundo', text: '¿Qué es lo más valiente que has hecho y nadie supo?' },
  { level: 'profundo', text: '¿Qué relación de tu vida te ha marcado más?' },
  { level: 'profundo', text: '¿Qué te hace confiar de verdad en alguien?' },
  { level: 'profundo', text: '¿Qué versión de ti te da miedo mostrar?' },
  { level: 'profundo', text: '¿Qué te gustaría que hubiera sido distinto en tu vida?' },
  { level: 'profundo', text: '¿Qué es el éxito para ti, sin quedar bien?' },
  { level: 'profundo', text: '¿Qué pregunta te gustaría que alguien te hiciera y nunca te hacen?' },
  { level: 'profundo', text: '¿De qué te sientes orgulloso/a y nunca lo dices?' },
  // picante
  { level: 'picante', text: '¿Cuál es tu mayor red flag a la hora de ligar?' },
  { level: 'picante', text: '¿Qué fue lo más atrevido que hiciste por alguien que te gustaba?' },
  { level: 'picante', text: '¿Qué tipo de persona es tu debilidad aunque sepas que no te conviene?' },
  { level: 'picante', text: '¿Cena romántica en casa o escapada de última hora?' },
  { level: 'picante', text: '¿Cuál es la frase de ligar más horrible que te ha funcionado?' },
  { level: 'picante', text: '¿Celos: un poco sanos o directamente un problema?' },
  { level: 'picante', text: '¿Te gusta más el misterio o la sinceridad brutal?' },
  { level: 'picante', text: '¿Quién de esta sala tiene la mejor sonrisa? Sé sincero/a.' },
  { level: 'picante', text: '¿Alguna vez has sentido algo por un amigo/a? ¿Lo dijiste?' },
  { level: 'picante', text: '¿Qué es lo que más te enamora de una persona?' },
  { level: 'picante', text: '¿Qué opinas de compartir contraseña del móvil con tu pareja?' },
  { level: 'picante', text: '¿Qué es lo más "guilty pleasure" que te ha gustado de alguien?' },
  { level: 'picante', text: '¿Cuál es tu look que consideras más ligón?' },
  { level: 'picante', text: '¿Alguna vez has mandado un mensaje y lo has borrado para que no se viera?' },
  { level: 'picante', text: '¿Un trío? Quiero decir... un debate: ¿moda pasajera o experiencia?' },
  { level: 'suave', text: '¿Qué olor te recuerda a tu infancia?' },
  { level: 'suave', text: '¿Qué canción siempre te pone de buen humor?' },
  { level: 'suave', text: '¿Cuál es el mejor consejo que te han dado?' },
  { level: 'suave', text: '¿Qué harías si tuvieras una hora libre y no pudieras usar el móvil?' },
  { level: 'suave', text: '¿Qué comida podrías comer todos los días sin cansarte?' },
  { level: 'suave', text: '¿Qué te gustaría aprender aunque nunca vayas a dedicarte a ello?' },
  { level: 'suave', text: '¿Qué detalle pequeño de otra persona te gana siempre?' },
  { level: 'suave', text: '¿Cuál es tu recuerdo favorito de unas vacaciones?' },
  { level: 'suave', text: '¿Qué te cuesta más: empezar o terminar las cosas?' },
  { level: 'suave', text: 'Si pudieras invitar a cenar a tres personas, vivas o muertas, ¿a quién?' },
  { level: 'profundo', text: '¿Qué te ha costado más perdonar en tu vida?' },
  { level: 'profundo', text: '¿En qué momento te sentiste más orgulloso/a de ti?' },
  { level: 'profundo', text: '¿Qué te gustaría que la gente entendiera mejor de ti?' },
  { level: 'profundo', text: '¿Qué te da miedo del futuro?' },
  { level: 'profundo', text: '¿A quién te gustaría parecerte más y por qué?' },
  { level: 'profundo', text: '¿Cuándo fue la última vez que lloraste y por qué?' },
  { level: 'profundo', text: '¿Qué límite no permites que nadie cruce contigo?' },
  { level: 'profundo', text: '¿Qué te habría gustado escuchar cuando estabas pasándolo mal?' },
  { level: 'profundo', text: '¿Qué es lo primero que piensas cuando te quedas a solas contigo?' },
  { level: 'profundo', text: '¿Qué relación te gustaría recuperar?' },
  { level: 'picante', text: '¿Qué te resulta más atractivo de una persona: la voz, la mirada o el sentido del humor?' },
  { level: 'picante', text: '¿Cuál es el sitio más raro donde te ha gustado alguien?' },
  { level: 'picante', text: '¿Alguna vez has mandado un mensaje a la persona equivocada con una indirecta?' },
  { level: 'picante', text: '¿Qué opinas de los celos: son una señal de amor o de inseguridad?' },
  { level: 'picante', text: '¿Cuál es tu mayor debilidad cuando alguien te cae bien?' },
  { level: 'picante', text: '¿Has tenido alguna vez un flechazo a primera vista? Cuenta.' },
  { level: 'picante', text: '¿Qué es lo más atrevido que has escrito por WhatsApp?' },
  { level: 'picante', text: '¿Prefieres que te lo digan todo claro o descubrirlo poco a poco?' },
  { level: 'picante', text: '¿A quién de esta sala le pedirías un consejo de ligue?' },
  { level: 'picante', text: '¿Un amor a distancia funcionaría contigo? ¿Por qué?' },
  { level: 'suave', text: '¿Qué serie has visto entera y no le recomendarías a nadie?' },
  { level: 'suave', text: '¿Cuál es el sitio favorito del mundo en el que has estado?' },
  { level: 'suave', text: '¿Qué te hace reír aunque estés de mal humor?' },
  { level: 'profundo', text: '¿Qué consejo te han dado que tardaste años en entender?' },
  { level: 'profundo', text: '¿Qué te gustaría que la gente valorara más de ti?' },
  { level: 'profundo', text: '¿Cuándo fue la última vez que te sorprendiste a ti mismo?' },
  { level: 'picante', text: '¿Qué gesto pequeño te enamora más que un regalo caro?' },
  { level: 'picante', text: '¿Cuál es la cita perfecta que nunca has tenido?' },
  { level: 'suave', text: '¿Cuál es tu tapa favorita y por qué?' },
  { level: 'suave', text: '¿Qué pueblo o ciudad española recomendarías a alguien que viene por primera vez?' },
  { level: 'suave', text: '¿Qué fiesta española te gustaría vivir al menos una vez?' },
  { level: 'suave', text: '¿Cuál es tu recuerdo favorito de una sobremesa?' },
  { level: 'suave', text: '¿Qué canción española te pone de buen humor siempre?' },
  { level: 'suave', text: '¿Cuál es la mejor playa de España para ti?' },
  { level: 'suave', text: '¿Qué plato te recuerda a tu infancia?' },
  { level: 'suave', text: '¿Qué tradición familiar te gustaría mantener siempre?' },
  { level: 'suave', text: '¿Cuál es tu plan perfecto en un bar de barrio?' },
  { level: 'suave', text: '¿Qué serie o película española te ha marcado?' },
  { level: 'profundo', text: '¿Qué te gustaría que cambiara en tu ciudad?' },
  { level: 'profundo', text: '¿Qué es lo que más valoras de la gente de tu tierra?' },
  { level: 'profundo', text: '¿Qué te costó más dejar atrás al hacerte adulto?' },
  { level: 'profundo', text: '¿Cuándo sentiste por última vez que estabas en casa?' },
  { level: 'profundo', text: '¿Qué consejo de un familiar llevas siempre contigo?' },
  { level: 'profundo', text: '¿Qué te gustaría que la gente supiera de ti sin tener que explicarlo?' },
  { level: 'profundo', text: '¿Qué te da miedo perder con los años?' },
  { level: 'profundo', text: '¿Qué momento de tu vida repetirías sin cambiar nada?' },
  { level: 'profundo', text: '¿Qué te gustaría agradecer a alguien y no lo has hecho?' },
  { level: 'profundo', text: '¿Qué significa para ti "estar bien"?' },
  { level: 'picante', text: '¿Alguna vez has ligado en una verbena? ¿Cómo acabó?' },
  { level: 'picante', text: '¿Qué acento español te parece más atractivo?' },
  { level: 'picante', text: '¿Cuál es tu mayor red flag en una primera cita?' },
  { level: 'picante', text: '¿Qué te enamora más: una cena tranquila o una noche de fiesta?' },
  { level: 'picante', text: '¿Alguna vez has tenido un crush en un viaje? Cuenta.' },
  { level: 'picante', text: '¿Qué es lo más atrevido que has hecho en verano?' },
  { level: 'picante', text: '¿Prefieres un amor de verano o uno para todo el año?' },
  { level: 'picante', text: '¿Qué gesto te gana en una cita?' },
  { level: 'picante', text: '¿Celos o confianza? Sé honesto.' },
  { level: 'picante', text: '¿En qué te fijas primero cuando alguien te atrae en una fiesta?' }
];

// ---------- RETOS PARA LA FOTO ----------
export const FOTO_RETOS = [
  { level: 'suave', text: 'Hazte una foto como si acabaras de ganar un Óscar.' },
  { level: 'suave', text: 'Como si te hubieras comido el último trozo de pizza de alguien.' },
  { level: 'suave', text: 'Imita a tu profe más temido.' },
  { level: 'suave', text: 'Foto de perfil de LinkedIn, pero sospechosa.' },
  { level: 'suave', text: 'Como si te despertaran a las 6 de la mañana.' },
  { level: 'suave', text: 'Sorpréndete con lo que hay detrás de la cámara.' },
  { level: 'suave', text: 'Piensa en tu mayor vergüenza mientras sonríes.' },
  { level: 'suave', text: 'Como si fueras el protagonista de una telenovela.' },
  { level: 'suave', text: 'Tu mejor cara de "yo no he sido".' },
  { level: 'suave', text: 'Como si olieras algo sospechoso.' },
  { level: 'suave', text: 'Tu cara de estar escuchando un discurso eterno.' },
  { level: 'suave', text: 'Como si te acabaran de dar la noticia más rara del día.' },
  { level: 'atrevido', text: 'Tu cara de haber visto a tu ex en la fiesta.' },
  { level: 'atrevido', text: 'Tu pose de foto de perfil que tus padres no aprobarían.' },
  { level: 'atrevido', text: 'Como si te mandaran un mensaje muy interesante a las 3 a. m.' },
  { level: 'atrevido', text: 'Tu cara después de un beso inesperado.' },
  { level: 'atrevido', text: 'Como si te hubieran invitado a una boda y no conocieras a nadie.' },
  { level: 'atrevido', text: 'Tu cara de estar ligando y que va y funciona.' },
  { level: 'suave', text: 'Como si te hubieras quedado dormido/a en plena clase.' },
  { level: 'suave', text: 'Tu cara de estar contando una mentira enorme.' },
  { level: 'suave', text: 'Imita a un famoso en su peor día.' },
  { level: 'suave', text: 'Como si te acabaran de subir el sueldo.' },
  { level: 'suave', text: 'Tu pose de catálogo de ropa de los 90.' },
  { level: 'suave', text: 'Como si fueras un personaje de dibujos animados.' },
  { level: 'suave', text: 'Tu cara al abrir la nevera y ver que no queda nada.' },
  { level: 'suave', text: 'Como si fueras el protagonista de un videoclip dramático.' },
  { level: 'atrevido', text: 'Tu cara de pillar a tu ex con su nueva pareja.' },
  { level: 'atrevido', text: 'Como si estuvieras a punto de lanzar una indirecta muy directa.' },
  { level: 'atrevido', text: 'Tu pose de foto para una app de ligar, versión exagerada.' },
  { level: 'atrevido', text: 'Como si te acabaran de decir algo muy subido de tono.' },
  { level: 'atrevido', text: 'Tu cara de haber hecho algo prohibido y que salió bien.' },
  { level: 'atrevido', text: 'Como si estuvieras coqueteando en una boda ajena.' },
  { level: 'atrevido', text: 'Tu mejor imitación de un personaje de telenovela en pleno drama amoroso.' },
  { level: 'atrevido', text: 'Como si te hubieran pillado mirando el móvil de tu pareja.' },
  { level: 'suave', text: 'Tu cara de haber ganado un concurso de talentos muy dudoso.' },
  { level: 'suave', text: 'Como si te hubieras comido el último trozo de tarta sin permiso.' },
  { level: 'suave', text: 'Tu pose de estatua viviente en un museo.' },
  { level: 'suave', text: 'Como si estuvieras presentando el telediario más dramático de la historia.' },
  { level: 'atrevido', text: 'Tu cara de haber mandado un mensaje y arrepentirte al instante.' },
  { level: 'atrevido', text: 'Como si estuvieras posando para la portada de tu propio reality show.' },
  { level: 'atrevido', text: 'Tu cara al ver que te ha escrito la persona que te gusta.' },
  { level: 'atrevido', text: 'Como si te hubieran invitado a un plan y no supieras qué ponerte.' },
  { level: 'suave', text: 'Como si acabaras de ganar La Tomatina.' },
  { level: 'suave', text: 'Tu cara de haber comido tortilla con cebolla y sin cebolla a la vez.' },
  { level: 'suave', text: 'Pose de fallero o fallera en plena mascletà.' },
  { level: 'suave', text: 'Como si te hubieran despertado para el encierro de San Fermín.' },
  { level: 'suave', text: 'Tu mejor cara de sobremesa después de una paella.' },
  { level: 'suave', text: 'Imita a un presentador de las campanadas.' },
  { level: 'suave', text: 'Como si hubieras visto al Ratoncito Pérez.' },
  { level: 'suave', text: 'Tu pose de estatua en el Museo del Prado.' },
  { level: 'suave', text: 'Como si te hubieran dado dos raciones de jamón.' },
  { level: 'suave', text: 'Tu cara de estar esperando el AVE con retraso.' },
  { level: 'suave', text: 'Como si estuvieras en una romería y hubieras perdido al grupo.' },
  { level: 'suave', text: 'Pose de cartel de fiesta de pueblo.' },
  { level: 'suave', text: 'Tu mejor cara de haber encontrado sitio en la playa.' },
  { level: 'suave', text: 'Como si te acabaran de nombrar rey mago.' },
  { level: 'suave', text: 'Tu cara de estar escuchando un pregón eterno.' },
  { level: 'atrevido', text: 'Como si te hubieran pillado en la verbena con quien no debías.' },
  { level: 'atrevido', text: 'Tu cara de haber ligado en San Fermín.' },
  { level: 'atrevido', text: 'Pose de portada de revista del corazón en Marbella.' },
  { level: 'atrevido', text: 'Como si te acabaran de decir que el bar cierra.' },
  { level: 'atrevido', text: 'Tu cara después de dos horas de cola en una discoteca.' },
  { level: 'atrevido', text: 'Como si hubieras perdido el móvil en la playa.' },
  { level: 'atrevido', text: 'Tu pose de famoso en la alfombra roja de los Goya.' },
  { level: 'atrevido', text: 'Como si te hubieran invitado a una boda en otra comunidad y no conocieras a nadie.' },
  { level: 'atrevido', text: 'Tu mejor cara de resaca en domingo.' },
  { level: 'atrevido', text: 'Como si estuvieras coqueteando en un chiringuito.' },
  { level: 'atrevido', text: 'Tu cara de haber dicho "una más y nos vamos" y que te pille el sol.' },
  { level: 'atrevido', text: 'Pose de portada de tu propio reality de Telecinco.' },
  { level: 'atrevido', text: 'Como si tu ex apareciera en la misma verbena.' },
  { level: 'atrevido', text: 'Tu cara de haber pedido la cuenta y que venga más caro.' },
  { level: 'atrevido', text: 'Como si fueras el protagonista de una telenovela española.' }
];

// ---------- YO NUNCA... ----------
export const NUNCA = [
  // suave
  { level: 'suave', text: 'Yo nunca he fingido que me sabía el nombre de alguien.' },
  { level: 'suave', text: 'Yo nunca he cantado a grito pelado en la ducha.' },
  { level: 'suave', text: 'Yo nunca he hablado solo/a en voz alta.' },
  { level: 'suave', text: 'Yo nunca he comido algo que se había caído al suelo.' },
  { level: 'suave', text: 'Yo nunca he llorado con una película de dibujos animados.' },
  { level: 'suave', text: 'Yo nunca he buscado el móvil con la linterna del móvil.' },
  { level: 'suave', text: 'Yo nunca he fingido dormir para no hacer caso a alguien.' },
  { level: 'suave', text: 'Yo nunca he mandado un mensaje al grupo equivocado.' },
  { level: 'suave', text: 'Yo nunca he hecho como que no veía a alguien para no saludar.' },
  { level: 'suave', text: 'Yo nunca he probado la comida de un desconocido.' },
  { level: 'suave', text: 'Yo nunca he bailado delante del espejo como si fuera un concierto.' },
  { level: 'suave', text: 'Yo nunca he dicho "ya voy" y he tardado una hora.' },
  { level: 'suave', text: 'Yo nunca he leído conversaciones ajenas por encima del hombro.' },
  { level: 'suave', text: 'Yo nunca he fingido que me gustaba un regalo.' },
  { level: 'suave', text: 'Yo nunca he olvidado el nombre de alguien justo al presentarlo.' },
  { level: 'suave', text: 'Yo nunca me he reído de un chiste que no he entendido.' },
  { level: 'suave', text: 'Yo nunca he comprado algo solo porque estaba de oferta.' },
  { level: 'suave', text: 'Yo nunca me he quedado dormido/a viendo una serie.' },
  { level: 'suave', text: 'Yo nunca he tocado el timbre de una casa equivocada.' },
  { level: 'suave', text: 'Yo nunca he hecho una obra de arte en una servilleta.' },
  // atrevido
  { level: 'atrevido', text: 'Yo nunca he dado un número de teléfono falso.' },
  { level: 'atrevido', text: 'Yo nunca he coqueteado para conseguir algo.' },
  { level: 'atrevido', text: 'Yo nunca he stalkeado a un ex hasta las 4 de la mañana.' },
  { level: 'atrevido', text: 'Yo nunca he mentido sobre a quién conocía.' },
  { level: 'atrevido', text: 'Yo nunca he mandado un mensaje y lo he borrado a los dos segundos.' },
  { level: 'atrevido', text: 'Yo nunca he tenido un crush con alguien de este grupo.' },
  { level: 'atrevido', text: 'Yo nunca he besado a alguien el mismo día de conocerlo.' },
  { level: 'atrevido', text: 'Yo nunca he hecho una apuesta indecente.' },
  { level: 'atrevido', text: 'Yo nunca he fingido tener pareja para evitar a alguien.' },
  { level: 'atrevido', text: 'Yo nunca he llamado a mi ex después de una copa.' },
  { level: 'atrevido', text: 'Yo nunca he dicho "te quiero" sin sentirlo.' },
  { level: 'atrevido', text: 'Yo nunca he ligado en una boda sin conocer a nadie.' },
  { level: 'atrevido', text: 'Yo nunca he tenido una cita doble a escondidas.' },
  { level: 'atrevido', text: 'Yo nunca he guardado una captura comprometida.' },
  { level: 'atrevido', text: 'Yo nunca he coqueteado con un camarero/a para que me atendiera antes.' },
  { level: 'atrevido', text: 'Yo nunca he fingido que me gustaba el plan para ir a otro sitio.' },
  { level: 'atrevido', text: 'Yo nunca he tenido un sueño raro con alguien de esta sala.' },
  { level: 'atrevido', text: 'Yo nunca he salido de fiesta sin decir a dónde iba.' },
  { level: 'atrevido', text: 'Yo nunca he escrito un mensaje larguísimo y al final he dicho solo "ok".' },
  { level: 'atrevido', text: 'Yo nunca he vuelto con alguien por aburrimiento.' },
  { level: 'suave', text: 'Yo nunca he fingido saber bailar para no quedar mal.' },
  { level: 'suave', text: 'Yo nunca he comido de la nevera de alguien sin permiso.' },
  { level: 'suave', text: 'Yo nunca he visto una serie a escondidas y he fingido sorpresa después.' },
  { level: 'suave', text: 'Yo nunca he dicho "voy en camino" sin haber salido de la cama.' },
  { level: 'suave', text: 'Yo nunca he buscado mi propio nombre en internet.' },
  { level: 'atrevido', text: 'Yo nunca he cotilleado una conversación ajena en una pantalla.' },
  { level: 'atrevido', text: 'Yo nunca he fingido estar enfadado para recibir atención.' },
  { level: 'atrevido', text: 'Yo nunca he mandado una indirecta a propósito y he negado que era indirecta.' },
  { level: 'atrevido', text: 'Yo nunca he tenido un crush secreto en un grupo de amigos.' },
  { level: 'atrevido', text: 'Yo nunca he dicho "no me acuerdo" cuando me acuerdo perfectamente.' },
  { level: 'suave', text: 'Yo nunca he pedido una tapa y me he comido la de al lado.' },
  { level: 'suave', text: 'Yo nunca he dicho "voy en cinco minutos" y he tardado una hora.' },
  { level: 'suave', text: 'Yo nunca he fingido que me gustaba el flamenco.' },
  { level: 'suave', text: 'Yo nunca he dormido la siesta en el sofá y dicho que no he dormido.' },
  { level: 'suave', text: 'Yo nunca he discutido por la tortilla con cebolla.' },
  { level: 'suave', text: 'Yo nunca he cantado el himno de mi comunidad sin saber la letra.' },
  { level: 'suave', text: 'Yo nunca he hecho cola para un churro a las siete de la mañana.' },
  { level: 'suave', text: 'Yo nunca he dicho "en mi pueblo se come mejor" en otro pueblo.' },
  { level: 'suave', text: 'Yo nunca he mojado pan en la salsa de una tapa ajena.' },
  { level: 'suave', text: 'Yo nunca he fingido saber qué era una romería.' },
  { level: 'suave', text: 'Yo nunca he pedido "un poquito de hielo" y me han dado medio vaso.' },
  { level: 'suave', text: 'Yo nunca he salido de una boda con tarta escondida.' },
  { level: 'suave', text: 'Yo nunca he bailado sevillanas sin tener ni idea.' },
  { level: 'suave', text: 'Yo nunca he aplaudido cuando el avión aterriza.' },
  { level: 'suave', text: 'Yo nunca he dicho "el año que viene lo hago" y no lo he hecho.' },
  { level: 'atrevido', text: 'Yo nunca he ligado en una verbena de pueblo.' },
  { level: 'atrevido', text: 'Yo nunca he mandado un mensaje a mi ex después de las campanadas.' },
  { level: 'atrevido', text: 'Yo nunca he hecho un botellón en un sitio prohibido.' },
  { level: 'atrevido', text: 'Yo nunca he besado a alguien en la playa de noche.' },
  { level: 'atrevido', text: 'Yo nunca he fingido tener pareja para escaquearme de un ligue.' },
  { level: 'atrevido', text: 'Yo nunca he hecho una escapada sin avisar a nadie.' },
  { level: 'atrevido', text: 'Yo nunca he tenido un crush con alguien de otra comunidad por el acento.' },
  { level: 'atrevido', text: 'Yo nunca he vuelto a casa con la camiseta de otra persona.' },
  { level: 'atrevido', text: 'Yo nunca he cantado karaoke de Camarón con unas copas de más.' },
  { level: 'atrevido', text: 'Yo nunca he pedido el número a un turista sin saber su idioma.' },
  { level: 'atrevido', text: 'Yo nunca he mentido sobre mi equipo de fútbol para caer bien.' },
  { level: 'atrevido', text: 'Yo nunca he tenido un amor de verano que duró más de lo previsto.' },
  { level: 'atrevido', text: 'Yo nunca he hecho una apuesta atrevida en una boda.' },
  { level: 'atrevido', text: 'Yo nunca he bailado encima de una mesa en una fiesta.' },
  { level: 'atrevido', text: 'Yo nunca he dicho "te quiero" en una noche de fiesta.' }
];

// ---------- RETOS EN PAREJA (actuar en directo) ----------
export const RETOS_PAREJAS = [
  // suave
  { level: 'suave', text: 'Imitad juntos a un presentador de televisión anunciando que se ha acabado la comida.' },
  { level: 'suave', text: 'Inventad un baile de diez segundos y hacedlo exactamente a la vez, sin música.' },
  { level: 'suave', text: 'Uno hace de estatua y el otro tiene que colocarlo en la pose más ridícula posible.' },
  { level: 'suave', text: 'Miraos a los ojos diez segundos sin reíros. Si os reís, el grupo gana.' },
  { level: 'suave', text: 'Escenificad una discusión dramática por quién se ha comido la última galleta.' },
  { level: 'suave', text: 'Haced juntos una entrevista a un objeto que tengáis cerca. El objeto debe responder.' },
  { level: 'suave', text: 'Contad una historia encadenando una frase cada uno, sin repetir palabra.' },
  { level: 'suave', text: 'Hablad como si fuerais youtubers anunciando un producto inútil.' },
  { level: 'suave', text: 'Dibujad un corazón en la espalda del otro sin mirar y que el grupo adivine qué es.' },
  { level: 'suave', text: 'Imitad a dos deportistas comentando la jugada más ridícula de la historia.' },
  { level: 'suave', text: 'Convertíos en dos personajes de videojuego: el grupo elige quién es el jefe final.' },
  { level: 'suave', text: 'Haced una pose de foto de equipo de fútbol celebrando un gol imposible.' },
  { level: 'suave', text: 'Representad una escena muda en la que uno se da cuenta de que le han cambiado el móvil.' },
  { level: 'suave', text: 'Cantad juntos el estribillo de una canción que elijáis... con la boca cerrada.' },
  { level: 'suave', text: 'Uno describe un animal y el otro tiene que imitarlo sin sonido.' },
  { level: 'suave', text: 'Haced como si os acabarais de encontrar después de diez años en el sitio más raro.' },
  { level: 'suave', text: 'Inventad un apretón de manos secreto y enseñádselo al grupo.' },
  { level: 'suave', text: 'Imitad a dos robots que se quedan sin batería a la vez.' },
  { level: 'suave', text: 'Uno cierra los ojos y el otro le guía por la habitación solo con la voz.' },
  { level: 'suave', text: 'Escenificad el anuncio más exagerado del mundo para vender un objeto de la sala.' },
  // atrevido
  { level: 'atrevido', text: 'Escenificad una telenovela: uno descubre que el otro le ha robado la receta de la tortilla.' },
  { level: 'atrevido', text: 'Contaos en susurros al oído algo que haríais si ganarais la lotería... y el grupo adivina si es verdad.' },
  { level: 'atrevido', text: 'Haced una pose de portada de revista de corazón lo más dramática posible.' },
  { level: 'atrevido', text: 'Uno hace de entrenador personal del otro y le propone "el ejercicio más tonto del mundo".' },
  { level: 'atrevido', text: 'Escenificad un reencuentro apasionado en una estación de tren, versión exagerada.' },
  { level: 'atrevido', text: 'Imitad a dos personajes que se gustan pero no lo admiten. El grupo grita "¡bésense!" si lo hace bien.' },
  { level: 'atrevido', text: 'Inventad juntos una excusa para cancelar una cita de la forma más dramática.' },
  { level: 'atrevido', text: 'Uno le hace una declaración de amor exagerada al otro; el otro tiene que fingir que no le importa.' },
  { level: 'atrevido', text: 'Convertíos en dos famosos en una alfombra roja: posad para el grupo.' },
  { level: 'atrevido', text: 'Escenificad una discusión de pareja por quién deja el champú sin tapón.' },
  { level: 'atrevido', text: 'Imitad a dos concursantes de un programa de citas que se eligen... y luego se arrepienten.' },
  { level: 'atrevido', text: 'Haced de espejo: uno se mueve y el otro tiene que copiarle exactamente.' },
  { level: 'atrevido', text: 'Contaos un secreto inventado al oído y el grupo tiene que adivinar de qué va.' },
  { level: 'atrevido', text: 'Pose de superhéroes en equipo. El grupo elige vuestro nombre y superpoder.' },
  { level: 'atrevido', text: 'Escenificad una despedida de película en cámara lenta.' },
  { level: 'atrevido', text: 'Imitad a dos abuelos discutiendo por el mando de la tele.' },
  { level: 'atrevido', text: 'Diseñad con las manos el logo de vuestra pareja y presentadlo al grupo.' },
  { level: 'atrevido', text: 'Uno le propone matrimonio al otro con una servilleta o un objeto absurdo. El otro dice que no, con drama.' },
  { level: 'atrevido', text: 'Escenificad un baile de salón improvisado que termina en desastre.' },
  { level: 'atrevido', text: 'Imitad a dos vecinos cotillas que acaban de descubrir un secreto del edificio.' },
  { level: 'suave', text: 'Escenificad un anuncio de teletienda para vender un objeto que tengáis a mano.' },
  { level: 'suave', text: 'Imitad a dos comentaristas deportivos narrando un partido de algo absurdo.' },
  { level: 'suave', text: 'Haced juntos una pose de superhéroe y contad cuál es vuestro poder.' },
  { level: 'suave', text: 'Inventad un idioma de dos palabras y mantened una conversación entera.' },
  { level: 'suave', text: 'Convertíos en dos estatuas que cobran vida cuando nadie mira.' },
  { level: 'atrevido', text: 'Escenificad una ruptura dramática usando solo frases de película.' },
  { level: 'atrevido', text: 'Imitad a dos presentadores de un programa de citas muy incómodo.' },
  { level: 'atrevido', text: 'Uno hace de jefe enfadado y el otro de empleado que no entiende nada.' },
  { level: 'atrevido', text: 'Haced un desfile de moda con la ropa más ridícula que encontréis encima.' },
  { level: 'atrevido', text: 'Escenificad el reencuentro de dos exs en un supermercado.' },
  { level: 'suave', text: 'Escenificad una discusión de vecinos por el ruido de una verbena.' },
  { level: 'suave', text: 'Haced de dos falleros montando una falla en diez segundos.' },
  { level: 'suave', text: 'Imitad a dos presentadores de las campanadas con uvas imaginarias.' },
  { level: 'suave', text: 'Escenificad un encierro de San Fermín con una silla como toro.' },
  { level: 'suave', text: 'Haced de dos abuelos en una sobremesa eterna.' },
  { level: 'suave', text: 'Inventad un pregón de fiesta de pueblo y recitadlo.' },
  { level: 'suave', text: 'Imitad a dos camareros en hora punta.' },
  { level: 'suave', text: 'Escenificad un viaje en el AVE con retraso.' },
  { level: 'suave', text: 'Haced una pose de cartel de Semana Santa.' },
  { level: 'suave', text: 'Imitad a dos turistas perdidos en el metro de Madrid.' },
  { level: 'suave', text: 'Escenificad una cata de vinos donde todo sabe a rayos.' },
  { level: 'suave', text: 'Contad una historia encadenada ambientada en un pueblo español.' },
  { level: 'atrevido', text: 'Escenificad un reencuentro en una verbena.' },
  { level: 'atrevido', text: 'Haced de dos famosos en los premios Goya.' },
  { level: 'atrevido', text: 'Escenificad una boda en la que se cae el ramo.' },
  { level: 'atrevido', text: 'Imitad a dos ligues de verano que se encuentran al año siguiente.' },
  { level: 'atrevido', text: 'Escenificad una despedida en la estación de Atocha, versión drama.' },
  { level: 'atrevido', text: 'Haced de dos concursantes de un dating show español.' },
  { level: 'atrevido', text: 'Escenificad una discusión por quién paga la cuenta.' },
  { level: 'atrevido', text: 'Imitad a dos vecinos cotillas hablando de la nueva pareja del quinto.' },
  { level: 'atrevido', text: 'Haced una declaración de amor con acento andaluz exagerado.' },
  { level: 'atrevido', text: 'Escenificad un karaoke de los ochenta que acaba en drama.' },
  { level: 'atrevido', text: 'Imitad a dos presentadores de un programa de corazón.' },
  { level: 'atrevido', text: 'Haced como si os acabarais de encontrar en la cola de una discoteca.' },
  { level: 'atrevido', text: 'Escenificad el momento en que uno descubre que el otro le ha robado la tapa.' }
];

// ---------- PAREJA PERFECTA (decisiones rápidas) ----------
export const PAREJA_PREGUNTAS = [
  // suave
  { level: 'suave', text: '¿Plan ideal para un finde?', a: 'Playa', b: 'Montaña' },
  { level: 'suave', text: '¿Pizza con piña?', a: 'Sí, sin miedo', b: 'Nunca en mi vida' },
  { level: 'suave', text: '¿Perro o gato?', a: 'Perro', b: 'Gato' },
  { level: 'suave', text: '¿Sofá o fiesta?', a: 'Sofá', b: 'Fiesta' },
  { level: 'suave', text: '¿Dormir con o sin alarma?', a: 'Con alarma', b: 'Sin alarma' },
  { level: 'suave', text: '¿Café o té?', a: 'Café', b: 'Té' },
  { level: 'suave', text: '¿Llegar tarde o esperar?', a: 'Llegar tarde', b: 'Esperar' },
  { level: 'suave', text: '¿Serie de una sentada o capítulo a capítulo?', a: 'Maratón', b: 'Poco a poco' },
  { level: 'suave', text: '¿Dulce o salado?', a: 'Dulce', b: 'Salado' },
  { level: 'suave', text: '¿Verano o invierno?', a: 'Verano', b: 'Invierno' },
  { level: 'suave', text: '¿Karaoke o baile?', a: 'Karaoke', b: 'Baile' },
  { level: 'suave', text: '¿Móvil con o sin funda?', a: 'Con funda', b: 'Sin funda' },
  { level: 'suave', text: '¿Cine o casa?', a: 'Cine', b: 'Casa' },
  { level: 'suave', text: '¿Desayuno dulce o salado?', a: 'Dulce', b: 'Salado' },
  { level: 'suave', text: '¿Ordenar la ropa por colores o todo mezclado?', a: 'Por colores', b: 'Mezclado' },
  { level: 'suave', text: '¿Piscina o mar?', a: 'Piscina', b: 'Mar' },
  { level: 'suave', text: '¿Tardeo o noche entera?', a: 'Tardeo', b: 'Noche entera' },
  { level: 'suave', text: '¿Comer primero o postre primero?', a: 'Comer primero', b: 'Postre primero' },
  // atrevido
  { level: 'atrevido', text: '¿Ligar por mensaje o en persona?', a: 'Por mensaje', b: 'En persona' },
  { level: 'atrevido', text: '¿Celos o confianza ciega?', a: 'Celos', b: 'Confianza ciega' },
  { level: 'atrevido', text: '¿Cena romántica o discoteca?', a: 'Cena romántica', b: 'Discoteca' },
  { level: 'atrevido', text: '¿Mensaje de buenos días o de buenas noches?', a: 'Buenos días', b: 'Buenas noches' },
  { level: 'atrevido', text: '¿Volver con un ex?', a: 'Nunca', b: 'Depende' },
  { level: 'atrevido', text: '¿En pareja, quién cocina y quién friega?', a: 'Yo cocino', b: 'Yo friego' },
  { level: 'atrevido', text: '¿Declararse primero o esperar?', a: 'Declararse', b: 'Esperar' },
  { level: 'atrevido', text: '¿Amor a primera vista o poco a poco?', a: 'Flechazo', b: 'Poco a poco' },
  { level: 'atrevido', text: '¿Misterio o sinceridad brutal?', a: 'Misterio', b: 'Sinceridad brutal' },
  { level: 'atrevido', text: '¿Besos en público o en privado?', a: 'En público', b: 'En privado' },
  { level: 'atrevido', text: '¿Peli romántica o de acción?', a: 'Romántica', b: 'Acción' },
  { level: 'atrevido', text: '¿Compartir contraseña del móvil?', a: 'Sí', b: 'Ni hablar' },
  { level: 'atrevido', text: '¿Pijama o ropa interior para dormir?', a: 'Pijama', b: 'Otra cosa' },
  { level: 'atrevido', text: '¿San Valentín o cero rollos?', a: 'San Valentín', b: 'Cero rollos' },
  { level: 'atrevido', text: '¿Una noche loca o un finde romántico?', a: 'Noche loca', b: 'Finde romántico' },
  { level: 'atrevido', text: '¿Dormir abrazados o cada uno a su lado?', a: 'Abrazados', b: 'Cada uno a su lado' },
  { level: 'suave', text: '¿Película en el sofá o serie en la cama?', a: 'Película', b: 'Serie' },
  { level: 'suave', text: '¿Vacaciones de museos o de playa?', a: 'Museos', b: 'Playa' },
  { level: 'suave', text: '¿Cocinar juntos o pedir comida?', a: 'Cocinar', b: 'Pedir' },
  { level: 'suave', text: '¿Fiesta sorpresa o cena tranquila?', a: 'Sorpresa', b: 'Cena tranquila' },
  { level: 'suave', text: '¿Mascota grande o pequeña?', a: 'Grande', b: 'Pequeña' },
  { level: 'atrevido', text: '¿Primera cita de día o de noche?', a: 'De día', b: 'De noche' },
  { level: 'atrevido', text: '¿Mensajes cursis o humor todo el rato?', a: 'Cursis', b: 'Humor' },
  { level: 'atrevido', text: '¿Un amor tranquilo o una aventura intensa?', a: 'Tranquilo', b: 'Intensa' },
  { level: 'atrevido', text: '¿Presentar a la familia pronto o esperar?', a: 'Pronto', b: 'Esperar' },
  { level: 'atrevido', text: '¿Viaje juntos a los dos días o planificar meses?', a: 'Improvisar', b: 'Planificar' },
  { level: 'suave', text: '¿Tortilla con o sin cebolla?', a: 'Con cebolla', b: 'Sin cebolla' },
  { level: 'suave', text: '¿Paella valenciana o de marisco?', a: 'Valenciana', b: 'De marisco' },
  { level: 'suave', text: '¿Churros o porras?', a: 'Churros', b: 'Porras' },
  { level: 'suave', text: '¿Siesta o café?', a: 'Siesta', b: 'Café' },
  { level: 'suave', text: '¿Playa del norte o del sur?', a: 'Del norte', b: 'Del sur' },
  { level: 'suave', text: '¿Fiesta de pueblo o festival?', a: 'Fiesta de pueblo', b: 'Festival' },
  { level: 'suave', text: '¿Tapas o menú del día?', a: 'Tapas', b: 'Menú del día' },
  { level: 'suave', text: '¿Verbenas o discoteca?', a: 'Verbenas', b: 'Discoteca' },
  { level: 'suave', text: '¿Bar de barrio o restaurante de moda?', a: 'Bar de barrio', b: 'Restaurante de moda' },
  { level: 'suave', text: '¿Madrid o Barcelona?', a: 'Madrid', b: 'Barcelona' },
  { level: 'suave', text: '¿AVE o coche?', a: 'AVE', b: 'Coche' },
  { level: 'suave', text: '¿Invierno en la sierra o verano en la costa?', a: 'Sierra', b: 'Costa' },
  { level: 'atrevido', text: '¿Ligar en una boda o en una verbena?', a: 'Boda', b: 'Verbena' },
  { level: 'atrevido', text: '¿Acento andaluz o acento gallego?', a: 'Andaluz', b: 'Gallego' },
  { level: 'atrevido', text: '¿Cena con la familia o escapada romántica?', a: 'Con la familia', b: 'Escapada' },
  { level: 'atrevido', text: '¿Amor de verano o para todo el año?', a: 'De verano', b: 'Todo el año' },
  { level: 'atrevido', text: '¿Mensaje cursi o indirecta?', a: 'Mensaje cursi', b: 'Indirecta' },
  { level: 'atrevido', text: '¿Un poco de celos o confianza total?', a: 'Un poco de celos', b: 'Confianza total' },
  { level: 'atrevido', text: '¿Primera cita de tapas o de discoteca?', a: 'De tapas', b: 'De discoteca' },
  { level: 'atrevido', text: '¿Beso en la playa o en el portal?', a: 'En la playa', b: 'En el portal' },
  { level: 'atrevido', text: '¿San Valentín o aniversario?', a: 'San Valentín', b: 'Aniversario' },
  { level: 'atrevido', text: '¿Presentar a los amigos pronto o esperar?', a: 'Pronto', b: 'Esperar' },
  { level: 'atrevido', text: '¿Boda en el pueblo o en la ciudad?', a: 'En el pueblo', b: 'En la ciudad' },
  { level: 'atrevido', text: '¿Luna de miel en España o en el extranjero?', a: 'En España', b: 'En el extranjero' },
  { level: 'atrevido', text: '¿Un finde en la costa o en la montaña?', a: 'En la costa', b: 'En la montaña' }
];

// ---------- EL IMPOSTOR (palabras secretas) ----------
export const IMPOSTOR_PALABRAS = [
  { word: 'Playa', cat: 'Lugares' },
  { word: 'Aeropuerto', cat: 'Lugares' },
  { word: 'Piscina', cat: 'Lugares' },
  { word: 'Supermercado', cat: 'Lugares' },
  { word: 'Gimnasio', cat: 'Lugares' },
  { word: 'Biblioteca', cat: 'Lugares' },
  { word: 'Zoo', cat: 'Lugares' },
  { word: 'Museo', cat: 'Lugares' },
  { word: 'Restaurante', cat: 'Lugares' },
  { word: 'Ascensor', cat: 'Lugares' },
  { word: 'Pizza', cat: 'Comida' },
  { word: 'Helado', cat: 'Comida' },
  { word: 'Café', cat: 'Comida' },
  { word: 'Tortilla', cat: 'Comida' },
  { word: 'Palomitas', cat: 'Comida' },
  { word: 'Boda', cat: 'Momentos' },
  { word: 'Karaoke', cat: 'Momentos' },
  { word: 'Cumpleaños', cat: 'Momentos' },
  { word: 'Examen', cat: 'Momentos' },
  { word: 'Primera cita', cat: 'Momentos' },
  { word: 'Viaje', cat: 'Momentos' },
  { word: 'Resaca', cat: 'Momentos' },
  { word: 'Mudanza', cat: 'Momentos' },
  { word: 'Avión', cat: 'Objetos' },
  { word: 'Móvil', cat: 'Objetos' },
  { word: 'Espejo', cat: 'Objetos' },
  { word: 'Paraguas', cat: 'Objetos' },
  { word: 'Mochila', cat: 'Objetos' },
  { word: 'Cepillo de dientes', cat: 'Objetos' },
  { word: 'Almohada', cat: 'Objetos' },
  { word: 'Mando de la tele', cat: 'Objetos' },
  { word: 'Gafas de sol', cat: 'Objetos' },
  { word: 'Paella', cat: 'Comida' },
  { word: 'Jamón', cat: 'Comida' },
  { word: 'Churros', cat: 'Comida' },
  { word: 'Sangría', cat: 'Comida' },
  { word: 'Flamenco', cat: 'Cultura' },
  { word: 'Sagrada Familia', cat: 'Lugares' },
  { word: 'La Alhambra', cat: 'Lugares' },
  { word: 'El Escorial', cat: 'Lugares' },
  { word: 'San Fermín', cat: 'Fiestas' },
  { word: 'Las Fallas', cat: 'Fiestas' },
  { word: 'La Tomatina', cat: 'Fiestas' },
  { word: 'Feria de Abril', cat: 'Fiestas' },
  { word: 'El Prado', cat: 'Lugares' },
  { word: 'El Retiro', cat: 'Lugares' },
  { word: 'El Teide', cat: 'Lugares' },
  { word: 'Doñana', cat: 'Lugares' },
  { word: 'El Ebro', cat: 'Lugares' },
  { word: 'El AVE', cat: 'Objetos' },
  { word: 'Metro de Madrid', cat: 'Lugares' },
  { word: 'Bar de tapas', cat: 'Lugares' },
  { word: 'Chiringuito', cat: 'Lugares' },
  { word: 'Botellón', cat: 'Momentos' },
  { word: 'Sobremesa', cat: 'Momentos' },
  { word: 'Siesta', cat: 'Momentos' },
  { word: 'Verbena', cat: 'Momentos' },
  { word: 'Romería', cat: 'Momentos' },
  { word: 'Don Quijote', cat: 'Cultura' },
  { word: 'Abanico', cat: 'Objetos' },
  { word: 'Nochevieja', cat: 'Momentos' },
  { word: 'Mercado', cat: 'Lugares' }
];

// ---------- MENTIRA PIADOSA (datos curiosos) ----------
export const MENTIRA_PREGUNTAS = [
  { q: '¿Cuánto duró la guerra más corta de la historia?', answer: '38 minutos' },
  { q: '¿Cuántos años puede vivir un tiburón de Groenlandia?', answer: 'Más de 400 años' },
  { q: '¿Cuánto puede llegar a medir la lengua de una jirafa?', answer: 'Unos 50 cm' },
  { q: '¿Cuántos dientes puede tener un caracol?', answer: 'Miles, en su rádula' },
  { q: '¿Cuánto pesa una nube cumulón media?', answer: 'Unas 500 toneladas' },
  { q: '¿Cuántas veces parpadea una persona al día?', answer: 'Unas 15.000 veces' },
  { q: '¿Cuántos kilómetros mide la Gran Muralla China?', answer: 'Más de 21.000 km' },
  { q: '¿Cuánto tarda la luz del Sol en llegar a la Tierra?', answer: 'Unos 8 minutos' },
  { q: '¿Cuántos corazones tiene un pulpo?', answer: 'Tres' },
  { q: '¿Cuántos litros de saliva produce una persona al día?', answer: 'Alrededor de 1 litro' },
  { q: '¿Cuántos huesos tiene una jirafa en el cuello?', answer: 'Siete, como nosotros' },
  { q: '¿Cuántas veces late el corazón de un colibrí por minuto?', answer: 'Más de 1.000' },
  { q: '¿Cuántos años puede dormir un caracol seguidos?', answer: 'Hasta 3 años' },
  { q: '¿Cuántas abejas puede haber en una colmena?', answer: 'Unas 50.000' },
  { q: '¿Cuál es el país más pequeño del mundo?', answer: 'El Vaticano' },
  { q: '¿Cuántos litros de agua caben en una piscina olímpica?', answer: '2,5 millones' },
  { q: '¿Cuánto pesa de media el cerebro humano?', answer: 'Unos 1,4 kg' },
  { q: '¿Cuántos años tarda una botella de plástico en descomponerse?', answer: 'Unos 450 años' },
  { q: '¿Cuántas especies de tiburón existen?', answer: 'Más de 500' },
  { q: '¿Cuántas palabras dice una persona al día de media?', answer: 'Unas 16.000' },
  { q: '¿Cuántos planetas hay en el sistema solar?', answer: 'Ocho' },
  { q: '¿Cuánto puede llegar a pesar un elefante africano?', answer: 'Más de 6 toneladas' },
  { q: '¿Cuántos colores puede distinguir el ojo humano?', answer: 'Alrededor de un millón' },
  { q: '¿Cuánto mide el animal más pequeño del mundo?', answer: 'Menos de 0,1 mm' },
  { q: '¿Cuántas provincias tiene España?', answer: '50' },
  { q: '¿Cuántas comunidades autónomas hay en España?', answer: '17' },
  { q: '¿Cuántos metros mide el Teide?', answer: '3.718 metros' },
  { q: '¿Cuál es el río más largo de la península ibérica?', answer: 'El Tajo' },
  { q: '¿Cuántos habitantes tiene España?', answer: 'Unos 48 millones' },
  { q: '¿Cuántos kilómetros de costa tiene España?', answer: 'Unos 8.000' },
  { q: '¿En qué año se inauguró el AVE Madrid-Sevilla?', answer: '1992' },
  { q: '¿Cuántas campanadas se toman en Nochevieja?', answer: '12' },
  { q: '¿Cuántos kilos de tomates se lanzan en La Tomatina?', answer: 'Unos 150.000' },
  { q: '¿Cuántas islas mayores tiene Baleares?', answer: 'Cinco' },
  { q: '¿Cuánto mide la Giralda de Sevilla?', answer: 'Unos 104 metros' },
  { q: '¿Cuántas torres tendrá la Sagrada Familia cuando esté acabada?', answer: '18' },
  { q: '¿Cuál es la montaña más alta de la península ibérica?', answer: 'El Mulhacén' },
  { q: '¿Cuántas provincias tiene Castilla y León?', answer: '9' },
  { q: '¿Cuántos habitantes tiene Madrid capital?', answer: 'Unos 3,3 millones' },
  { q: '¿Cuántos años tiene la universidad de Salamanca?', answer: 'Más de 800' },
  { q: '¿Cuántos jugadores tiene un equipo de fútbol en el campo?', answer: '11' },
  { q: '¿Cuántos minutos dura un partido de fútbol?', answer: '90' },
  { q: '¿Cuántos kilos pesa un jamón ibérico de media?', answer: 'Unos 8 o 9 kilos' },
  { q: '¿Cuántos colores tiene la bandera de España?', answer: 'Tres: rojo, amarillo y rojo' },
  { q: '¿Cuántos kilómetros hay de Madrid a Barcelona en AVE?', answer: 'Unos 620' },
  { q: '¿Cuántos tipos de aceitunas hay en España?', answer: 'Más de 200' },
  { q: '¿Cuántas patas tiene una araña?', answer: 'Ocho' },
  { q: '¿Cuántos litros de sangre tiene un adulto?', answer: 'Unos 5' },
  { q: '¿Cuántos músculos tiene el cuerpo humano?', answer: 'Más de 600' },
  { q: '¿Cuántas veces respira una persona al día?', answer: 'Unas 20.000' },
  { q: '¿Cuántas teclas tiene un piano?', answer: '88' },
  { q: '¿Cuántas cuerdas tiene una guitarra española?', answer: 'Seis' },
  { q: '¿Cuántos países hay en el mundo?', answer: '195' },
  { q: '¿Cuántos océanos hay en la Tierra?', answer: 'Cinco' }
];

// ---------- TEXTOS DE LA INTERFAZ ----------
export const GAME_MODES = [
  {
    id: 'party',
    name: 'Modo Fiesta',
    emoji: '🎉',
    tag: 'De todo',
    short: 'La isla de la previa: un tablero de 140 casillas con minijuegos, pruebas y sorpresas.',
    desc: 'El modo isla: un tablero de 140 casillas con minijuegos de todo tipo (reflejos, trivial, mentira piadosa, impostor, yo nunca, confesiones, parejas, retos y fotos). Tira el dado, avanza por la isla y juega la prueba de la casilla. Los puntos se acumulan y al final solo queda un equipo campeón.',
    color: 'orange'
  },
  {
    id: 'saber',
    name: 'El Saber es Poder',
    emoji: '🧠',
    tag: 'Trivial',
    short: 'Preguntas de verdad, respuestas a toda velocidad.',
    desc: 'Trivial en directo: la pregunta sale en el portátil, todos responden en el móvil y cuenta la velocidad. Con explicación de cada respuesta para que nadie discuta.',
    color: 'cyan'
  },
  {
    id: 'quien',
    name: '¿Quién es más...?',
    emoji: '👉',
    tag: 'Votación',
    short: 'Votad en secreto y descubrid a quién señala el grupo.',
    desc: 'Cada ronda sale una frase tipo "¿quién es más probable que...?". Todos votan a alguien (sin votarse a sí mismos) y la pantalla revela el reparto de votos.',
    color: 'pink'
  },
  {
    id: 'sido',
    name: '¿Has sido tú?',
    emoji: '🕵️',
    tag: 'Confesiones',
    short: 'Confesiones anónimas. El grupo intenta adivinar quién las escribió.',
    desc: 'Todos escriben una confesión anónima sobre el tema que toque. Luego se leen una a una y cada uno vota quién cree que la escribió. Acierta y suma; que no te pillen, también.',
    color: 'lime'
  },
  {
    id: 'conocer',
    name: 'Preguntas para conocerse',
    emoji: '💬',
    tag: 'Charla',
    short: 'Preguntas buenas de verdad, de las de quedarse hablando hasta las tantas.',
    desc: 'Ronda de preguntas en voz alta, una por persona. Tres niveles: suave, profundo y picante. Sin puntos, sin prisa: aquí se viene a escuchar.',
    color: 'violet'
  },
  {
    id: 'foto',
    name: 'Dibuja la foto',
    emoji: '🎨',
    tag: 'Fotos',
    short: 'Selfie con filtro, luego otro te la destroza con gracia.',
    desc: 'Cada uno se hace una foto con un reto y un filtro. Después hay que dibujar encima de la foto de otra persona. El grupo vota las obras maestras.',
    color: 'orange'
  },
  {
    id: 'nunca',
    name: 'Yo nunca',
    emoji: '🙈',
    tag: 'Confesión rápida',
    short: 'Todos a la vez: ¿yo sí o yo nunca? La mayoría puntúa y los valientes cobran extra.',
    desc: 'Sale una frase "Yo nunca he...". En el móvil cada uno elige en secreto "Yo sí" o "Yo nunca". Quien coincide con la mayoría suma +120; si gana el "Yo nunca", los pocos que sí lo han hecho se llevan +80 de premio por valientes. Empate: +100 para todos.',
    color: 'lime'
  },
  {
    id: 'parejas',
    name: 'Pareja perfecta',
    emoji: '💘',
    tag: 'En parejas',
    short: 'Parejas al azar: uno elige y el otro intenta adivinar qué elegiría. ¿Os conocéis de verdad?',
    desc: 'Se forman parejas al azar (trío si sobra alguien). Cada ronda sale una pregunta con dos opciones: uno responde lo que él mismo elegiría y el otro adivina a la vez qué contestará su pareja. Si coinciden, +150 para cada uno. Los roles van rotando.',
    color: 'violet'
  },
  {
    id: 'retos',
    name: 'Retos en pareja',
    emoji: '🎭',
    tag: 'En parejas',
    short: 'Parejas al azar, un reto que actuar en directo y el grupo vota 🔥 Épico o 😐 Meh.',
    desc: 'Se forman parejas al azar y cada ronda una sale a actuar con un reto disparatado: imitaciones, escenas, poses y tonterías varias. El resto vota en el móvil 🔥 Épico o 😐 Meh. Si convence, +200 para cada uno; si no, +80 por el esfuerzo.',
    color: 'pink'
  },
  {
    id: 'impostor',
    name: 'El impostor',
    emoji: '🕵️‍♂️',
    tag: 'Deducción',
    short: 'Todos conocen la palabra secreta menos uno. Dad pistas y descubrid al impostor.',
    desc: 'Cada ronda hay una palabra secreta y un impostor que no la conoce. Todos escriben una pista corta en el móvil; el impostor tiene que farolizar. Después se leen las pistas y el grupo vota quién es el impostor. Los que aciertan suman +250; si el impostor sobrevive, se lleva +400.',
    color: 'violet'
  },
  {
    id: 'mentira',
    name: 'Mentira piadosa',
    emoji: '🤥',
    tag: 'Faroles',
    short: 'Inventa una respuesta falsa, cuela tu mentira y adivina la verdad.',
    desc: 'Sale una pregunta con un dato curioso y cada uno inventa una respuesta falsa que suene creíble. Luego se mezclan todas las mentiras con la respuesta real y hay que votar cuál es la verdad. +300 por acertar y +150 por cada voto que consiga tu mentira.',
    color: 'cyan'
  },
  {
    id: 'reflejos',
    name: 'Duelo de reflejos',
    emoji: '⚡',
    tag: 'Velocidad',
    short: 'Espera la señal y toca el más rápido. Anda que no hay piques.',
    desc: 'La pantalla se pone en rojo y nadie puede tocar todavía. Cuando aparece la señal, todos tocan su móvil lo más rápido posible. El podio suma puntos y el que se precipita se queda a cero. Varias rondas de puro reflejo.',
    color: 'lime'
  }
];

export const EMOJI_PALETTE = ['😂', '🔥', '💀', '👀', '😍', '🤡', '👏', '🤔', '💅', '🫠', '😳', '🍿'];

/* ================================================================ AMPLIACIÓN DE LOS BANCOS */
const lineas = (t) => t.trim().split('\n');
const conNivel = (arr, level, t) => lineas(t).forEach((text) => arr.push({ level, text }));

conNivel(QUIEN, 'suave', `adoptar una cabra sin consultarlo?
quedarse dormido en su propia fiesta?
discutir con el GPS y creer que ha ganado?
llorar con un anuncio de turrón?
hacerse famoso por un vídeo ridículo?
presentarse a la alcaldía por aburrimiento?
pedir perdón a una puerta al chocarse con ella?
acabar en una secta solo por la merienda?
guardar cajas "por si acaso" durante diez años?
saludar a un desconocido y mantener el saludo hasta el final?
comerse algo caducado diciendo "esto aguanta"?
buscar el móvil mientras lo tiene en la mano?
ensayar discusiones en la ducha?
ser el primero en caer en un apocalipsis zombi?
fingir que ha visto una película para no quedar mal?
montar un negocio condenado al fracaso con ilusión máxima?
perderse dentro de un centro comercial?
ponerle nombre a una planta y llamarla "hijo"?
reírse en el momento más serio posible?
apuntarse a un maratón y abandonar aún en chándal?
celebrar el cumpleaños de su mascota con invitaciones?
pelearse con una máquina expendedora?
irse de una boda con la tarta en el bolso?`);
conNivel(QUIEN, 'atrevido', `tener el historial de búsqueda más preocupante?
escribir a su ex a las cuatro de la mañana?
acabar la noche con un solo zapato?
tener un perfil falso para cotillear?
dar "me gusta" sin querer a una foto de hace siete años?
enamorarse tres veces en el mismo viaje de autobús?
decir "ya estoy llegando" todavía en pijama?
contar un secreto "sin querer" en menos de una hora?
mandar la captura justo a la persona criticada?
fingir una llamada para escapar de una cita?`);

conNivel(SIDO, 'suave', `La excusa más absurda que te han creído.
Tu caída más ridícula con público.
Algo que rompiste y jamás confesaste.
La vez que fingiste conocer a alguien durante toda una conversación.
Tu fracaso culinario más peligroso.
La vez que te reíste en el peor momento posible.
La vez que te equivocaste de casa, de coche o de persona.
El motivo más tonto por el que has llorado.
Lo más raro que haces cuando crees que nadie mira.
La mentira de la infancia que se te fue de las manos.
El peor regalo que has hecho y la cara que pusieron.
La vez que saliste huyendo sin despedirte.`);
conNivel(SIDO, 'atrevido', `El mensaje que enviaste a quien no debías.
Tu cita más desastrosa en tres frases.
La tontería más grande que has hecho para llamar la atención de alguien.
Lo que hiciste para que no descubrieran que habías estado cotilleando.`);

conNivel(NUNCA, 'suave', `Yo nunca he saludado efusivamente a la persona equivocada.
Yo nunca he mandado un audio de más de cuatro minutos.
Yo nunca he empujado una puerta donde ponía "tirar" delante de gente mirando.
Yo nunca he fingido una llamada para no saludar a alguien.
Yo nunca he contestado "igualmente" cuando me han dicho "que aproveche tu cumpleaños".
Yo nunca he hablado mal de alguien que estaba justo detrás.
Yo nunca me he reído de un chiste que no había entendido.
Yo nunca he devuelto un táper de otra persona... porque sigo teniéndolo.`);

conNivel(CONOCER, 'suave', `¿Qué manía tuya defenderías en un juicio?
¿Qué creías de pequeño que ahora te da vergüenza?
¿Qué canción te sabes entera y preferirías no saberte?
¿Cuál es tu opinión impopular sobre comida?
¿Qué harías con un día libre sin móvil?`);
conNivel(CONOCER, 'profundo', `¿Qué consejo te habría gustado escuchar hace cinco años?
¿Qué cosa pequeña te arregla un mal día?
¿De qué te sientes orgulloso y casi nadie sabe?
¿Qué te cuesta pedir aunque lo necesites?`);

conNivel(FOTO_RETOS, 'suave', `La foto de DNI más sospechosa de España.
Cara de villano explicando su plan.
Portada de tu disco de reguetón triste.
La cara exacta de oler leche cortada.
Foto de perfil de gurú de las criptomonedas.
Tu cara cuando oyes "tenemos que hablar".
Cuadro renacentista con lo que tengas a mano.
Influencer que acaba de caerse y disimula.
Concursante eliminado en el primer programa.
Cara de "yo no he sido" cuando claramente has sido tú.
Modelo de catálogo de fontanería.
Has visto un fantasma, pero te debe dinero.`);

conNivel(RETOS_PAREJAS, 'suave', `Sois un matrimonio de 50 años discutiendo por el mando de la tele.
Vended una piedra como si fuera el último móvil del mercado.
Representad el hundimiento de un barco: uno es el barco y otro el iceberg.
Doblad en directo una escena romántica entre dos gaviotas.
Uno es un cajero automático roto y el otro tiene mucha prisa.
Retransmitid como comentaristas deportivos a alguien buscando las llaves.
Presentad el parte del tiempo de un planeta inventado.
Sois dos guardaespaldas protegiendo un bocadillo.`);

[['Superpoder maldito', 'Decir siempre en voz alta lo que piensas', 'Que todos vean tu historial'],
  ['¿Qué castigo eliges?', 'Móvil con voz de feriante', 'Tus fotos se suben solas al grupo familiar'],
  ['En una cita', 'Sudar mayonesa', 'Estornudar purpurina'],
  ['Convivencia', 'Un año con tu suegra', 'Un año compartiendo mesa con tu ex'],
  ['Maldición eterna', 'Un ganso te persigue', 'Tú persigues a un ganso'],
  ['En un bar', 'Pides cantando', 'Pide por ti el camarero'],
  ['Para siempre', 'Sin queso', 'Sin botón de silenciar'],
  ['Te crece', 'Cola que delata tu humor', 'Orejas que giran hacia el cotilleo'],
  ['Banda sonora', 'Narrador en directo', 'Risas enlatadas cuando hablas'],
  ['Con tu jefe', 'Solo en rimas', 'Solo con mímica']
].forEach(([tema, a, b]) => PAREJA_PREGUNTAS.push({ level: 'suave', text: `${tema}: ¿qué prefieres?`, a, b }));

for (const [cat, words] of Object.entries({
  Lugares: 'Gimnasio,Dentista,Camping,Ascensor,Tanatorio,Mercadillo,Autoescuela',
  Comida: 'Croqueta,Gazpacho,Churros,Turrón,Sushi,Torrezno',
  Cosas: 'Paraguas,Chancla,Mando de la tele,Táper,Mochila,Persiana',
  Situaciones: 'Mudanza,Boda,Resaca,Atasco,Entrevista de trabajo,Cita a ciegas'
})) words.split(',').forEach((word) => IMPOSTOR_PALABRAS.push({ word, cat }));

lineas(`¿Cuántos corazones tiene un pulpo?|Tres
¿De qué color es la piel de un oso polar bajo el pelo?|Negra
¿Qué animal hace caca con forma de cubo?|El wombat
¿Cuál es el animal nacional de Escocia?|El unicornio
¿En qué país no hay ningún río permanente y además es el mayor de su península?|Arabia Saudí
¿Cuánto dura el día en Venus comparado con su año?|El día es más largo que el año
¿Cómo se llama el punto que va sobre la i?|Tilde o punto diacrítico
¿Qué fruta es botánicamente una baya aunque nadie lo diría?|El plátano
¿Qué hacen las nutrias al dormir para no separarse?|Se cogen de las manos
¿Cuántos huesos tiene el cuello de una jirafa?|Siete`).forEach((l) => {
  const [q, answer] = l.split('|');
  MENTIRA_PREGUNTAS.push({ q, answer });
});

// Formato: categoría|pregunta|correcta|falsa|falsa|falsa|explicación
lineas(`Ciencia|¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|Neptuno|La Tierra|Júpiter tiene más del doble de masa que todos los demás planetas juntos.
Ciencia|¿Qué gas absorben las plantas en la fotosíntesis?|Dióxido de carbono|Oxígeno|Nitrógeno|Helio|Toman CO2 y liberan oxígeno.
Ciencia|¿Cuál es el símbolo químico del oro?|Au|Ag|Or|Go|Viene del latín aurum.
Ciencia|¿Cuántos huesos tiene aproximadamente un adulto?|206|106|306|406|Al nacer hay más, pero muchos se fusionan.
Naturaleza|¿Cuál es el mamífero capaz de volar de verdad?|El murciélago|La ardilla voladora|El colugo|El petauro|Los demás solo planean.
Naturaleza|¿Cuál es el animal más grande que se conoce?|La ballena azul|El elefante africano|El tiburón ballena|El megalodón|Puede superar las 150 toneladas.
Geografía|¿Cuál es el país más grande del mundo?|Rusia|Canadá|China|Estados Unidos|Supera los 17 millones de kilómetros cuadrados.
Geografía|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth|Se eligió como solución entre Sídney y Melbourne.
Geografía|¿Qué río pasa por Zaragoza?|El Ebro|El Tajo|El Duero|El Guadalquivir|Es el río más caudaloso de España.
Geografía|¿Cuál es el pico más alto de España?|El Teide|El Mulhacén|El Aneto|El Veleta|Está en Tenerife y ronda los 3.715 metros.
Historia|¿En qué año llegó el ser humano a la Luna?|1969|1959|1972|1981|Fue la misión Apolo 11.
Historia|¿En qué año empezó la Primera Guerra Mundial?|1914|1905|1918|1939|Duró hasta 1918.
Cine|¿Quién dirigió "Volver"?|Pedro Almodóvar|Alejandro Amenábar|Icíar Bollaín|J. A. Bayona|Se estrenó en 2006.
Cine|¿Cómo se llama el vaquero de "Toy Story"?|Woody|Buzz|Andy|Rex|Buzz es el guardián espacial.
Arte|¿Quién pintó "Las meninas"?|Velázquez|Goya|El Greco|Murillo|Está en el Museo del Prado.
Arte|¿Quién pintó el "Guernica"?|Picasso|Dalí|Miró|Sorolla|Lo pintó en 1937.
Literatura|¿Quién escribió "La casa de Bernarda Alba"?|Federico García Lorca|Antonio Machado|Valle-Inclán|Miguel Hernández|La terminó en 1936.
Deporte|¿Cuántos jugadores de un equipo de baloncesto hay en pista?|Cinco|Seis|Siete|Once|El resto espera en el banquillo.
Deporte|¿Cada cuántos años se celebran los Juegos Olímpicos de verano?|Cuatro|Dos|Cinco|Seis|Se alternan con los de invierno.
Gastronomía|¿Cuál es el ingrediente principal del guacamole?|Aguacate|Guisante|Pepino|Calabacín|El nombre viene del náhuatl.`).forEach((l, i) => {
  const [cat, q, ok, f1, f2, f3, why] = l.split('|');
  const a = i % 4; // la correcta no cae siempre en la misma posición
  const options = [f1, f2, f3];
  options.splice(a, 0, ok);
  TRIVIA.push({ cat, q, options, a, why });
});

export const FRASES = lineas(`Lo primero que haría {x} siendo invisible sería...
El título de la autobiografía de {x}:
{x} tiene prohibida la entrada a un sitio porque...
La verdadera razón por la que {x} siempre llega tarde:
El talento secreto e inútil de {x} es...
Lo último que grita {x} antes de una mala idea:
Si {x} fuera presidente, la primera ley sería...
Lo que {x} piensa cuando pone cara de estar atento:
El nombre del grupo de música de {x}:
La excusa oficial de {x} para no ir al gimnasio:
El perfume de {x} se llamaría...
El superpoder que {x} usaría fatal:
{x} protagoniza un anuncio de teletienda y vende...
En el testamento de {x}, lo más raro es...
La pegatina que debería llevar {x} en la frente:
El motivo por el que {x} saldría en las noticias:`);

export const ACTUAR = [
  ...lineas(`Abrir galletas sin hacer ruido a las 3 de la mañana
Un pingüino que llega tarde a una entrevista
Pisar una pieza de Lego delante de tu jefe
Una tostadora con crisis existencial
Saludar a alguien que no te saludaba a ti
Poner la funda nórdica y acabar dentro
Un velocirraptor usando un cajero
Cerrar una maleta que claramente no cierra
Un mosquito planeando su ataque nocturno
Aparcar con cinco personas mirando
Un mago cuyo truco sale fatal
Un flamenco poniéndose calcetines
Ver llegar el autobús y fingir que no corres
Quitarse unos vaqueros mojados`).map((text) => ({ kind: 'mimica', text })),
  ...lineas(`Siesta|dormir, cama, tarde, sofá
Influencer|redes, seguidores, Instagram, foto
Resaca|alcohol, cabeza, fiesta, beber
Suegra|madre, pareja, boda, familia
Karaoke|cantar, micrófono, canción, letra
Croqueta|bechamel, freír, jamón, abuela
Atasco|coche, tráfico, carretera, parado
Wifi|internet, contraseña, router, señal
Vampiro|sangre, colmillos, noche, Drácula
Hipoteca|banco, casa, pagar, préstamo
Paella|arroz, Valencia, sartén, marisco
Selfi|foto, móvil, cara, cámara
Microondas|calentar, cocina, minutos, comida
Tatuaje|piel, tinta, dibujo, aguja`).map((l) => { const [text, banned] = l.split('|'); return { kind: 'tabu', text, banned }; }),
  ...lineas(`Un señor pierde a su hijo y cruza el océano con una amiga que olvida todo|Buscando a Nemo
Una chica aterriza encima de una señora y se queda con sus zapatos|El mago de Oz
Un profesor de química monta un negocio poco recomendable|Breaking Bad
Un grupo camina muchísimo para tirar una joya|El Señor de los Anillos
Un barco va muy bien hasta que deja de ir|Titanic
Un niño se queda solo y monta un sistema de tortura casero|Solo en casa
Un señor mayor ata globos a su casa para no aguantar a nadie|Up
Unos atracadores con careta tardan temporadas en salir|La casa de papel
Un ogro defiende su derecho a no tener vecinos|Shrek`).map((l) => { const [clue, text] = l.split('|'); return { kind: 'cine', text, clue }; })
];

GAME_MODES.push(
  { id: 'frase', name: 'Termina la frase', emoji: '✍️', tag: 'Ingenio', short: 'Completad una frase sobre alguien del grupo y votad la mejor.', desc: 'Sale una frase sobre uno de vosotros. Todos la terminan en secreto y se vota la mejor.', color: 'pink' },
  { id: 'mimica', name: 'Mímica, tabú y cine', emoji: '🤐', tag: 'Actuar', short: 'Actúa sin hablar, describe sin decir lo prohibido o cuenta mal una película.', desc: 'Por turnos, cada uno recibe una carta secreta y el grupo adivina. En tabú, ¡cuidado con el buzzer!', color: 'orange' }
);
