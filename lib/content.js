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
  { cat: 'Cultura pop', q: '¿Cuál es el origen más aceptado de la expresión "OK"?', options: ['"Oll korrect", una broma ortográfica', '"Ordenador y teclado"', 'Las iniciales de un presidente', 'Nadie lo sabe'], a: 0, why: 'Se popularizó en Boston en 1839 como broma ortográfica de "all correct".' }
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
  { level: 'atrevido', text: 'haber fingido no ver una llamada de su madre?' }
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
  { level: 'atrevido', text: 'Cuenta la mayor mentira que has dicho sobre tus sentimientos.' }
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
  { level: 'picante', text: '¿Un trío? Quiero decir... un debate: ¿moda pasajera o experiencia?' }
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
  { level: 'atrevido', text: 'Tu cara de estar ligando y que va y funciona.' }
];

// ---------- TEXTOS DE LA INTERFAZ ----------
export const GAME_MODES = [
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
  }
];

export const EMOJI_PALETTE = ['😂', '🔥', '💀', '👀', '😍', '🤡', '👏', '🤔', '💅', '🫠', '😳', '🍿'];
